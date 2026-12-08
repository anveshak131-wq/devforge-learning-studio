import { ConsoleOutputMessage } from '../types';

export interface PyodideExecutionResult {
  success: boolean;
  logs: ConsoleOutputMessage[];
  returnValue?: any;
  error?: string;
}

const PYODIDE_INDEX_URL = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';

const PYODIDE_WORKER_SOURCE = `
  let pyodideReadyPromise = null;
  let pyodide = null;

  async function ensurePyodide() {
    if (pyodide) return pyodide;
    if (!pyodideReadyPromise) {
      pyodideReadyPromise = (async () => {
        importScripts('${PYODIDE_INDEX_URL}pyodide.js');
        pyodide = await loadPyodide({ indexURL: '${PYODIDE_INDEX_URL}' });
        return pyodide;
      })();
    }
    return pyodideReadyPromise;
  }

  self.onmessage = async function(e) {
    const { id, code } = e.data || {};
    const logs = [];
    try {
      const py = await ensurePyodide();

      // Capture stdout & stderr per execution
      py.setStdout({
        batched: (text) => {
          if (text !== undefined && text !== null && String(text).length > 0) {
            logs.push({ type: 'log', args: [String(text)], timestamp: Date.now() });
          }
        }
      });
      py.setStderr({
        batched: (text) => {
          if (text !== undefined && text !== null && String(text).length > 0) {
            logs.push({ type: 'error', args: [String(text)], timestamp: Date.now() });
          }
        }
      });

      // Dynamically lazy-load CPython scientific packages (numpy, pandas, etc.) only when imported
      if (/\\b(import|from)\\s+/.test(code)) {
        try {
          await py.loadPackagesFromImports(code);
        } catch (_) {
          // Ignore non-Pyodide third-party imports (e.g. pyshark) so Python raises standard ImportError or user simulation handles it
        }
      }

      // Run user Python code in an isolated fresh namespace dict
      const ns = py.globals.get('dict')();
      let result = await py.runPythonAsync(code, { globals: ns });
      let returnValue = undefined;
      if (result !== undefined && result !== null) {
        if (typeof result.toJs === 'function') {
          try {
            returnValue = result.toJs();
            result.destroy?.();
          } catch (_) {
            returnValue = String(result);
          }
        } else {
          returnValue = result;
        }
      }
      ns.destroy?.();

      self.postMessage({ id, success: true, logs, returnValue });
    } catch (err) {
      const msg = err && err.message ? err.message : String(err);
      logs.push({ type: 'error', args: [msg], timestamp: Date.now() });
      self.postMessage({ id, success: false, logs, error: msg });
    }
  };
`;

/**
 * Lazy-loaded CDN WebAssembly CPython runner powered by Pyodide inside a Web Worker.
 * Zero initial bundle footprint; downloads WASM & scientific wheels (NumPy/Pandas) on demand.
 */
export class PyodideRunner {
  private static worker: Worker | null = null;
  private static blobUrl: string | null = null;
  private static nextId = 1;
  private static pending = new Map<
    number,
    {
      resolve: (res: PyodideExecutionResult) => void;
      timer: ReturnType<typeof setTimeout>;
    }
  >();

  private static getOrCreateWorker(): Worker | null {
    if (typeof Worker === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined') {
      return null;
    }
    if (this.worker) return this.worker;

    try {
      const blob = new Blob([PYODIDE_WORKER_SOURCE], { type: 'application/javascript' });
      this.blobUrl = URL.createObjectURL(blob);
      const w = new Worker(this.blobUrl);

      w.onmessage = (ev: MessageEvent) => {
        const { id, success, logs, returnValue, error } = ev.data || {};
        const job = this.pending.get(id);
        if (!job) return;
        clearTimeout(job.timer);
        this.pending.delete(id);
        job.resolve({
          success: Boolean(success),
          logs: Array.isArray(logs) ? logs : [],
          returnValue,
          error,
        });
      };

      w.onerror = (err: ErrorEvent) => {
        const msg = err?.message || 'Pyodide Worker crashed';
        for (const [id, job] of this.pending.entries()) {
          clearTimeout(job.timer);
          job.resolve({
            success: false,
            logs: [{ type: 'error', args: [msg], timestamp: Date.now() }],
            error: msg,
          });
          this.pending.delete(id);
        }
        this.resetWorker();
      };

      this.worker = w;
      return w;
    } catch {
      return null;
    }
  }

  private static resetWorker() {
    try {
      this.worker?.terminate();
    } catch {}
    if (this.blobUrl) {
      try {
        URL.revokeObjectURL(this.blobUrl);
      } catch {}
    }
    this.worker = null;
    this.blobUrl = null;
  }

  /**
   * Detects code requiring full CPython/Pyodide semantics rather than the instant JS transpiler.
   */
  static requiresFullPythonRuntime(code: string): boolean {
    if (!code) return false;
    return (
      /\b(import|from)\s+(numpy|pandas|scipy|statistics|collections|itertools|functools|math|json|re|datetime)\b/.test(code) ||
      /^\s*@\w+/m.test(code) ||
      /\byield\b/.test(code) ||
      /\basync\s+def\b/.test(code) ||
      /\[[^\]]+\s+for\s+\w+\s+in\s+[^\]]+\]/.test(code)
    );
  }

  static runPython(code: string, timeoutMs = 20000): Promise<PyodideExecutionResult> {
    const worker = this.getOrCreateWorker();
    if (!worker) {
      return Promise.resolve({
        success: false,
        logs: [{ type: 'error', args: ['Web Worker unavailable for Pyodide WASM execution.'], timestamp: Date.now() }],
        error: 'Web Worker unavailable.',
      });
    }

    return new Promise((resolve) => {
      const id = this.nextId++;
      const timer = setTimeout(() => {
        this.pending.delete(id);
        this.resetWorker();
        resolve({
          success: false,
          logs: [
            {
              type: 'error',
              args: [`Pyodide execution timed out (${Math.round(timeoutMs / 1000)}s limit).`],
              timestamp: Date.now(),
            },
          ],
          error: 'Pyodide execution timed out.',
        });
      }, timeoutMs);

      this.pending.set(id, { resolve, timer });
      worker.postMessage({ id, code });
    });
  }
}

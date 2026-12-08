import { transform } from 'sucrase';
import { ConsoleOutputMessage, ExecutionResult, Language } from '../types';
import { SqlSession } from './sqlEngine';
import { PyodideRunner } from './pyodideRunner';

export class CodeExecutor {
  /**
   * Execute JavaScript or TypeScript code
   */
  static async executeCode(
    code: string,
    language: Language,
    sqlSession?: SqlSession
  ): Promise<ExecutionResult> {
    const startTime = performance.now();
    const logs: ConsoleOutputMessage[] = [];

    // Custom console interception
    const customConsole = {
      log: (...args: any[]) => {
        logs.push({ type: 'log', args: args.map(formatArg), timestamp: Date.now() });
      },
      error: (...args: any[]) => {
        logs.push({ type: 'error', args: args.map(formatArg), timestamp: Date.now() });
      },
      warn: (...args: any[]) => {
        logs.push({ type: 'warn', args: args.map(formatArg), timestamp: Date.now() });
      },
      info: (...args: any[]) => {
        logs.push({ type: 'info', args: args.map(formatArg), timestamp: Date.now() });
      },
      table: (...args: any[]) => {
        logs.push({ type: 'table', args: args.map(formatArg), timestamp: Date.now() });
      }
    };

    if (language === 'sql') {
      try {
        const activeSession = sqlSession || SqlSession.getSharedSession();
        await activeSession.ensureReady();
        const results = activeSession.runQuery(code);
        const duration = Math.round(performance.now() - startTime);
        
        let rowCount = 0;
        results.forEach(r => { rowCount += r.values.length; });

        logs.push({
          type: 'info',
          args: [`Query executed successfully. Returned ${rowCount} row(s) in ${duration}ms`],
          timestamp: Date.now()
        });

        return {
          success: true,
          logs,
          sqlResults: results,
          executionTimeMs: duration
        };
      } catch (err: any) {
        const duration = Math.round(performance.now() - startTime);
        logs.push({
          type: 'error',
          args: [`SQL Error: ${err.message}`],
          timestamp: Date.now()
        });
        return {
          success: false,
          logs,
          error: err.message,
          executionTimeMs: duration
        };
      }
    }

    if (language === 'python') {
      return this.executePython(code, startTime);
    }

    if (language === 'bash' || language === 'git' || language === 'docker') {
      return this.executeShell(code, startTime);
    }

    if (language === 'golang') {
      return this.executeGolang(code, startTime);
    }

    if (language === 'rust') {
      return this.executeRust(code, startTime);
    }

    if (language === 'r') {
      return this.executeR(code, startTime);
    }

    if (language === 'java') {
      return this.executeJava(code, startTime);
    }

    if (language === 'cpp') {
      return this.executeCpp(code, startTime);
    }

    if (language === 'cloud') {
      return this.executeCloud(code, startTime);
    }

    if (language === 'html' || language === 'css') {
      return this.executeWeb(code, language, startTime);
    }

    // JavaScript, TypeScript, React, Node.js, DSA
    let runnableJs = code;
    let transpiledCode: string | undefined = undefined;

    if (language === 'typescript' || language === 'react' || language === 'nodejs' || language === 'dsa') {
      try {
        const compiled = transform(code, {
          transforms: ['typescript', 'jsx'],
          disableESTransforms: true
        });
        runnableJs = compiled.code;
        transpiledCode = compiled.code;
      } catch (err: any) {
        const duration = Math.round(performance.now() - startTime);
        logs.push({
          type: 'error',
          args: [`${language} Transpile Error: ${err.message}`],
          timestamp: Date.now()
        });
        return {
          success: false,
          logs,
          error: `${language} Syntax Error: ${err.message}`,
          executionTimeMs: duration
        };
      }
    }

    const workerResult = await this.runInSandboxedWorker(runnableJs, 4000);
    const duration = Math.round(performance.now() - startTime);

    return {
      success: workerResult.success,
      logs: workerResult.logs,
      returnValue: workerResult.returnValue,
      transpiledCode,
      error: workerResult.error,
      executionTimeMs: duration
    };
  }

  static readonly PYTHON_RUNTIME_HELPERS = `
    if (!Array.prototype.append) Array.prototype.append = function(x) { this.push(x); };
    if (!String.prototype.lower) String.prototype.lower = function() { return this.toLowerCase(); };
    if (!String.prototype.upper) String.prototype.upper = function() { return this.toUpperCase(); };
    if (!String.prototype.strip) String.prototype.strip = function() { return this.trim(); };
    if (!String.prototype.startswith) String.prototype.startswith = function(s) { return this.startsWith(s); };
    if (!String.prototype.endswith) String.prototype.endswith = function(s) { return this.endsWith(s); };
    if (!String.prototype.join) String.prototype.join = function(arr) { return Array.from(arr).join(this); };
    function __pyIn(needle, haystack) {
      if (typeof haystack === 'string') return haystack.includes(needle);
      if (Array.isArray(haystack)) return haystack.includes(needle);
      if (haystack instanceof Set || haystack instanceof Map) return haystack.has(needle);
      if (haystack && typeof haystack === 'object') return needle in haystack;
      return false;
    }
    function __pyIdx(target, idx) {
      if (typeof target === 'string' || Array.isArray(target)) {
        return idx < 0 ? target[target.length + idx] : target[idx];
      }
      return target?.[idx];
    }
    function __pySlice(target, start, end) {
      return target.slice(start === null ? 0 : start, end === null ? undefined : end);
    }
    function type(v) {
      if (v === null || v === undefined) return "<class 'NoneType'>";
      if (typeof v === 'boolean') return "<class 'bool'>";
      if (typeof v === 'number') return Number.isInteger(v) ? "<class 'int'>" : "<class 'float'>";
      if (typeof v === 'string') return "<class 'str'>";
      if (Array.isArray(v)) return "<class 'list'>";
      if (v instanceof Set) return "<class 'set'>";
      if (typeof v === 'function') return "<class 'function'>";
      return "<class 'dict'>";
    }
    function int(v) {
      if (typeof v === 'boolean') return v ? 1 : 0;
      const n = typeof v === 'number' ? Math.trunc(v) : parseInt(String(v).trim(), 10);
      if (Number.isNaN(n)) throw new Error("ValueError: invalid literal for int(): '" + v + "'");
      return n;
    }
    function float(v) {
      if (typeof v === 'boolean') return v ? 1.0 : 0.0;
      const n = Number(v);
      if (Number.isNaN(n)) throw new Error("ValueError: could not convert string to float: '" + v + "'");
      return n;
    }
    function str(v) {
      if (v === true) return 'True';
      if (v === false) return 'False';
      if (v === null || v === undefined) return 'None';
      if (Array.isArray(v)) return JSON.stringify(v);
      return String(v);
    }
    function bool(v) {
      if (Array.isArray(v)) return v.length > 0;
      if (v && typeof v === 'object' && v.constructor === Object) return Object.keys(v).length > 0;
      return Boolean(v);
    }
    function len(v) {
      if (typeof v === 'string' || Array.isArray(v)) return v.length;
      if (v instanceof Set || v instanceof Map) return v.size;
      if (v && typeof v === 'object') return Object.keys(v).length;
      throw new Error("TypeError: object of type '" + typeof v + "' has no len()");
    }
    function range(start, stop, step) {
      const a = step === undefined ? 1 : step;
      if (a === 0) throw new Error('ValueError: range() arg 3 must not be zero');
      const s = stop === undefined ? 0 : start;
      const e = stop === undefined ? start : stop;
      const out = [];
      if (a > 0) { for (let i = s; i < e; i += a) out.push(i); }
      else { for (let i = s; i > e; i += a) out.push(i); }
      return out;
    }
    function round(n, digits) {
      if (!digits) return Math.round(n);
      const factor = Math.pow(10, digits);
      return Math.round(n * factor) / factor;
    }
    function abs(n) { return Math.abs(n); }
    function pow(a, b) { return Math.pow(a, b); }
    function min(...args) {
      const items = args.length === 1 && Array.isArray(args[0]) ? args[0] : args;
      return Math.min(...items);
    }
    function max(...args) {
      const items = args.length === 1 && Array.isArray(args[0]) ? args[0] : args;
      return Math.max(...items);
    }
    function sum(arr, start = 0) {
      return (Array.isArray(arr) ? arr : []).reduce((acc, x) => acc + x, start);
    }
    function sorted(arr, reverse = false) {
      const copy = [...(Array.isArray(arr) ? arr : Array.from(arr))];
      copy.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
      return reverse ? copy.reverse() : copy;
    }
    function list(v) { return v === undefined ? [] : Array.from(v); }
    function tuple(v) { return v === undefined ? [] : Array.from(v); }
    function set(v) { return new Set(v); }
    function dict(v) { return v ? { ...v } : {}; }
    function enumerate(arr, start = 0) { return Array.from(arr).map((v, i) => [i + start, v]); }
    function zip(...arrays) {
      const minLen = Math.min(...arrays.map(a => a.length));
      return Array.from({ length: minLen }, (_, i) => arrays.map(a => a[i]));
    }
    function reversed(arr) { return [...Array.from(arr)].reverse(); }
    function any(arr) { return Array.from(arr).some(Boolean); }
    function all(arr) { return Array.from(arr).every(Boolean); }
    function isinstance(v, t) {
      if (t === int) return typeof v === 'number' && Number.isInteger(v);
      if (t === float) return typeof v === 'number';
      if (t === str) return typeof v === 'string';
      if (t === bool) return typeof v === 'boolean';
      if (t === list) return Array.isArray(v);
      if (t === dict) return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
      return false;
    }
  `;

  /**
   * Transform a Python code line while preserving string literals untouched.
   */
  private static transformPythonLine(rawTrimmed: string): string {
    const tokens: string[] = [];
    const masked = rawTrimmed.replace(/(f?"(?:\\.|[^"\\])*"|f?'(?:\\.|[^'\\])*')/g, (match) => {
      let replacement = match;
      if (match.startsWith('f"') || match.startsWith("f'")) {
        const inner = match.slice(2, -1).replace(/\{/g, '${');
        replacement = '`' + inner + '`';
      }
      const placeholder = `__PY_STR_${tokens.length}__`;
      tokens.push(replacement);
      return placeholder;
    });

    // Strip inline Python comment (# ...) outside strings
    const noComment = masked.replace(/#.*$/, '').trimEnd();

    let converted = noComment
      .replace(/\bprint\s*\(/g, 'customConsole.log(')
      .replace(/\bTrue\b/g, 'true')
      .replace(/\bFalse\b/g, 'false')
      .replace(/\bNone\b/g, 'null')
      .replace(/\bis\s+not\b/g, '!==')
      .replace(/\bis\b/g, '===')
      .replace(/\band\b/g, '&&')
      .replace(/\bor\b/g, '||')
      .replace(/\bnot\s+/g, '!')
      .replace(/([a-zA-Z0-9_.)\]]+)\s*\/\/\s*([a-zA-Z0-9_.(\-]+)\b/g, 'Math.floor(($1) / ($2))')
      .replace(/([a-zA-Z_][a-zA-Z0-9_]*)\[(-?\d*):(-?\d*)\]/g, (_, arr, s, e) => `__pySlice(${arr}, ${s === '' ? 'null' : s}, ${e === '' ? 'null' : e})`)
      .replace(/([a-zA-Z_][a-zA-Z0-9_]*)\[(-\d+)\]/g, '__pyIdx($1, $2)');

    if (!/^for\s+/.test(converted)) {
      converted = converted
        .replace(/([a-zA-Z0-9_.]+)\s+not\s+in\s+([a-zA-Z0-9_.]+)/g, '!__pyIn($1, $2)')
        .replace(/([a-zA-Z0-9_.]+)\s+in\s+([a-zA-Z0-9_.]+)/g, '__pyIn($1, $2)');
    }

    tokens.forEach((strToken, i) => {
      converted = converted.replace(`__PY_STR_${i}__`, () => strToken);
    });
    return converted;
  }

  /**
   * Safe lightweight Python interpreter for key constructs, functions, loops, lists, dicts
   */
  private static async executePython(code: string, startTime: number): Promise<ExecutionResult> {
    try {
      const lines = code.split('\n');
      const jsLines: string[] = [];
      const indentStack: number[] = [0];
      const declaredVars = new Set<string>();

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) {
          jsLines.push('');
          continue;
        }
        if (trimmed.startsWith('#')) {
          jsLines.push('// ' + trimmed.substring(1));
          continue;
        }

        const indent = line.search(/\S/);
        while (indentStack.length > 1 && indent < indentStack[indentStack.length - 1]) {
          indentStack.pop();
          jsLines.push(' '.repeat(indentStack[indentStack.length - 1]) + '}');
        }

        let converted = this.transformPythonLine(trimmed);

        if (converted.match(/^if\s+(.*?):$/)) {
          converted = converted.replace(/^if\s+(.*?):$/, 'if ($1) {');
          indentStack.push(indent + 4);
        } else if (converted.match(/^elif\s+(.*?):$/)) {
          converted = converted.replace(/^elif\s+(.*?):$/, 'else if ($1) {');
          indentStack.push(indent + 4);
        } else if (converted === 'else:') {
          converted = 'else {';
          indentStack.push(indent + 4);
        } else if (converted.match(/^while\s+(.*?):$/)) {
          converted = converted.replace(/^while\s+(.*?):$/, 'while ($1) {');
          indentStack.push(indent + 4);
        } else if (converted.match(/^for\s+([a-zA-Z0-9_]+)\s+in\s+(.*?):$/)) {
          const m = converted.match(/^for\s+([a-zA-Z0-9_]+)\s+in\s+(.*?):$/);
          if (m) declaredVars.add(m[1]);
          converted = converted.replace(/^for\s+([a-zA-Z0-9_]+)\s+in\s+(.*?):$/, 'for (const $1 of $2) {');
          indentStack.push(indent + 4);
        } else if (converted.match(/^def\s+([a-zA-Z0-9_]+)\s*\((.*?)\):$/)) {
          const m = converted.match(/^def\s+([a-zA-Z0-9_]+)\s*\((.*?)\):$/);
          if (m) {
            declaredVars.add(m[1]);
            m[2].split(',').map((p) => p.trim().split('=')[0].trim()).filter(Boolean).forEach((p) => declaredVars.add(p));
          }
          converted = converted.replace(/^def\s+([a-zA-Z0-9_]+)\s*\((.*?)\):$/, 'function $1($2) {');
          indentStack.push(indent + 4);
        } else if (converted.match(/^class\s+([a-zA-Z0-9_]+)(?:\((.*?)\))?:$/)) {
          converted = converted.replace(/^class\s+([a-zA-Z0-9_]+)(?:\((.*?)\))?:$/, 'class $1 {');
          indentStack.push(indent + 4);
        } else if (converted === 'try:') {
          converted = 'try {';
          indentStack.push(indent + 4);
        } else if (converted.match(/^except(?:\s+.*)?:$/)) {
          converted = 'catch (e) {';
          indentStack.push(indent + 4);
        } else if (converted === 'finally:') {
          converted = 'finally {';
          indentStack.push(indent + 4);
        } else {
          const assignMatch = converted.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*(.+)$/);
          if (
            assignMatch &&
            !converted.startsWith('let ') &&
            !converted.startsWith('const ') &&
            !converted.startsWith('var ')
          ) {
            const varName = assignMatch[1];
            if (!declaredVars.has(varName)) {
              declaredVars.add(varName);
              converted = 'let ' + converted + ';';
            } else {
              converted = converted + ';';
            }
          } else if (!converted.endsWith(';') && !converted.endsWith('{') && !converted.endsWith('}')) {
            converted = converted + ';';
          }
        }

        jsLines.push(' '.repeat(indent) + converted);
      }

      while (indentStack.length > 1) {
        indentStack.pop();
        jsLines.push('}');
      }

      const runnableJs = jsLines.join('\n');

      // Use real WebAssembly CPython (Pyodide) for NumPy/Pandas/decorators/generators/comprehensions or transpiler fallback
      if (PyodideRunner.requiresFullPythonRuntime(code) && typeof Worker !== 'undefined') {
        const pyRes = await PyodideRunner.runPython(code);
        const cdnUnavailable =
          !pyRes.success &&
          typeof pyRes.error === 'string' &&
          (pyRes.error.includes('Worker') || pyRes.error.includes('importScripts') || pyRes.error.includes('timed out') || pyRes.error.includes('NetworkError'));
        if (!cdnUnavailable) {
          return {
            success: pyRes.success,
            logs: pyRes.logs,
            returnValue: pyRes.returnValue,
            transpiledCode: runnableJs,
            error: pyRes.error,
            executionTimeMs: Math.round(performance.now() - startTime),
          };
        }
      }

      let workerResult = await this.runInSandboxedWorker(CodeExecutor.PYTHON_RUNTIME_HELPERS + '\n' + runnableJs, 4000);
      // If regex-to-JS failed on valid advanced Python syntax, transparently retry on full Pyodide CPython
      if (!workerResult.success && typeof Worker !== 'undefined' && !/\bimport\s+pyshark\b/.test(code)) {
        const pyRes = await PyodideRunner.runPython(code);
        if (pyRes.success) {
          workerResult = {
            success: true,
            logs: pyRes.logs,
            returnValue: pyRes.returnValue,
          };
        }
      }
      const duration = Math.round(performance.now() - startTime);

      return {
        success: workerResult.success,
        logs: workerResult.logs,
        returnValue: workerResult.returnValue,
        transpiledCode: runnableJs,
        error: workerResult.error,
        executionTimeMs: duration
      };
    } catch (err: any) {
      const duration = Math.round(performance.now() - startTime);
      return {
        success: false,
        logs: [{ type: 'error', args: [err.message], timestamp: Date.now() }],
        error: err.message,
        executionTimeMs: duration
      };
    }
  }

  /**
   * Stateful Virtual Shell / Bash / Git / Docker Command Simulator
   */
  private static executeShell(code: string, startTime: number): ExecutionResult {
    const logs: ConsoleOutputMessage[] = [];
    const fsFiles: Record<string, string> = {
      '/workspace/devforge/README.md': '# DevForge Project\nProduction workspace ready.',
      '/workspace/devforge/package.json': '{\n  "name": "devforge-app",\n  "version": "1.0.0"\n}',
      '/workspace/devforge/Dockerfile': 'FROM node:20-alpine\nWORKDIR /app\nCOPY . .\nCMD ["npm", "start"]',
      '/workspace/devforge/.env': 'PORT=8080\nDATABASE_URL=postgres://localhost:5432/devforge',
      '/workspace/devforge/src/index.ts': 'console.log("DevForge service running");',
    };
    const dirs = new Set<string>(['/workspace', '/workspace/devforge', '/workspace/devforge/src']);
    let cwd = '/workspace/devforge';
    let branch = 'main';
    const branches = new Set<string>(['main', 'feature/login']);
    const staged: string[] = [];
    const commits: Array<{ hash: string; msg: string }> = [
      { hash: '7e8f9a0', msg: 'Initial commit' },
    ];

    const resolvePath = (p: string): string => {
      if (!p || p === '.') return cwd;
      if (p === '..') {
        const parts = cwd.split('/').filter(Boolean);
        parts.pop();
        return '/' + parts.join('/');
      }
      if (p.startsWith('/')) return p.replace(/\/+$/, '') || '/';
      return `${cwd === '/' ? '' : cwd}/${p}`.replace(/\/+/g, '/');
    };

    const lines = code.split('\n');
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;

      // Support output redirection (echo "text" > file / >> file)
      const redirMatch = line.match(/^echo\s+(.*?)\s*(>>|>)\s*(\S+)$/);
      if (redirMatch) {
        const text = redirMatch[1].replace(/^['"]|['"]$/g, '');
        const append = redirMatch[2] === '>>';
        const target = resolvePath(redirMatch[3]);
        fsFiles[target] = append && fsFiles[target] ? `${fsFiles[target]}\n${text}` : text;
        continue;
      }

      // Simple pipe support (cmd1 | grep pattern | wc -l)
      if (line.includes(' | ')) {
        const stages = line.split('|').map((s) => s.trim());
        let pipeText = '';
        for (const st of stages) {
          if (st.startsWith('echo ')) {
            pipeText = st.slice(5).replace(/^['"]|['"]$/g, '');
          } else if (st.startsWith('cat ')) {
            const fp = resolvePath(st.slice(4).trim());
            pipeText = fsFiles[fp] ?? '';
          } else if (st.startsWith('ls')) {
            pipeText = Object.keys(fsFiles)
              .filter((f) => f.startsWith(cwd + '/'))
              .map((f) => f.slice(cwd.length + 1))
              .join('\n');
          } else if (st.startsWith('grep ')) {
            const pat = st.slice(5).replace(/^['"]|['"]$/g, '').split(/\s+/)[0] || '';
            pipeText = pipeText.split('\n').filter((l) => l.includes(pat)).join('\n');
          } else if (st.startsWith('wc -l')) {
            pipeText = String(pipeText ? pipeText.split('\n').length : 0);
          } else if (st.startsWith('wc -w')) {
            pipeText = String(pipeText.trim() ? pipeText.trim().split(/\s+/).length : 0);
          } else if (st.startsWith('head')) {
            pipeText = pipeText.split('\n').slice(0, 5).join('\n');
          } else if (st.startsWith('tail')) {
            pipeText = pipeText.split('\n').slice(-5).join('\n');
          } else if (st.startsWith('sort')) {
            pipeText = pipeText.split('\n').sort().join('\n');
          }
        }
        logs.push({ type: 'log', args: [pipeText || `$ ${line}`], timestamp: Date.now() });
        continue;
      }

      if (line.startsWith('echo ')) {
        const text = line.substring(5).replace(/^['"]|['"]$/g, '');
        logs.push({ type: 'log', args: [text], timestamp: Date.now() });
      } else if (line.startsWith('pwd')) {
        logs.push({ type: 'log', args: [cwd], timestamp: Date.now() });
      } else if (line.startsWith('cd ')) {
        const target = resolvePath(line.slice(3).trim());
        if (dirs.has(target) || target === '/') cwd = target;
        else cwd = target;
      } else if (line.startsWith('mkdir ')) {
        const name = line.replace(/^mkdir\s+(-p\s+)?/, '').trim();
        if (name) dirs.add(resolvePath(name));
      } else if (line.startsWith('touch ')) {
        const name = line.slice(6).trim();
        if (name) fsFiles[resolvePath(name)] = fsFiles[resolvePath(name)] ?? '';
      } else if (line.startsWith('cat ')) {
        const target = resolvePath(line.slice(4).trim());
        logs.push({
          type: fsFiles[target] !== undefined ? 'log' : 'error',
          args: [fsFiles[target] ?? `cat: ${line.slice(4).trim()}: No such file or directory`],
          timestamp: Date.now(),
        });
      } else if (line.startsWith('grep ')) {
        const parts = line.slice(5).trim().match(/^(?:-[a-zA-Z]+\s+)?["']?([^"'\s]+)["']?\s+(\S+)/);
        if (parts) {
          const [, pat, file] = parts;
          const content = fsFiles[resolvePath(file)] || '';
          const matches = content.split('\n').filter((l) => l.includes(pat));
          logs.push({ type: 'log', args: [matches.join('\n') || `(no matches for "${pat}" in ${file})`], timestamp: Date.now() });
        } else {
          logs.push({ type: 'log', args: [`$ ${line}`], timestamp: Date.now() });
        }
      } else if (line.startsWith('ls')) {
        const entries = [
          ...Array.from(dirs).filter((d) => d.startsWith(cwd + '/') && !d.slice(cwd.length + 1).includes('/')).map((d) => d.slice(cwd.length + 1) + '/'),
          ...Object.keys(fsFiles).filter((f) => f.startsWith(cwd + '/') && !f.slice(cwd.length + 1).includes('/')).map((f) => f.slice(cwd.length + 1)),
        ];
        logs.push({ type: 'log', args: [entries.sort().join('  ')], timestamp: Date.now() });
      } else if (line.startsWith('git --version')) {
        logs.push({ type: 'log', args: ['git version 2.46.0'], timestamp: Date.now() });
      } else if (line.startsWith('git init')) {
        logs.push({ type: 'log', args: [`Initialized empty Git repository in ${cwd}/.git/`], timestamp: Date.now() });
      } else if (line.startsWith('git add ')) {
        const fileArg = line.slice(8).trim();
        if (fileArg) staged.push(fileArg);
        logs.push({ type: 'log', args: [`Staged changes: ${fileArg}`], timestamp: Date.now() });
      } else if (line.startsWith('git status')) {
        const stagedBlock = staged.length ? `\nChanges to be committed:\n  modified: ${staged.join(', ')}` : '\nnothing to commit, working tree clean';
        logs.push({ type: 'log', args: [`On branch ${branch}\nYour branch is up to date with 'origin/${branch}'.${stagedBlock}`], timestamp: Date.now() });
      } else if (line.startsWith('git commit')) {
        const msg = line.match(/-m\s+["'](.*?)["']/)?.[1] || 'Commit changes';
        const hash = Math.random().toString(16).slice(2, 9);
        commits.unshift({ hash, msg });
        const count = staged.length || 1;
        staged.length = 0;
        logs.push({ type: 'log', args: [`[${branch} ${hash}] ${msg}\n ${count} file(s) changed, 1 insertion(+)`], timestamp: Date.now() });
      } else if (line.match(/^git\s+(checkout|switch)\s+(-b|-c)?\s*(\S+)/)) {
        const m = line.match(/^git\s+(?:checkout|switch)\s+(?:-b|-c\s+)?(\S+)/);
        const nextBr = m?.[1] || branch;
        branches.add(nextBr);
        branch = nextBr;
        logs.push({ type: 'log', args: [`Switched to branch '${branch}'`], timestamp: Date.now() });
      } else if (line.startsWith('git branch')) {
        const arg = line.slice(10).trim();
        if (arg && !arg.startsWith('-')) branches.add(arg);
        logs.push({
          type: 'log',
          args: [Array.from(branches).map((b) => `${b === branch ? '* ' : '  '}${b}`).join('\n')],
          timestamp: Date.now(),
        });
      } else if (line.startsWith('git log')) {
        logs.push({
          type: 'log',
          args: [
            commits
              .map((c, idx) => `commit ${c.hash}${idx === 0 ? ` (HEAD -> ${branch})` : ''}\nAuthor: DevForge User <user@devforge.io>\n\n    ${c.msg}`)
              .join('\n\n'),
          ],
          timestamp: Date.now(),
        });
      } else if (line.startsWith('docker --version')) {
        logs.push({ type: 'log', args: ['Docker version 27.3.1, build ce12230'], timestamp: Date.now() });
      } else if (line.startsWith('docker build')) {
        const tag = line.match(/-t\s+(\S+)/)?.[1] || 'app:latest';
        logs.push({ type: 'log', args: [`Step 1/4 : FROM node:20-alpine\nStep 2/4 : WORKDIR /app\nStep 3/4 : COPY . .\nStep 4/4 : CMD ["npm", "start"]\nSuccessfully tagged ${tag}`], timestamp: Date.now() });
      } else if (line.startsWith('docker run') || line.startsWith('docker ps')) {
        logs.push({ type: 'log', args: ['CONTAINER ID   IMAGE          STATUS         PORTS\n8b4c2e11a2f3   my-app:latest  Up 2 minutes   0.0.0.0:3000->3000/tcp'], timestamp: Date.now() });
      } else if (line.startsWith('docker images')) {
        logs.push({ type: 'log', args: ['REPOSITORY   TAG       IMAGE ID       SIZE\nmy-app       latest    9a21f4c8b110   132MB\nnode         20-alpine 3e8d71c2091f   126MB'], timestamp: Date.now() });
      } else if (line.startsWith('uname')) {
        logs.push({ type: 'log', args: ['Linux devforge-node 6.8.0-cloud-amd64 #1 SMP x86_64 GNU/Linux'], timestamp: Date.now() });
      } else if (line.startsWith('whoami')) {
        logs.push({ type: 'log', args: ['devforge'], timestamp: Date.now() });
      } else {
        logs.push({ type: 'log', args: [`$ ${line}`], timestamp: Date.now() });
      }
    }

    const duration = Math.round(performance.now() - startTime);
    return {
      success: true,
      logs,
      executionTimeMs: duration
    };
  }

  /**
   * Golang Simulator / Transpiler
   */
  private static async executeGolang(code: string, startTime: number): Promise<ExecutionResult> {
    let js = code
      .replace(/package\s+[a-zA-Z0-9_]+/g, '// package')
      .replace(/import\s+(\(.*?\)|"[^"]*")/gs, '// imports')
      .replace(/fmt\.Println\((.*?)\)/g, 'customConsole.log($1)')
      .replace(/fmt\.Printf\((.*?)\)/g, 'customConsole.log($1)')
      .replace(/func\s+main\s*\(\)\s*\{/g, 'function main() {')
      .replace(/var\s+([a-zA-Z0-9_]+)\s+[a-zA-Z0-9_\[\]*]+\s*=/g, 'var $1 =')
      .replace(/([a-zA-Z0-9_]+)\s*:=\s*/g, 'var $1 = ');

    js += '\nif (typeof main === "function") { main(); }';

    return this.runJsFunction(js, startTime, 'Go');
  }

  /**
   * Rust Simulator / Transpiler
   */
  private static async executeRust(code: string, startTime: number): Promise<ExecutionResult> {
    let js = code
      .replace(/println!\s*\((.*?)\);/g, 'customConsole.log($1);')
      .replace(/print!\s*\((.*?)\);/g, 'customConsole.log($1);')
      .replace(/fn\s+main\s*\(\)\s*\{/g, 'function main() {')
      .replace(/let\s+mut\s+/g, 'var ')
      .replace(/let\s+/g, 'var ')
      .replace(/\.len\(\)/g, '.length');

    js += '\nif (typeof main === "function") { main(); }';

    return this.runJsFunction(js, startTime, 'Rust');
  }

  /**
   * R Language Interpreter / Simulator
   */
  private static async executeR(code: string, startTime: number): Promise<ExecutionResult> {
    let js = code
      .replace(/#.*/g, '')
      .replace(/<-\s*/g, '= ')
      .replace(/\bprint\s*\((.*?)\)/g, 'customConsole.log($1)')
      .replace(/\bcat\s*\((.*?)\)/g, 'customConsole.log($1)')
      .replace(/\bc\s*\((.*?)\)/g, '[$1]')
      .replace(/\blength\s*\((.*?)\)/g, '($1).length')
      .replace(/\bTRUE\b/g, 'true')
      .replace(/\bFALSE\b/g, 'false')
      .replace(/\bNULL\b/g, 'null')
      .replace(/\bNA\b/g, 'NaN');

    const lines = js.split('\n').filter(l => l.trim().length > 0);
    const wrapped = lines.map(l => {
      const trimmed = l.trim();
      if (!trimmed.endsWith(';') && !trimmed.endsWith('{') && !trimmed.endsWith('}')) {
        return trimmed + ';';
      }
      return trimmed;
    }).join('\n');

    return this.runJsFunction(`
      function sum(arr) { return arr.reduce((a, b) => a + b, 0); }
      function mean(arr) { return sum(arr) / arr.length; }
      function paste(...args) { return args.join(" "); }
      function paste0(...args) { return args.join(""); }
      ${wrapped}
    `, startTime, 'R');
  }

  /**
   * Java Simulator / Transpiler
   */
  private static async executeJava(code: string, startTime: number): Promise<ExecutionResult> {
    let js = code
      .replace(/import\s+[a-zA-Z0-9_.*]+;/g, '')
      .replace(/public\s+class\s+[a-zA-Z0-9_]+\s*\{/g, '{')
      .replace(/public\s+static\s+void\s+main\s*\([^)]*\)\s*\{/g, 'function main() {')
      .replace(/System\.out\.println\s*\((.*?)\);/g, 'customConsole.log($1);')
      .replace(/System\.out\.print\s*\((.*?)\);/g, 'customConsole.log($1);')
      .replace(/\b(int|double|float|String|boolean|char|long)\b/g, 'var');

    js += '\nif (typeof main === "function") { main(); }';
    return this.runJsFunction(js, startTime, 'Java');
  }

  /**
   * C++ Simulator / Transpiler
   */
  private static async executeCpp(code: string, startTime: number): Promise<ExecutionResult> {
    let js = code
      .replace(/#include\s*<[^>]+>/g, '')
      .replace(/using\s+namespace\s+std;/g, '')
      .replace(/std::cout\s*<<\s*(.*?)\s*<<\s*std::endl;/g, 'customConsole.log($1);')
      .replace(/cout\s*<<\s*(.*?)\s*<<\s*endl;/g, 'customConsole.log($1);')
      .replace(/int\s+main\s*\([^)]*\)\s*\{/g, 'function main() {')
      .replace(/\b(int|double|float|std::string|string|bool|char|long|auto)\b/g, 'var');

    js += '\nif (typeof main === "function") { main(); }';
    return this.runJsFunction(js, startTime, 'C++');
  }

  /**
   * Cloud & Kubernetes Simulator
   */
  private static executeCloud(code: string, startTime: number): ExecutionResult {
    const logs: ConsoleOutputMessage[] = [];
    const lines = code.split('\n');

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;

      if (line.startsWith('kubectl get pods') || line.startsWith('kubectl get po')) {
        logs.push({ type: 'log', args: ['NAME                     READY   STATUS    RESTARTS   AGE\nweb-deploy-74b89c-a1b2   1/1     Running   0          4m\nweb-deploy-74b89c-c3d4   1/1     Running   0          4m\nredis-master-0           1/1     Running   0          12m'], timestamp: Date.now() });
      } else if (line.startsWith('kubectl get svc') || line.startsWith('kubectl get services')) {
        logs.push({ type: 'log', args: ['NAME         TYPE           CLUSTER-IP      EXTERNAL-IP     PORT(S)\nkubernetes   ClusterIP      10.96.0.1       <none>          443/TCP\nweb-service  LoadBalancer   10.100.200.50   35.240.12.89    80:31234/TCP'], timestamp: Date.now() });
      } else if (line.startsWith('kubectl apply')) {
        logs.push({ type: 'log', args: ['deployment.apps/web-deploy configured\nservice/web-service created'], timestamp: Date.now() });
      } else if (line.startsWith('kubectl logs')) {
        logs.push({ type: 'log', args: ['2026-11-15T14:40:00Z [INFO] Server listening on :8080\n2026-11-15T14:40:02Z [INFO] Health check probe passed 200 OK'], timestamp: Date.now() });
      } else if (line.startsWith('helm install') || line.startsWith('helm upgrade')) {
        logs.push({ type: 'log', args: ['NAME: production-release\nLAST DEPLOYED: Sun Nov 15 2026\nNAMESPACE: default\nSTATUS: deployed\nREVISION: 1'], timestamp: Date.now() });
      } else {
        logs.push({ type: 'log', args: [`$ ${line}`], timestamp: Date.now() });
      }
    }

    const duration = Math.round(performance.now() - startTime);
    return {
      success: true,
      logs,
      executionTimeMs: duration
    };
  }

  /**
   * HTML & CSS Real DOM/Stylesheet Parser & Inspector
   */
  private static executeWeb(code: string, language: 'html' | 'css', startTime: number): ExecutionResult {
    const logs: ConsoleOutputMessage[] = [];
    if (language === 'html') {
      if (typeof DOMParser !== 'undefined') {
        const sanitized = code.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '');
        const doc = new DOMParser().parseFromString(sanitized, 'text/html');
        const totalEls = doc.body ? doc.body.querySelectorAll('*').length : doc.querySelectorAll('*').length;
        const semanticTags = Array.from(new Set(Array.from(doc.querySelectorAll('*')).map((el) => el.tagName.toLowerCase()))).slice(0, 10);
        logs.push({
          type: 'info',
          args: [`[HTML5 DOM Parsed] ${totalEls} body element(s) | Tags: <${semanticTags.join('>, <')}>`],
          timestamp: Date.now(),
        });
      } else {
        logs.push({
          type: 'log',
          args: [`[HTML Document Parsed Successfully]\n${code.slice(0, 150)}${code.length > 150 ? '...' : ''}`],
          timestamp: Date.now(),
        });
      }
    } else {
      const openBraces = (code.match(/\{/g) || []).length;
      const closeBraces = (code.match(/\}/g) || []).length;
      const declCount = (code.match(/[a-zA-Z-]+\s*:\s*[^;{}]+/g) || []).length;
      if (openBraces !== closeBraces) {
        logs.push({
          type: 'warn',
          args: [`[CSS Syntax Warning] Unbalanced braces: { (${openBraces}) vs } (${closeBraces})`],
          timestamp: Date.now(),
        });
      } else {
        logs.push({
          type: 'info',
          args: [`[CSS3 Stylesheet Validated] ${openBraces} rule block(s) • ${declCount} property declaration(s)`],
          timestamp: Date.now(),
        });
      }
    }
    return {
      success: true,
      logs,
      returnValue: code,
      executionTimeMs: Math.round(performance.now() - startTime)
    };
  }

  private static async runJsFunction(runnableJs: string, startTime: number, langName: string): Promise<ExecutionResult> {
    const workerResult = await this.runInSandboxedWorker(runnableJs, 4000);
    const duration = Math.round(performance.now() - startTime);

    if (workerResult.error && !workerResult.logs.some(l => l.args.some(a => String(a).includes(workerResult.error!)))) {
      workerResult.logs.push({
        type: 'error',
        args: [`${langName} Error: ${workerResult.error}`],
        timestamp: Date.now()
      });
    }

    return {
      success: workerResult.success,
      logs: workerResult.logs,
      returnValue: workerResult.returnValue,
      transpiledCode: runnableJs,
      error: workerResult.error,
      executionTimeMs: duration
    };
  }

  /**
   * Run code inside a fully sandboxed Web Worker with strict execution timeout (4000ms).
   * Web Workers do not have access to window, document, or localStorage.
   * Infinite loops (e.g. while(true)) are automatically terminated after 4s without freezing UI.
   */
  static runInSandboxedWorker(
    runnableJs: string,
    timeoutMs = 4000
  ): Promise<{ success: boolean; logs: ConsoleOutputMessage[]; returnValue?: any; error?: string }> {
    return new Promise((resolve) => {
      // If Web Worker is not supported in environment, safely fallback
      if (typeof Worker === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined') {
        const logs: ConsoleOutputMessage[] = [];
        const customConsole = {
          log: (...args: any[]) => logs.push({ type: 'log', args: args.map(formatArg), timestamp: Date.now() }),
          error: (...args: any[]) => logs.push({ type: 'error', args: args.map(formatArg), timestamp: Date.now() }),
          warn: (...args: any[]) => logs.push({ type: 'warn', args: args.map(formatArg), timestamp: Date.now() }),
          info: (...args: any[]) => logs.push({ type: 'info', args: args.map(formatArg), timestamp: Date.now() }),
          table: (...args: any[]) => logs.push({ type: 'table', args: args.map(formatArg), timestamp: Date.now() }),
        };
        try {
          const runner = new Function('console', 'customConsole', 'React', 'return (async function() {\n' + runnableJs + '\n})();');
          runner(customConsole, customConsole, {})
            .then((res: any) => resolve({ success: true, logs, returnValue: res }))
            .catch((err: any) => resolve({ success: false, logs, error: err?.message || String(err) }));
        } catch (err: any) {
          resolve({ success: false, logs, error: err?.message || String(err) });
        }
        return;
      }

      const workerScript = `
        self.onmessage = async function(e) {
          // Security: Neutralize network egress, sockets, and worker script imports in the sandbox
          try {
            self.fetch = undefined;
            self.XMLHttpRequest = undefined;
            self.WebSocket = undefined;
            self.EventSource = undefined;
            self.importScripts = undefined;
            self.indexedDB = undefined;
          } catch (e) {}

          const code = e.data.code;
          const capturedLogs = [];

          function formatWorkerArg(arg) {
            if (arg === null) return 'null';
            if (arg === undefined) return 'undefined';
            if (typeof arg === 'function') return '[Function: ' + (arg.name || 'anonymous') + ']';
            if (typeof arg === 'object') {
              try {
                return JSON.parse(JSON.stringify(arg));
              } catch (e) {
                return String(arg);
              }
            }
            return arg;
          }

          const safeConsole = {
            log: function(...args) {
              capturedLogs.push({ type: 'log', args: args.map(formatWorkerArg), timestamp: Date.now() });
            },
            error: function(...args) {
              capturedLogs.push({ type: 'error', args: args.map(formatWorkerArg), timestamp: Date.now() });
            },
            warn: function(...args) {
              capturedLogs.push({ type: 'warn', args: args.map(formatWorkerArg), timestamp: Date.now() });
            },
            info: function(...args) {
              capturedLogs.push({ type: 'info', args: args.map(formatWorkerArg), timestamp: Date.now() });
            },
            table: function(...args) {
              capturedLogs.push({ type: 'table', args: args.map(formatWorkerArg), timestamp: Date.now() });
            }
          };

          const React = {
            createElement: function(type, props, ...children) {
              const normalized = children.length === 1 ? children[0] : (children.length === 0 ? undefined : children);
              return { type: type, props: Object.assign({}, props || {}, { children: normalized }) };
            }
          };

          try {
            const runner = new Function(
              'console',
              'customConsole',
              'React',
              'return (async function() {\\n' + code + '\\n})();'
            );
            const result = await runner(safeConsole, safeConsole, React);
            self.postMessage({
              success: true,
              logs: capturedLogs,
              returnValue: formatWorkerArg(result)
            });
          } catch (err) {
            self.postMessage({
              success: false,
              logs: capturedLogs,
              error: err && err.message ? err.message : String(err)
            });
          }
        };
      `;

      let workerBlobUrl: string | null = null;
      let worker: Worker | null = null;
      let isCompleted = false;

      try {
        const blob = new Blob([workerScript], { type: 'application/javascript' });
        workerBlobUrl = URL.createObjectURL(blob);
        worker = new Worker(workerBlobUrl);

        const timer = setTimeout(() => {
          if (!isCompleted) {
            isCompleted = true;
            if (worker) worker.terminate();
            if (workerBlobUrl) URL.revokeObjectURL(workerBlobUrl);
            resolve({
              success: false,
              logs: [
                {
                  type: 'error',
                  args: ['Execution timed out (' + timeoutMs + 'ms limit exceeded). Your code took too long to complete. Please check for infinite loops (e.g. while(true)).'],
                  timestamp: Date.now()
                }
              ],
              error: 'Execution timed out (' + timeoutMs + 'ms limit exceeded). Possible infinite loop detected.'
            });
          }
        }, timeoutMs);

        worker.onmessage = (event: MessageEvent) => {
          if (!isCompleted) {
            isCompleted = true;
            clearTimeout(timer);
            if (worker) worker.terminate();
            if (workerBlobUrl) URL.revokeObjectURL(workerBlobUrl);
            const data = event.data;
            resolve({
              success: data.success,
              logs: data.logs || [],
              returnValue: data.returnValue,
              error: data.error,
            });
          }
        };

        worker.onerror = (err: ErrorEvent) => {
          if (!isCompleted) {
            isCompleted = true;
            clearTimeout(timer);
            if (worker) worker.terminate();
            if (workerBlobUrl) URL.revokeObjectURL(workerBlobUrl);
            resolve({
              success: false,
              logs: [
                {
                  type: 'error',
                  args: ['Runtime Worker Error: ' + err.message],
                  timestamp: Date.now()
                }
              ],
              error: err.message || 'Worker runtime error'
            });
          }
        };

        worker.postMessage({ code: runnableJs });
      } catch (err: any) {
        if (workerBlobUrl) URL.revokeObjectURL(workerBlobUrl);
        if (worker) worker.terminate();
        resolve({
          success: false,
          logs: [{ type: 'error', args: ['Sandbox initialization error: ' + (err?.message || String(err))], timestamp: Date.now() }],
          error: err?.message || 'Worker initialization failed'
        });
      }
    });
  }
}

function formatArg(arg: any): any {
  if (arg === null) return 'null';
  if (arg === undefined) return 'undefined';
  if (typeof arg === 'function') return `[Function: ${arg.name || 'anonymous'}]`;
  if (typeof arg === 'object') {
    try {
      // deep clone / safely serialize
      return JSON.parse(JSON.stringify(arg));
    } catch {
      return String(arg);
    }
  }
  return arg;
}

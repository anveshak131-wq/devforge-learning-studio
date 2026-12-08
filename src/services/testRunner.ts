import { TestCase, TestResultItem, Language } from '../types';
import { SqlSession } from './sqlEngine';
import { CodeExecutor } from './codeExecutor';

export class TestRunner {
  /**
   * Run automated tests for JavaScript/TypeScript/Python/SQL
   */
  static async runTests(
    code: string,
    language: Language,
    testCases: TestCase[],
    sqlSession?: SqlSession
  ): Promise<TestResultItem[]> {
    if (!testCases || testCases.length === 0) {
      return [];
    }

    if (language === 'sql') {
      return this.runSqlTests(code, testCases, sqlSession);
    }

    if (language === 'html' || language === 'css') {
      return this.runWebDomCssTests(code, language, testCases);
    }

    return this.runJsTsTests(code, language, testCases);
  }

  /**
   * Real browser DOMParser + sandboxed no-script iframe CSSOM verification for HTML/CSS,
   * while remaining 100% compatible with existing string-based assertions.
   */
  private static async runWebDomCssTests(
    code: string,
    language: 'html' | 'css',
    testCases: TestCase[]
  ): Promise<TestResultItem[]> {
    const execResult = await CodeExecutor.executeCode(code, language);
    const sanitized = code.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '');

    let parsedDoc: Document | null = null;
    if (typeof DOMParser !== 'undefined' && language === 'html') {
      parsedDoc = new DOMParser().parseFromString(sanitized, 'text/html');
    }

    let iframe: HTMLIFrameElement | null = null;
    let iframeWin: Window | null = null;

    if (typeof document !== 'undefined') {
      try {
        iframe = document.createElement('iframe');
        // Security: allow-same-origin WITHOUT allow-scripts guarantees zero JS execution inside sandbox
        iframe.setAttribute('sandbox', 'allow-same-origin');
        iframe.style.cssText = 'position:fixed;left:-9999px;top:-9999px;width:800px;height:600px;opacity:0;pointer-events:none;';
        iframe.srcdoc =
          language === 'html'
            ? sanitized
            : `<!doctype html><html><head><style>${sanitized}</style></head><body><div class="container box card nav sticky-nav"><h1 id="title">Title</h1><p class="text">Body</p><button class="btn">Click</button></div></body></html>`;
        document.body.appendChild(iframe);
        await new Promise<void>((resolve) => {
          const timer = setTimeout(resolve, 150);
          iframe!.onload = () => {
            clearTimeout(timer);
            resolve();
          };
        });
        iframeWin = iframe.contentWindow;
      } catch {
        iframeWin = null;
      }
    }

    const activeDoc = iframeWin?.document || parsedDoc;
    const qs = (sel: string) => activeDoc?.querySelector(sel) || null;
    const qsa = (sel: string) => (activeDoc ? Array.from(activeDoc.querySelectorAll(sel)) : []);
    const tagCount = (tag: string) => (activeDoc ? activeDoc.getElementsByTagName(tag).length : 0);
    const computedStyle = (sel: string): CSSStyleDeclaration | null => {
      if (!iframeWin || !iframeWin.document) return null;
      const el = iframeWin.document.querySelector(sel);
      return el ? iframeWin.getComputedStyle(el) : null;
    };

    const results: TestResultItem[] = [];
    try {
      for (const tc of testCases) {
        try {
          const fn = new Function(
            'code',
            'logs',
            'doc',
            'qs',
            'qsa',
            'tagCount',
            'computedStyle',
            `return (${tc.testFn});`
          );
          const passed = Boolean(fn(code, execResult.logs, activeDoc, qs, qsa, tagCount, computedStyle));
          results.push({
            id: tc.id,
            description: tc.description,
            passed,
            error: passed ? undefined : (tc.expectedMessage || `Goal not yet satisfied: ${tc.description}`),
          });
        } catch (err: any) {
          results.push({
            id: tc.id,
            description: tc.description,
            passed: false,
            error: err?.message || tc.expectedMessage || `Goal not yet satisfied: ${tc.description}`,
          });
        }
      }
    } finally {
      if (iframe && iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    }
    return results;
  }

  private static async runSqlTests(
    userQuery: string,
    testCases: TestCase[],
    sqlSession?: SqlSession
  ): Promise<TestResultItem[]> {
    let queryResults: any[] = [];
    let queryError: string | null = null;

    try {
      const activeSession = sqlSession || SqlSession.getSharedSession();
      await activeSession.ensureReady();
      queryResults = activeSession.runQuery(userQuery);
    } catch (err: any) {
      queryError = err.message;
    }

    const testResults: TestResultItem[] = [];

    for (const tc of testCases) {
      if (queryError) {
        testResults.push({
          id: tc.id,
          description: tc.description,
          passed: false,
          error: `Query failed: ${queryError}`
        });
        continue;
      }

      try {
        // Execute test assertion function
        // Environment provides: results (SqlResult[]), result (first table), columns, values, rowCount
        const result = queryResults[0] || { columns: [], values: [] };
        const columns = result.columns || [];
        const values = result.values || [];
        const rowCount = values.length;

        const assertionFn = new Function(
          'results',
          'result',
          'columns',
          'values',
          'rowCount',
          'query',
          `return (${tc.testFn});`
        );

        const passed = Boolean(assertionFn(queryResults, result, columns, values, rowCount, userQuery));
        testResults.push({
          id: tc.id,
          description: tc.description,
          passed,
          error: passed ? undefined : (tc.expectedMessage || `Goal not yet satisfied: ${tc.description}`)
        });
      } catch (err: any) {
        testResults.push({
          id: tc.id,
          description: tc.description,
          passed: false,
          error: `Goal not yet satisfied: ${tc.description}`
        });
      }
    }

    return testResults;
  }

  private static async runJsTsTests(
    code: string,
    language: Language,
    testCases: TestCase[]
  ): Promise<TestResultItem[]> {
    // First execute user code and get runtime environment
    const execResult = await CodeExecutor.executeCode(code, language);
    const testResults: TestResultItem[] = [];

    if (!execResult.success && execResult.error) {
      // If code itself didn't compile or threw an unhandled top-level exception
      return testCases.map(tc => ({
        id: tc.id,
        description: tc.description,
        passed: false,
        error: `Code execution failed: ${execResult.error}`
      }));
    }

    // Now test against user scope
    // We execute the transpiled JS along with each test assertion
    const isScriptingOrMarkup = language === 'html' || language === 'css' || language === 'bash' || language === 'git' || language === 'docker';
    const runnableCode = isScriptingOrMarkup ? '' : (execResult.transpiledCode || (language === 'javascript' ? code : ''));

    for (const tc of testCases) {
      try {
        const testScript = `
          const React = {
            createElement: (type, props, ...children) => {
              const normalizedChildren = children.length === 1 ? children[0] : (children.length === 0 ? undefined : children);
              return { type, props: { ...(props || {}), children: normalizedChildren } };
            }
          };
          const customConsole = {
            log: (...args) => {},
            error: (...args) => {},
            warn: (...args) => {},
            info: (...args) => {},
            table: (...args) => {}
          };
          const code = ${JSON.stringify(code)};
          const logs = ${JSON.stringify(execResult.logs)};
          const returnValue = ${JSON.stringify(execResult.returnValue !== undefined ? execResult.returnValue : null)};
          ${language === 'python' ? CodeExecutor.PYTHON_RUNTIME_HELPERS : ''}
          ${runnableCode}
          return (${tc.testFn});
        `;

        // Security: Run test assertion inside isolated, timed Web Worker sandbox
        const workerResult = await CodeExecutor.runInSandboxedWorker(testScript, 4000);
        const passed = workerResult.success && Boolean(workerResult.returnValue);

        testResults.push({
          id: tc.id,
          description: tc.description,
          passed,
          error: passed
            ? undefined
            : (workerResult.error || tc.expectedMessage || `Goal not yet satisfied: ${tc.description}`)
        });
      } catch (err: any) {
        testResults.push({
          id: tc.id,
          description: tc.description,
          passed: false,
          error: `Goal not yet satisfied: ${tc.description}`
        });
      }
    }

    return testResults;
  }
}

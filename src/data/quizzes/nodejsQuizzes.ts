import { CourseQuiz } from '../../types/quiz';

export const NODEJS_QUIZZES: CourseQuiz[] = [
  // MODULE 1: Node.js Runtime Architecture
  {
    id: 'node-mod-1-quiz',
    trackId: 'nodejs',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 1: Node.js Runtime Architecture',
    title: 'Module 1 Assessment: Node.js Runtime Architecture',
    subtitle: 'Check V8/libuv, event loop phases, process/env, CommonJS vs ESM, and npm/SemVer',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'node-m1-q1',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'Which component powers Node.js’s asynchronous non-blocking I/O event loop across operating systems?',
        codeLanguage: 'javascript',
        options: ['DOM Engine', 'libuv', 'Webpack', 'SQLite'],
        correctOptionIndex: 1,
        explanation: 'V8 executes JavaScript while `libuv` manages the event loop, async I/O polling, and worker thread pool.',
        skillCategory: 'V8 & libuv'
      },
      {
        id: 'node-m1-q2',
        trackId: 'nodejs',
        type: 'output_prediction',
        prompt: 'In Node.js, which callback queue drains **earliest** immediately after the current synchronous call stack finishes (even before Promise microtasks and timers)?',
        codeLanguage: 'javascript',
        options: ['setTimeout(fn, 0)', 'setImmediate(fn)', 'process.nextTick(fn)', 'I/O polling callbacks'],
        correctOptionIndex: 2,
        explanation: '`process.nextTick` callbacks drain immediately at the boundary of the current phase before Promise microtasks and timers.',
        skillCategory: 'nextTick vs setImmediate'
      },
      {
        id: 'node-m1-q3',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'In `package.json`, what does the caret range `"^1.4.2"` permit when running `npm update`?',
        codeLanguage: 'javascript',
        options: [
          'Any version including 2.0.0',
          'Minor and patch updates within major 1 (`>=1.4.2 <2.0.0`)',
          'Only patch updates (`1.4.x`)',
          'Exact version `1.4.2` only'
        ],
        correctOptionIndex: 1,
        explanation: 'Caret (`^`) allows non-breaking minor/patch upgrades (`<2.0.0`), whereas tilde (`~`) restricts to patch upgrades (`1.4.x`).',
        skillCategory: 'SemVer'
      },
      {
        id: 'node-m1-q4',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'How do you access CLI arguments passed to `node app.js --port=3000`?',
        codeLanguage: 'javascript',
        options: ['global.args', 'process.argv (user flags start at index 2)', 'process.env.argv', 'module.params'],
        correctOptionIndex: 1,
        explanation: '`process.argv[0]` is the node binary, `[1]` is the script path, and `[2+]` are the supplied CLI flags.',
        skillCategory: 'process.argv & env'
      },
      {
        id: 'node-m1-q5',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'How do you enable native ECMAScript Modules (`import` / `export`) for `.js` files in a Node.js package?',
        codeLanguage: 'javascript',
        options: [
          'Set `"type": "module"` in `package.json` (or use `.mjs`)',
          'Use `require.esm()`',
          'Add `"esm": false`',
          'Import from `window`'
        ],
        correctOptionIndex: 0,
        explanation: 'Setting `"type": "module"` in `package.json` or naming files `.mjs` enables native ESM resolution.',
        skillCategory: 'CommonJS vs ESM'
      }
    ]
  },

  // MODULE 2: The Event-Driven Architecture
  {
    id: 'node-mod-2-quiz',
    trackId: 'nodejs',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 2: The Event-Driven Architecture',
    title: 'Module 2 Assessment: EventEmitter & Pub/Sub',
    subtitle: 'Check EventEmitter `.on()`, `.once()`, `.emit()`, error conventions, and listener leaks',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'node-m2-q1',
        trackId: 'nodejs',
        type: 'spot_the_bug',
        prompt: 'What happens if an `EventEmitter` emits `"error"` (`emitter.emit("error", new Error("fail"))`) and NO `"error"` listener is registered?',
        codeLanguage: 'javascript',
        options: [
          'The event is silently ignored',
          'Node.js throws the error as an uncaught exception (potentially crashing the process)',
          'It retries in 500ms',
          'It automatically calls `off()`'
        ],
        correctOptionIndex: 1,
        explanation: 'By convention, unhandled `"error"` events crash/throw in Node.js — always attach `.on("error", handler)` on emitters.',
        skillCategory: 'Error Event Convention'
      },
      {
        id: 'node-m2-q2',
        trackId: 'nodejs',
        type: 'output_prediction',
        prompt: 'What does this EventEmitter snippet log?',
        codeSnippet: 'let count = 0;\nbus.once("ping", () => count++);\nbus.emit("ping");\nbus.emit("ping");\nconsole.log(count);',
        codeLanguage: 'javascript',
        options: ['0', '1', '2', 'Throws Error'],
        correctOptionIndex: 1,
        explanation: '`.once()` automatically removes the listener right before invoking it on the first event, so `count` stays `1`.',
        skillCategory: 'once vs on'
      },
      {
        id: 'node-m2-q3',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'Are registered listeners on `EventEmitter` called **synchronously** or **asynchronously** when `emitter.emit("order")` runs?',
        codeLanguage: 'javascript',
        options: [
          'Always asynchronously on the next tick',
          'Synchronously, in the exact order they were registered',
          'In random order in parallel threads',
          'Only after `process.exit`'
        ],
        correctOptionIndex: 1,
        explanation: 'By default, `EventEmitter.emit()` invokes listeners synchronously one by one in registration order.',
        skillCategory: 'Synchronous Emission'
      },
      {
        id: 'node-m2-q4',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'Why does Node print `MaxListenersExceededWarning` after registering >10 listeners on a single event name?',
        codeLanguage: 'javascript',
        options: [
          'It prevents emitting events forever',
          'It warns developers of potential memory leaks caused by forgetting to `.off()` / `.removeListener()` old handlers',
          'Node limits total app events to 10 globally',
          'You cannot use custom classes with EventEmitter'
        ],
        correctOptionIndex: 1,
        explanation: 'Default threshold of 10 helps catch forgotten unsubscriptions (adjustable via `setMaxListeners` when legitimately needed).',
        skillCategory: 'Memory Leak Prevention'
      },
      {
        id: 'node-m2-q5',
        trackId: 'nodejs',
        type: 'fill_in_blank',
        prompt: 'Which method adds a listener to the **beginning** of the listeners array so it runs before previously registered listeners?',
        codeLanguage: 'javascript',
        options: ['emitter.onFirst()', 'emitter.prependListener()', 'emitter.unshift()', 'emitter.emitFirst()'],
        correctOptionIndex: 1,
        explanation: '`prependListener(event, fn)` inserts the listener at index 0 of that event’s listener list.',
        skillCategory: 'prependListener'
      }
    ]
  },

  // MODULE 3: Buffers, Binary Data & Encodings
  {
    id: 'node-mod-3-quiz',
    trackId: 'nodejs',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 3: Buffers, Binary Data & Encodings',
    title: 'Module 3 Assessment: Buffers, Binary Data & Encodings',
    subtitle: 'Check Buffer.alloc vs allocUnsafe, multi-byte UTF-8 lengths, subarray views, and StringDecoder',
    passingScorePercent: 70,
    xpReward: 60,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'node-m3-q1',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'What security risk makes `Buffer.alloc(size)` safer than `Buffer.allocUnsafe(size)` if you do not overwrite every byte immediately?',
        codeLanguage: 'javascript',
        options: [
          'allocUnsafe throws out-of-memory immediately',
          'allocUnsafe does not zero-fill memory, so old sensitive process bytes (tokens, keys) may remain inside the buffer',
          'alloc only supports ASCII strings',
          'allocUnsafe converts strings to hex'
        ],
        correctOptionIndex: 1,
        explanation: 'Allocated uninitialized memory from `Buffer.allocUnsafe` can expose leftover heap data unless completely overwritten.',
        skillCategory: 'Buffer Security'
      },
      {
        id: 'node-m3-q2',
        trackId: 'nodejs',
        type: 'output_prediction',
        prompt: 'What is `Buffer.from("🚀").length` vs `"🚀".length` in UTF-8 / UTF-16?',
        codeLanguage: 'javascript',
        options: ['1 byte and 1 char', '4 bytes in UTF-8 Buffer (`"🚀".length` is 2 UTF-16 code units)', '2 bytes and 1 char', '8 bytes and 4 chars'],
        correctOptionIndex: 1,
        explanation: 'An emoji takes 4 UTF-8 bytes (`Buffer.byteLength("🚀") === 4`) while JS string `.length` counts UTF-16 code units (2).',
        skillCategory: 'Byte vs String Length'
      },
      {
        id: 'node-m3-q3',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'If `const slice = buf.subarray(0, 4); slice[0] = 65;`, what happens to the original `buf`?',
        codeLanguage: 'javascript',
        options: [
          'buf is unchanged because subarray clones bytes',
          '`buf[0]` ALSO changes to 65 because `.subarray()` creates a zero-copy view sharing the underlying memory',
          'Throws TypeError',
          'Deletes the rest of buf'
        ],
        correctOptionIndex: 1,
        explanation: 'Unlike copying with `.copy()`, `.subarray()` returns a view backed by the exact same `ArrayBuffer`.',
        skillCategory: 'Zero-Copy Views'
      },
      {
        id: 'node-m3-q4',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'Why use `StringDecoder` instead of naive `chunk.toString("utf8")` when reading multi-byte characters across binary stream chunks?',
        codeLanguage: 'javascript',
        options: [
          'It compresses text with gzip',
          'It buffers incomplete trailing multi-byte UTF-8 sequences at chunk boundaries until the remaining bytes arrive in the next chunk',
          'It converts UTF-8 to JSON automatically',
          'It blocks EventEmitter'
        ],
        correctOptionIndex: 1,
        explanation: 'Splitting a 3- or 4-byte character across two TCP/file chunks produces replacement `` unless buffered by `StringDecoder`.',
        skillCategory: 'StringDecoder'
      },
      {
        id: 'node-m3-q5',
        trackId: 'nodejs',
        type: 'fill_in_blank',
        prompt: 'Which method converts `Buffer.from("hello")` into an ASCII-safe Base64 string?',
        codeLanguage: 'javascript',
        options: ['buf.toBase64()', 'buf.toString("base64")', 'JSON.stringify(buf)', 'buf.encode("b64")'],
        correctOptionIndex: 1,
        explanation: '`buf.toString("base64")` or `buf.toString("hex")` encodes raw buffer bytes into target text encodings.',
        skillCategory: 'Character Encodings'
      }
    ]
  },

  // MODULE 4: Streams & Large Data Processing
  {
    id: 'node-mod-4-quiz',
    trackId: 'nodejs',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 4: Streams & Large Data Processing',
    title: 'Module 4 Assessment: Streams & Backpressure',
    subtitle: 'Check Readable/Writable/Transform streams, backpressure (`drain`), `pipeline()`, and `zlib`',
    passingScorePercent: 70,
    xpReward: 60,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'node-m4-q1',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'Why is `stream.pipeline(src, transform, dest)` preferred over chaining `src.pipe(transform).pipe(dest)`?',
        codeLanguage: 'javascript',
        options: [
          'pipe() does not support Readable streams',
          'pipeline() automatically forwards errors across ALL stages, destroys leaked streams on failure, and supports Promises (`stream/promises`)',
          'pipeline() loads the entire file into RAM first',
          'pipe() only runs on Windows'
        ],
        correctOptionIndex: 1,
        explanation: '`.pipe()` does not propagate error events or clean up upstream streams on failure; `pipeline()` handles cleanup & promise rejection safely.',
        skillCategory: 'stream.pipeline'
      },
      {
        id: 'node-m4-q2',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'What does it mean when `writable.write(chunk)` returns `false`?',
        codeLanguage: 'javascript',
        options: [
          'The write threw a fatal error',
          'The internal write buffer reached `highWaterMark` (backpressure); pause producing until the `"drain"` event fires',
          'The stream is closed permanently',
          'Data was encrypted'
        ],
        correctOptionIndex: 1,
        explanation: 'Respecting backpressure (waiting for `"drain"`) prevents memory bloat when fast readers overwhelm slow disk/network writers.',
        skillCategory: 'Backpressure & drain'
      },
      {
        id: 'node-m4-q3',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'Which stream type computes or mutates chunks on the fly between input and output (such as `zlib.createGzip()`)?',
        codeLanguage: 'javascript',
        options: ['Readable', 'Writable', 'Transform', 'EventEmitter only'],
        correctOptionIndex: 2,
        explanation: 'A `Transform` stream is a specialized `Duplex` whose output is computed directly from its input chunks.',
        skillCategory: 'Transform Streams'
      },
      {
        id: 'node-m4-q4',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'What is the primary memory advantage of streaming a 5 GB log file instead of calling `fs.promises.readFile()`?',
        codeLanguage: 'javascript',
        options: [
          'Streaming keeps constant small chunk memory usage (KB/MB) instead of buffering all 5 GB in V8 heap',
          'Streaming deletes the file while reading',
          'readFile() cannot read text files',
          'Streams bypass OS disk reads'
        ],
        correctOptionIndex: 0,
        explanation: 'Streams process incremental chunks (typically ~16–64 KB), avoiding out-of-memory crashes on large files.',
        skillCategory: 'Memory Efficiency'
      },
      {
        id: 'node-m4-q5',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'In Node HTTP servers, `req` and `res` are instances of which stream interfaces?',
        codeLanguage: 'javascript',
        options: [
          'req is Writable; res is Readable',
          'req is Readable (IncomingMessage); res is Writable (ServerResponse)',
          'Both are arrays',
          'Neither uses streams'
        ],
        correctOptionIndex: 1,
        explanation: 'Incoming HTTP request bodies stream in as a `Readable`, and responses stream out via `Writable`.',
        skillCategory: 'HTTP Streams'
      }
    ]
  },

  // MODULE 5: File System (fs) & Path Engineering
  {
    id: 'node-mod-5-quiz',
    trackId: 'nodejs',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 5: File System (fs) & Path Engineering',
    title: 'Module 5 Assessment: File System & Path Engineering',
    subtitle: 'Check fs/promises, path.join vs path.resolve, fs.stat, recursive directories, and atomic writes',
    passingScorePercent: 70,
    xpReward: 60,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'node-m5-q1',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'Why should backend request handlers import `fs/promises` (`await fs.readFile(...)`) instead of `fs.readFileSync(...)`?',
        codeLanguage: 'javascript',
        options: [
          'readFileSync cannot read UTF-8',
          'Sync `fs.*Sync` calls block the single JS event loop thread, stalling every other concurrent user request until disk I/O finishes',
          'fs/promises deletes temporary files automatically',
          'readFileSync ignores file permissions'
        ],
        correctOptionIndex: 1,
        explanation: 'Blocking the event loop in server handlers destroys concurrency; non-blocking `fs/promises` delegates I/O to libuv.',
        skillCategory: 'fs/promises vs Sync'
      },
      {
        id: 'node-m5-q2',
        trackId: 'nodejs',
        type: 'output_prediction',
        prompt: 'How does `path.resolve("/app", "/etc/hosts")` differ from `path.join("/app", "/etc/hosts")`?',
        codeLanguage: 'javascript',
        options: [
          'Both return "/app/etc/hosts"',
          'path.resolve treats a leading `/` segment ("/etc/hosts") as root and discards "/app" -> "/etc/hosts"; path.join joins segments -> "/app/etc/hosts"',
          'path.join reads the file from disk',
          'Both throw errors on Linux'
        ],
        correctOptionIndex: 1,
        explanation: '`path.resolve` simulates `cd` from left to right (an absolute segment resets the root), while `path.join` simply concatenates & normalizes.',
        skillCategory: 'path.join vs path.resolve'
      },
      {
        id: 'node-m5-q3',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'How do you safely create nested directories (`logs/2026/dec`) even if parent folders do not exist yet?',
        codeLanguage: 'javascript',
        options: [
          'fs.mkdir("logs/2026/dec")',
          'fs.mkdir("logs/2026/dec", { recursive: true })',
          'fs.writeFile("logs/2026/dec")',
          'fs.stat("logs/2026/dec")'
        ],
        correctOptionIndex: 1,
        explanation: 'Passing `{ recursive: true }` creates missing intermediate directories and succeeds cleanly if they already exist.',
        skillCategory: 'Directory Operations'
      },
      {
        id: 'node-m5-q4',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'What pattern prevents partially corrupted config files if Node crashes mid-write ("atomic file write")?',
        codeLanguage: 'javascript',
        options: [
          'Call `writeFile` twice in a row',
          'Write complete contents to a temp file in the same directory first, then atomically swap with `fs.rename(tmpPath, targetPath)`',
          'Use `appendFile`',
          'Set mode `0o444` before writing'
        ],
        correctOptionIndex: 1,
        explanation: 'POSIX `rename` atomically switches directory entries, ensuring readers see either the full old file or the full new file.',
        skillCategory: 'Atomic File Writes'
      },
      {
        id: 'node-m5-q5',
        trackId: 'nodejs',
        type: 'fill_in_blank',
        prompt: 'Which helper returns `.json` from `path.___("/var/log/config.json")`?',
        codeLanguage: 'javascript',
        options: ['basename', 'dirname', 'extname', 'parse'],
        correctOptionIndex: 2,
        explanation: '`path.extname()` returns the trailing extension including the dot (`".json"`).',
        skillCategory: 'Path Decomposition'
      }
    ]
  },

  // MODULE 6: HTTP Networking & Core Server Creation
  {
    id: 'node-mod-6-quiz',
    trackId: 'nodejs',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 6: HTTP Networking & Core Server Creation',
    title: 'Module 6 Assessment: HTTP Networking & Core Servers',
    subtitle: 'Check http.createServer, request body streams, status codes, CORS, and graceful shutdown',
    passingScorePercent: 70,
    xpReward: 70,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'node-m6-q1',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'In core `http.createServer((req, res) => ...)`, why isn’t `req.body` immediately available like a plain property?',
        codeLanguage: 'javascript',
        options: [
          'HTTP POST has no body',
          '`req` is a Readable stream arriving in network chunks (`for await (const chunk of req)`), so you collect & decode the chunks first',
          'Node blocks request bodies by default',
          'Only GET requests support bodies'
        ],
        correctOptionIndex: 1,
        explanation: 'Core `http` streams request payloads incrementally via `data`/`end` events or `for await` async iteration.',
        skillCategory: 'HTTP Request Body Streams'
      },
      {
        id: 'node-m6-q2',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'Which HTTP method do browsers automatically send as a CORS **preflight** before cross-origin JSON `PUT` or custom-header requests?',
        codeLanguage: 'javascript',
        options: ['HEAD', 'OPTIONS', 'TRACE', 'CONNECT'],
        correctOptionIndex: 1,
        explanation: 'Browsers issue an `OPTIONS` preflight checking `Access-Control-Allow-*` headers before non-simple cross-origin requests.',
        skillCategory: 'CORS & Preflight'
      },
      {
        id: 'node-m6-q3',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'Why handle `SIGTERM` / `SIGINT` with `server.close(() => process.exit(0))` instead of letting Kubernetes/Docker kill immediately?',
        codeLanguage: 'javascript',
        options: [
          'To skip TLS encryption',
          'Graceful shutdown stops accepting NEW connections while allowing active in-flight requests and DB pools to finish cleanly',
          'To restart nodemon automatically',
          'To clear browser localStorage'
        ],
        correctOptionIndex: 1,
        explanation: 'Calling `server.close()` prevents dropped in-flight responses during deployments/rolling restarts.',
        skillCategory: 'Graceful Shutdown'
      },
      {
        id: 'node-m6-q4',
        trackId: 'nodejs',
        type: 'output_prediction',
        prompt: 'Which HTTP status code properly indicates "resource created successfully" vs "invalid client JSON syntax"?',
        codeLanguage: 'javascript',
        options: ['200 and 500', '201 Created and 400 Bad Request', '204 and 404', '301 and 403'],
        correctOptionIndex: 1,
        explanation: '`201` signifies resource creation; `400` indicates malformed client input.',
        skillCategory: 'HTTP Status Codes'
      },
      {
        id: 'node-m6-q5',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'Which WHATWG API cleanly parses `req.url` query parameters without deprecated `url.parse()` warnings?',
        codeLanguage: 'javascript',
        options: ['new URL(req.url, `http://${req.headers.host}`)', 'JSON.parse(req.url)', 'req.params.query()', 'path.resolve(req.url)'],
        correctOptionIndex: 0,
        explanation: '`new URL(url, base).searchParams` provides standard query extraction (`url.searchParams.get(...)`).',
        skillCategory: 'URL API'
      }
    ]
  },

  // MODULE 7: Express.js & REST API Architecture
  {
    id: 'node-mod-7-quiz',
    trackId: 'nodejs',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 7: Express.js & REST API Architecture',
    title: 'Module 7 Assessment: Express.js & REST Architecture',
    subtitle: 'Check middleware pipelines, 4-arg error handlers, params vs query, express.Router, and security middleware',
    passingScorePercent: 70,
    xpReward: 70,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'node-m7-q1',
        trackId: 'nodejs',
        type: 'spot_the_bug',
        prompt: 'Why must an Express error-handling middleware declare ALL FOUR parameters `(err, req, res, next)` even if `next` is unused?',
        codeLanguage: 'javascript',
        options: [
          'JavaScript requires 4 parameters on every callback',
          'Express inspects `fn.length === 4` at registration time to distinguish error middleware from normal `(req, res, next)` middleware',
          'TypeScript crashes with 3 parameters',
          'Only `err` gets populated'
        ],
        correctOptionIndex: 1,
        explanation: 'Express relies on function arity (`4` params) to route `next(err)` failures into the error middleware.',
        skillCategory: 'Error Middleware'
      },
      {
        id: 'node-m7-q2',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'For route `/users/:id` receiving `GET /users/42?tab=billing`, where are `42` and `"billing"` located in Express?',
        codeLanguage: 'javascript',
        options: [
          'Both in req.body',
          '`req.params.id === "42"` and `req.query.tab === "billing"`',
          '`req.query.id` and `req.params.tab`',
          '`req.headers`'
        ],
        correctOptionIndex: 1,
        explanation: 'Named route segments populate `req.params`, while `?key=value` query strings populate `req.query`.',
        skillCategory: 'Params vs Query'
      },
      {
        id: 'node-m7-q3',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'What happens if a custom middleware neither sends a response (`res.send`/`res.json`) nor calls `next()`?',
        codeLanguage: 'javascript',
        options: [
          'Express sends 200 OK automatically',
          'The HTTP request hangs indefinitely until the client times out',
          'Express skips to the next route after 10ms',
          'It triggers `404 Not Found` immediately'
        ],
        correctOptionIndex: 1,
        explanation: 'Every middleware must either terminate the request/response cycle OR delegate via `next()`.',
        skillCategory: 'Middleware Pipeline'
      },
      {
        id: 'node-m7-q4',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'Which middleware parses incoming `Content-Type: application/json` payloads into `req.body`?',
        codeLanguage: 'javascript',
        options: ['express.static()', 'express.json()', 'helmet()', 'morgan()'],
        correctOptionIndex: 1,
        explanation: 'Built-in `app.use(express.json())` parses JSON bodies into `req.body`.',
        skillCategory: 'Body Parsing'
      },
      {
        id: 'node-m7-q5',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'What does `helmet()` add to an Express app?',
        codeLanguage: 'javascript',
        options: [
          'SQL database pooling',
          'Protective HTTP security response headers (CSP, X-Content-Type-Options, HSTS, etc.)',
          'Automatic file uploads',
          'Rate limit bypass'
        ],
        correctOptionIndex: 1,
        explanation: 'Helmet configures defensive HTTP headers to mitigate XSS, clickjacking, and MIME-sniffing.',
        skillCategory: 'Helmet Security Headers'
      }
    ]
  },

  // MODULE 8: Concurrency & Worker Threads
  {
    id: 'node-mod-8-quiz',
    trackId: 'nodejs',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 8: Concurrency & Worker Threads',
    title: 'Module 8 Assessment: Concurrency & Worker Threads',
    subtitle: 'Check worker_threads vs cluster vs child_process, AsyncLocalStorage, and Promise combinators',
    passingScorePercent: 70,
    xpReward: 75,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'node-m8-q1',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'When should you offload work to `worker_threads` instead of handling it inside normal `async/await` Promises on the main event loop?',
        codeLanguage: 'javascript',
        options: [
          'When making HTTP/DB I/O requests',
          'For heavy CPU-bound computation (image processing, bcrypt/hashing, large JSON/math crunching) that would otherwise block the single event loop',
          'For every `console.log`',
          'When sending small JSON responses'
        ],
        correctOptionIndex: 1,
        explanation: 'Promises do NOT create threads for JS CPU math; `worker_threads` keeps heavy CPU work off the main request event loop.',
        skillCategory: 'worker_threads'
      },
      {
        id: 'node-m8-q2',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'How does `child_process.spawn()` differ from `child_process.exec()`?',
        codeLanguage: 'javascript',
        options: [
          'exec streams huge outputs; spawn buffers everything in RAM',
          'spawn streams stdout/stderr incrementally without spawning a shell by default; exec runs a shell and buffers full output up to `maxBuffer`',
          'spawn only works on macOS',
          'exec creates Worker threads'
        ],
        correctOptionIndex: 1,
        explanation: '`spawn` is ideal for long-running processes or large data streams (and safer from shell injection), while `exec` buffers small command output.',
        skillCategory: 'spawn vs exec'
      },
      {
        id: 'node-m8-q3',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'What problem does `AsyncLocalStorage` solve in Node.js backend services?',
        codeLanguage: 'javascript',
        options: [
          'Compressing static assets',
          'Propagating per-request context (request ID, auth user, trace ID) across async/await boundaries without threading parameters through every function',
          'Replacing Redis',
          'Increasing CPU core count'
        ],
        correctOptionIndex: 1,
        explanation: 'AsyncLocalStorage provides async-safe request-scoped storage analogous to ThreadLocal in synchronous backends.',
        skillCategory: 'AsyncLocalStorage'
      },
      {
        id: 'node-m8-q4',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'What does the `cluster` module enable for an Express/HTTP server on an 8-core machine?',
        codeLanguage: 'javascript',
        options: [
          'Compiles JS into C++',
          'Forks multiple worker OS processes (one per CPU core) that share the same listening server port',
          'Shares a single mutable JS heap object directly across processes',
          'Merges SQL tables'
        ],
        correctOptionIndex: 1,
        explanation: 'Because one Node process runs JS on one core, `cluster` / PM2 scales HTTP servers across all CPU cores.',
        skillCategory: 'Cluster Scaling'
      },
      {
        id: 'node-m8-q5',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'Why is leaving `unhandledRejection` / `uncaughtException` completely unmonitored dangerous in production?',
        codeLanguage: 'javascript',
        options: [
          'Silent failures or dirty in-memory state can crash the process without structured logs or graceful shutdown',
          'Node restarts instantaneously with zero lost requests',
          'They convert into HTTP 200 OK',
          'They only happen in ESM'
        ],
        correctOptionIndex: 0,
        explanation: 'Logging catastrophic errors, draining connections, and letting the supervisor cleanly restart prevents corrupt state.',
        skillCategory: 'Process Error Safety'
      }
    ]
  },

  // MODULE 9: Database Integration & Caching
  {
    id: 'node-mod-9-quiz',
    trackId: 'nodejs',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 9: Database Integration & Caching',
    title: 'Module 9 Assessment: Database Integration & Caching',
    subtitle: 'Check parameterized SQL queries, transactions, Redis Cache-Aside, and optimistic concurrency',
    passingScorePercent: 70,
    xpReward: 75,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'node-m9-q1',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'Why MUST user inputs be passed as parameterized placeholders (`$1`, `?`) rather than template literal string interpolation in SQL queries?',
        codeLanguage: 'javascript',
        options: [
          'To compress SQL strings',
          'To stop SQL Injection by keeping SQL syntax and user data strictly separated at the driver/protocol level',
          'Because PostgreSQL rejects template literals in JS',
          'To bypass indexes'
        ],
        correctOptionIndex: 1,
        explanation: 'Bound parameters are never parsed as executable SQL commands, preventing SQL injection attacks.',
        skillCategory: 'Parameterized Queries'
      },
      {
        id: 'node-m9-q2',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'How does the **Cache-Aside (Lazy Loading)** pattern read data using Redis + Postgres?',
        codeLanguage: 'javascript',
        options: [
          'Always query Postgres and ignore Redis',
          'Check Redis first; on cache hit return immediately; on miss read DB, write to Redis with a TTL, and return',
          'Store only errors in Redis',
          'Wait 60 seconds before reading DB'
        ],
        correctOptionIndex: 1,
        explanation: 'Cache-Aside populates Redis lazily on read misses while keeping Redis hot with TTL expiration.',
        skillCategory: 'Cache-Aside Pattern'
      },
      {
        id: 'node-m9-q3',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'When wrapping multiple balance updates inside `BEGIN ... COMMIT` in Node, what MUST happen inside the `catch (err)` block?',
        codeLanguage: 'javascript',
        options: [
          'Call `COMMIT` anyway',
          'Execute `ROLLBACK` before releasing the client back to the connection pool',
          'Restart the database',
          'Ignore the error'
        ],
        correctOptionIndex: 1,
        explanation: 'Rolling back aborts partial mutations cleanly so pooled connections never leak dirty open transactions.',
        skillCategory: 'Transactions'
      },
      {
        id: 'node-m9-q4',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'How does **Optimistic Concurrency Control** prevent lost updates without long database row locks?',
        codeLanguage: 'javascript',
        options: [
          'Disable concurrent API routes',
          'Include `WHERE id = $1 AND version = $2` in UPDATE while incrementing `version`; 0 updated rows signals a concurrent conflict',
          'Keep transactions open for 5 minutes',
          'Use `SELECT *`'
        ],
        correctOptionIndex: 1,
        explanation: 'Version checking rejects stale concurrent writes cleanly with 0 affected rows so callers can retry or return 409 Conflict.',
        skillCategory: 'Optimistic Concurrency'
      },
      {
        id: 'node-m9-q5',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'Why should production `/healthz` readiness probes ping the DB/Redis lightly (`SELECT 1`)?',
        codeLanguage: 'javascript',
        options: [
          'To warm up all 1M rows in RAM',
          'To prevent load balancers/Kubernetes from routing traffic to pods whose backing connections are broken',
          'To migrate database schemas automatically',
          'To skip TLS handshakes'
        ],
        correctOptionIndex: 1,
        explanation: 'Readiness checks ensure traffic goes only to instances able to reach critical dependencies.',
        skillCategory: 'Health Probes'
      }
    ]
  },

  // MODULE 10: Production Security & Deployment
  {
    id: 'node-mod-10-quiz',
    trackId: 'nodejs',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 10: Production Security & Deployment',
    title: 'Module 10 Assessment: Production Security & Deployment',
    subtitle: 'Check Argon2/Bcrypt, JWT/cookies, XSS/CSRF defenses, Docker multi-stage, and observability',
    passingScorePercent: 70,
    xpReward: 80,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'node-m10-q1',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'Why use **Argon2** or **Bcrypt** instead of plain **SHA-256** for storing user passwords?',
        codeLanguage: 'javascript',
        options: [
          'SHA-256 output is reversible',
          'Argon2/Bcrypt include automatic per-user salts and intentional memory/CPU work factors that resist GPU brute-force cracking',
          'Argon2 stores plaintext passwords safely',
          'SHA-256 only hashes integers'
        ],
        correctOptionIndex: 1,
        explanation: 'Fast hashes like SHA-256 can be brute-forced at billions/sec on GPUs; adaptive KDFs enforce high cost per guess + unique salts.',
        skillCategory: 'Password Hashing'
      },
      {
        id: 'node-m10-q2',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'Which set of cookie flags best protects a session/refresh cookie from XSS theft AND cross-site CSRF attacks?',
        codeLanguage: 'javascript',
        options: [
          'httpOnly: false, secure: false',
          'httpOnly: true, secure: true, sameSite: "lax" (or "strict")',
          'domain: "*", maxAge: -1',
          'only path: "/admin"'
        ],
        correctOptionIndex: 1,
        explanation: '`httpOnly` hides the cookie from `document.cookie` JS (XSS), `secure` enforces HTTPS, and `sameSite` restricts cross-site sends (CSRF).',
        skillCategory: 'Secure Cookie Flags'
      },
      {
        id: 'node-m10-q3',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'What is the main benefit of a **multi-stage Dockerfile** (`builder` -> `runner`) for Node.js/TypeScript services?',
        codeLanguage: 'javascript',
        options: [
          'Allows running Python inside Nginx',
          'Drops TypeScript compilers, build tools, and devDependencies from the final image for dramatically smaller size and attack surface',
          'Bypasses npm install',
          'Disables container logs'
        ],
        correctOptionIndex: 1,
        explanation: 'Copying only compiled `dist/` and production `node_modules` into a slim base image shrinks images and removes build-tool vulnerabilities.',
        skillCategory: 'Multi-Stage Docker Builds'
      },
      {
        id: 'node-m10-q4',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'Why use structured JSON logging (like Pino) to `stdout` instead of rotating local text log files manually inside Node?',
        codeLanguage: 'javascript',
        options: [
          'Cloud/container log aggregators parse JSON fields cleanly for filtering/tracing, following the Twelve-Factor App stream model',
          'stdout encrypts passwords automatically',
          'console.log disables event loops',
          'JSON logs skip disk I/O permissions completely'
        ],
        correctOptionIndex: 0,
        explanation: 'Twelve-Factor apps treat logs as event streams written to stdout/stderr in machine-queryable structured JSON.',
        skillCategory: 'Structured Logging & 12-Factor'
      },
      {
        id: 'node-m10-q5',
        trackId: 'nodejs',
        type: 'conceptual',
        prompt: 'During JWT verification (`jwt.verify`), what MUST the server check beyond a valid signature?',
        codeLanguage: 'javascript',
        options: [
          'Only check that the string has 2 dots',
          'Pin allowed algorithms (rejecting `"alg": "none"`), verify expiration (`exp`), and verify issuer/audience (`iss`/`aud`) as needed',
          'Trust `jwt.decode()` without signature verification',
          'Store secret inside the JWT payload'
        ],
        correctOptionIndex: 1,
        explanation: 'Never use `jwt.decode` alone for auth, and always enforce allowed algorithms & expiration claims.',
        skillCategory: 'JWT Security'
      }
    ]
  },

  // -------------------------------------------------------------
  // NODE.JS FINAL CERTIFICATION EXAM (20 QUESTIONS SERVED BY SERVER)
  // -------------------------------------------------------------
  {
    id: 'nodejs-final-exam',
    trackId: 'nodejs',
    kind: 'final_exam',
    title: 'Node.js Backend Engineering: Final Certification Exam',
    subtitle: 'Comprehensive 20-question proctored evaluation of event loop, streams, Express APIs, concurrency, and security',
    passingScorePercent: 70,
    xpReward: 350,
    timeLimitSeconds: 1500,
    questions: []
  }
];

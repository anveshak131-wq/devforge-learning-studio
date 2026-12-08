import { CourseQuiz } from '../../types/quiz';

export const JAVASCRIPT_QUIZZES: CourseQuiz[] = [
  // MODULE 1: Syntax & Variables (Lessons 1-12 ONLY)
  {
    id: 'js-mod-1-quiz',
    trackId: 'javascript',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 1: Syntax & Variables',
    title: 'Module 1 Assessment: Syntax & Variables',
    subtitle: 'Check your mastery of let, const, primitive types, typeof, and template literals',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'js-m1-q1',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What will be logged to the console?',
        codeSnippet: 'const name = "Ada";\nlet score = 42;\nconsole.log(`${name}:${score}`);',
        codeLanguage: 'javascript',
        options: ['${name}:${score}', 'Ada:42', '"Ada":"42"', 'TypeError'],
        correctOptionIndex: 1,
        explanation: 'Backticks (`...`) create a template literal that interpolates variables inside ${...}.',
        skillCategory: 'Template Literals'
      },
      {
        id: 'js-m1-q2',
        trackId: 'javascript',
        type: 'conceptual',
        prompt: 'Which keyword declares a block-scoped binding whose identifier cannot be reassigned?',
        codeLanguage: 'javascript',
        options: ['let', 'var', 'const', 'static'],
        correctOptionIndex: 2,
        explanation: 'const prevents variable reassignment, whereas let allows reassigning new values.',
        skillCategory: 'const vs let'
      },
      {
        id: 'js-m1-q3',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What does this code print?',
        codeSnippet: 'let pending;\nconst empty = null;\nconsole.log(typeof pending, typeof "hi", "JS".length);',
        codeLanguage: 'javascript',
        options: ['null string 2', 'undefined string 2', 'undefined text 2', 'null object 2'],
        correctOptionIndex: 1,
        explanation: 'An uninitialized let variable is undefined (typeof is "undefined"), typeof "hi" is "string", and "JS".length is 2.',
        skillCategory: 'Types & typeof'
      },
      {
        id: 'js-m1-q4',
        trackId: 'javascript',
        type: 'spot_the_bug',
        prompt: 'What happens when running this snippet?',
        codeSnippet: 'const limit = 10;\nlimit = 20;\nconsole.log(limit);',
        codeLanguage: 'javascript',
        options: ['Prints 20', 'Prints 10', 'Throws a TypeError on reassignment to const', 'Silently ignores limit = 20'],
        correctOptionIndex: 2,
        explanation: 'Reassigning a const variable throws a TypeError at runtime.',
        skillCategory: 'Constants'
      },
      {
        id: 'js-m1-q5',
        trackId: 'javascript',
        type: 'fill_in_blank',
        prompt: 'Which property returns the number of characters in a string variable `label`?',
        codeLanguage: 'javascript',
        options: ['label.size', 'label.length', 'label.count()', 'typeof label'],
        correctOptionIndex: 1,
        explanation: 'Strings expose a .length property (not a method call) indicating character count.',
        skillCategory: 'String Length'
      }
    ]
  },

  // MODULE 2: Operators & Math (Lessons 1-24 ONLY)
  {
    id: 'js-mod-2-quiz',
    trackId: 'javascript',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 2: Operators & Math',
    title: 'Module 2 Assessment: Operators & Math',
    subtitle: 'Evaluate arithmetic, strict equality (===), Math helpers, and numeric conversion',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'js-m2-q1',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What will be printed?',
        codeSnippet: 'const a = 17 % 5;\nconst b = 2 ** 3;\nconsole.log(a, b);',
        codeLanguage: 'javascript',
        options: ['3 6', '2 8', '2 6', '3 8'],
        correctOptionIndex: 1,
        explanation: '17 % 5 gives the remainder 2, and 2 ** 3 computes 2 raised to the 3rd power (8).',
        skillCategory: 'Modulo & Exponents'
      },
      {
        id: 'js-m2-q2',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What does this log to the console?',
        codeSnippet: 'let points = 10;\npoints += 5;\npoints--;\nconsole.log(points);',
        codeLanguage: 'javascript',
        options: ['14', '15', '16', '9'],
        correctOptionIndex: 0,
        explanation: 'points starts at 10, adds 5 to become 15, then decrements by 1 to become 14.',
        skillCategory: 'Compound Assignment & Increment'
      },
      {
        id: 'js-m2-q3',
        trackId: 'javascript',
        type: 'conceptual',
        prompt: 'What does `"5" === 5` evaluate to in JavaScript?',
        codeLanguage: 'javascript',
        options: ['true because both contain 5', 'false because strict equality checks both value and type', 'Throws SyntaxError', 'undefined'],
        correctOptionIndex: 1,
        explanation: 'Strict equality (===) returns false when operand types differ (string vs number).',
        skillCategory: 'Strict Equality'
      },
      {
        id: 'js-m2-q4',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What is the output?',
        codeSnippet: 'console.log(Math.floor(4.9), Math.round(4.6), Math.max(3, 9, 1));',
        codeLanguage: 'javascript',
        options: ['5 5 9', '4 5 9', '4 4 9', '4 5 1'],
        correctOptionIndex: 1,
        explanation: 'Math.floor(4.9) rounds down to 4, Math.round(4.6) rounds to nearest integer 5, and Math.max returns 9.',
        skillCategory: 'Math Utilities'
      },
      {
        id: 'js-m2-q5',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What does `parseInt("42px", 10)` return?',
        codeLanguage: 'javascript',
        options: ['NaN', '42', '"42"', '0'],
        correctOptionIndex: 1,
        explanation: 'parseInt parses leading digits in base 10 until a non-digit character, returning 42.',
        skillCategory: 'Number Conversion'
      }
    ]
  },

  // MODULE 3: String Manipulation (Lessons 1-34 ONLY)
  {
    id: 'js-mod-3-quiz',
    trackId: 'javascript',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 3: String Manipulation',
    title: 'Module 3 Assessment: String Manipulation',
    subtitle: 'Verify trimming, slicing, searching, splitting, replacing, and padding strings',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'js-m3-q1',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What is printed?',
        codeSnippet: 'const raw = "  DevForge  ";\nconsole.log(raw.trim().toLowerCase());',
        codeLanguage: 'javascript',
        options: ['"  devforge  "', 'devforge', 'DEVFORGE', 'DevForge'],
        correctOptionIndex: 1,
        explanation: '.trim() removes surrounding whitespace and .toLowerCase() converts characters to lowercase.',
        skillCategory: 'String Cleaning & Case'
      },
      {
        id: 'js-m3-q2',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What does this slice and search code output?',
        codeSnippet: 'const word = "JavaScript";\nconsole.log(word.slice(0, 4), word.includes("Script"));',
        codeLanguage: 'javascript',
        options: ['JavaS true', 'Java true', 'Java false', 'Script true'],
        correctOptionIndex: 1,
        explanation: '.slice(0, 4) extracts indices 0..3 ("Java"), and .includes("Script") returns true.',
        skillCategory: 'slice & includes'
      },
      {
        id: 'js-m3-q3',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What is logged when calling `.indexOf()` on a missing substring?',
        codeSnippet: 'const msg = "hello world";\nconsole.log(msg.indexOf("xyz"));',
        codeLanguage: 'javascript',
        options: ['false', 'null', '-1', '0'],
        correctOptionIndex: 2,
        explanation: 'String.prototype.indexOf returns -1 when the searched text is not found.',
        skillCategory: 'indexOf'
      },
      {
        id: 'js-m3-q4',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What does this expression produce?',
        codeSnippet: 'const tag = "5".padStart(3, "0");\nconsole.log(tag, tag.startsWith("00"));',
        codeLanguage: 'javascript',
        options: ['"500" false', '"005" true', '"005" false', '"05" false'],
        correctOptionIndex: 1,
        explanation: 'padStart(3, "0") pads the left side with "0" up to length 3 ("005"), which starts with "00".',
        skillCategory: 'padStart & startsWith'
      },
      {
        id: 'js-m3-q5',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What is the `.length` of the result of `"a,b,c".split(",")`?',
        codeLanguage: 'javascript',
        options: ['1', '3', '5', '2'],
        correctOptionIndex: 1,
        explanation: 'Splitting "a,b,c" on "," produces 3 elements ("a", "b", "c").',
        skillCategory: 'split'
      }
    ]
  },

  // MODULE 4: Control Flow (Lessons 1-46 ONLY)
  {
    id: 'js-mod-4-quiz',
    trackId: 'javascript',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 4: Control Flow',
    title: 'Module 4 Assessment: Control Flow',
    subtitle: 'Check conditionals, boolean logic, ternary expressions, switch, ?? and ?.',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'js-m4-q1',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What is logged?',
        codeSnippet: 'const count = 0;\nconsole.log(count || 10, count ?? 10);',
        codeLanguage: 'javascript',
        options: ['0 0', '10 10', '10 0', '0 10'],
        correctOptionIndex: 2,
        explanation: '0 is falsy so `||` falls back to 10, whereas `??` (nullish coalescing) only falls back for null or undefined, keeping 0.',
        skillCategory: 'Nullish Coalescing (??)'
      },
      {
        id: 'js-m4-q2',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What does optional chaining evaluate to here?',
        codeSnippet: 'const role = "guest";\nconst label = role === "admin" ? "Full" : "Limited";\nconst user = undefined;\nconsole.log(label, user?.name);',
        codeLanguage: 'javascript',
        options: ['Full undefined', 'Limited undefined', 'Limited null', 'Throws TypeError'],
        correctOptionIndex: 1,
        explanation: 'The ternary picks "Limited", and `user?.name` short-circuits safely to undefined instead of throwing a TypeError.',
        skillCategory: 'Ternary & Optional Chaining'
      },
      {
        id: 'js-m4-q3',
        trackId: 'javascript',
        type: 'conceptual',
        prompt: 'Which set contains ONLY falsy values in JavaScript?',
        codeLanguage: 'javascript',
        options: ['0, "", null, undefined, NaN, false', '"0", [], {}, false', 'null, "false", -1, 0', 'undefined, [], "", NaN'],
        correctOptionIndex: 0,
        explanation: 'JavaScript has 6 main primitive falsy values here: false, 0, "", null, undefined, and NaN ("0", [], {} are truthy).',
        skillCategory: 'Truthy & Falsy'
      },
      {
        id: 'js-m4-q4',
        trackId: 'javascript',
        type: 'spot_the_bug',
        prompt: 'Why does `switch (1)` print BOTH "one" and "two"?',
        codeSnippet: 'switch (1) {\n  case 1: console.log("one");\n  case 2: console.log("two");\n  default: console.log("other");\n}',
        codeLanguage: 'javascript',
        options: [
          'switch uses loose comparison',
          'Missing break statements cause execution to fall through',
          'default always executes',
          'Only strings are valid in switch'
        ],
        correctOptionIndex: 1,
        explanation: 'Without break (or return), a matched case falls straight through into subsequent cases.',
        skillCategory: 'switch & default'
      },
      {
        id: 'js-m4-q5',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What does `!false && (true || false)` evaluate to?',
        codeLanguage: 'javascript',
        options: ['true', 'false', 'undefined', 'null'],
        correctOptionIndex: 0,
        explanation: '!false is true and (true || false) is true, so true && true evaluates to true.',
        skillCategory: 'Logical Operators'
      }
    ]
  },

  // MODULE 5: Loops & Iteration (Lessons 1-58 ONLY)
  {
    id: 'js-mod-5-quiz',
    trackId: 'javascript',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 5: Loops & Iteration',
    title: 'Module 5 Assessment: Loops & Iteration',
    subtitle: 'Master for, while, do...while, break/continue, for...of, and accumulator loops',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'js-m5-q1',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What will be printed?',
        codeSnippet: 'let total = 0;\nfor (let i = 1; i <= 5; i++) {\n  if (i === 3) continue;\n  if (i === 5) break;\n  total += i;\n}\nconsole.log(total);',
        codeLanguage: 'javascript',
        options: ['15', '12', '7', '10'],
        correctOptionIndex: 2,
        explanation: 'i=1 (total=1), i=2 (total=3), i=3 skipped via continue, i=4 (total=7), i=5 exits via break -> 7.',
        skillCategory: 'break & continue'
      },
      {
        id: 'js-m5-q2',
        trackId: 'javascript',
        type: 'conceptual',
        prompt: 'How is a `do...while` loop different from a standard `while` loop?',
        codeLanguage: 'javascript',
        options: [
          'It runs infinitely',
          'Its body always executes at least once before checking the condition',
          'It can only iterate over arrays',
          'It skips even iterations'
        ],
        correctOptionIndex: 1,
        explanation: 'do...while checks its condition at the bottom of the loop, guaranteeing at least one execution.',
        skillCategory: 'do...while Loop'
      },
      {
        id: 'js-m5-q3',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What does this loop print?',
        codeSnippet: 'let out = "";\nfor (let i = 3; i > 0; i--) {\n  out += i;\n}\nconsole.log(out);',
        codeLanguage: 'javascript',
        options: ['"123"', '"321"', '"3210"', '"0123"'],
        correctOptionIndex: 1,
        explanation: 'Counting down while i > 0 visits 3, 2, 1 and builds the string "321".',
        skillCategory: 'Reverse Loops'
      },
      {
        id: 'js-m5-q4',
        trackId: 'javascript',
        type: 'fill_in_blank',
        prompt: 'Which loop syntax directly iterates over the VALUES of `"JS"` or an array without manually indexing?',
        codeLanguage: 'javascript',
        options: ['for...in', 'for...of', 'while...in', 'switch...of'],
        correctOptionIndex: 1,
        explanation: 'for...of iterates over iterable values directly, whereas for...in iterates over property keys.',
        skillCategory: 'for...of vs for...in'
      },
      {
        id: 'js-m5-q5',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'How many times does the inner statement execute?',
        codeSnippet: 'let hits = 0;\nfor (let r = 0; r < 2; r++) {\n  for (let c = 0; c < 3; c++) {\n    hits++;\n  }\n}\nconsole.log(hits);',
        codeLanguage: 'javascript',
        options: ['5', '6', '2', '3'],
        correctOptionIndex: 1,
        explanation: '2 outer iterations × 3 inner iterations executes hits++ 6 times.',
        skillCategory: 'Nested Loops'
      }
    ]
  },

  // MODULE 6: Functions & Scope (Lessons 1-72 ONLY)
  {
    id: 'js-mod-6-quiz',
    trackId: 'javascript',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 6: Functions & Scope',
    title: 'Module 6 Assessment: Functions & Scope',
    subtitle: 'Check arrow functions, rest parameters, scope, callbacks, closures, and recursion',
    passingScorePercent: 70,
    xpReward: 60,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'js-m6-q1',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What is logged by this closure example?',
        codeSnippet: 'function makeCounter() {\n  let n = 0;\n  return () => ++n;\n}\nconst next = makeCounter();\nconsole.log(next(), next());',
        codeLanguage: 'javascript',
        options: ['0 1', '1 1', '1 2', 'undefined undefined'],
        correctOptionIndex: 2,
        explanation: 'The returned arrow function forms a closure over n, preserving and incrementing it across calls: 1 then 2.',
        skillCategory: 'Closures'
      },
      {
        id: 'js-m6-q2',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What does this function with default + rest parameters log?',
        codeSnippet: 'const tag = (prefix = "ID", ...nums) => `${prefix}:${nums.length}`;\nconsole.log(tag(undefined, 4, 8, 15));',
        codeLanguage: 'javascript',
        options: ['undefined:3', 'ID:3', 'ID:4', 'Error'],
        correctOptionIndex: 1,
        explanation: 'Passing undefined triggers the default parameter prefix = "ID", and ...nums collects the remaining 3 arguments.',
        skillCategory: 'Defaults & Rest Parameters'
      },
      {
        id: 'js-m6-q3',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What is the output of this recursive function?',
        codeSnippet: 'function sumTo(n) {\n  if (n <= 1) return n;\n  return n + sumTo(n - 1);\n}\nconsole.log(sumTo(4));',
        codeLanguage: 'javascript',
        options: ['4', '10', '6', '24'],
        correctOptionIndex: 1,
        explanation: '4 + 3 + 2 + 1 = 10.',
        skillCategory: 'Recursion'
      },
      {
        id: 'js-m6-q4',
        trackId: 'javascript',
        type: 'spot_the_bug',
        prompt: 'Why does accessing `secret` outside the `if` block throw a ReferenceError?',
        codeSnippet: 'if (true) {\n  const secret = "abc";\n}\nconsole.log(secret);',
        codeLanguage: 'javascript',
        options: [
          'const only works inside functions',
          'let and const are block-scoped to the enclosing { ... }',
          'if blocks are skipped in strict mode',
          'strings cannot be const'
        ],
        correctOptionIndex: 1,
        explanation: 'const and let bindings exist only within their enclosing block scope.',
        skillCategory: 'Block Scope'
      },
      {
        id: 'js-m6-q5',
        trackId: 'javascript',
        type: 'conceptual',
        prompt: 'Which statement best describes a pure function?',
        codeLanguage: 'javascript',
        options: [
          'It uses global variables for caching',
          'Given the same inputs it always returns the same output and causes no side effects',
          'It never uses return',
          'It mutates arguments in place for speed'
        ],
        correctOptionIndex: 1,
        explanation: 'Pure functions are deterministic and avoid mutating external state or inputs.',
        skillCategory: 'Pure Functions'
      }
    ]
  },

  // MODULE 7: Arrays & List Operations (Lessons 1-88 ONLY)
  {
    id: 'js-mod-7-quiz',
    trackId: 'javascript',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 7: Arrays & List Operations',
    title: 'Module 7 Assessment: Arrays & List Operations',
    subtitle: 'Test push/pop/splice/slice and higher-order methods (map, filter, reduce, find)',
    passingScorePercent: 70,
    xpReward: 60,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'js-m7-q1',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What does this chain output?',
        codeSnippet: 'const nums = [1, 2, 3, 4];\nconst total = nums.filter(n => n % 2 === 0).map(n => n * 10).reduce((acc, n) => acc + n, 0);\nconsole.log(total);',
        codeLanguage: 'javascript',
        options: ['10', '60', '100', '20'],
        correctOptionIndex: 1,
        explanation: 'filter keeps [2, 4], map turns them into [20, 40], and reduce sums them to 60.',
        skillCategory: 'filter, map, reduce'
      },
      {
        id: 'js-m7-q2',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What happens to `arr` after `.slice()` vs `.splice()`?',
        codeSnippet: 'const arr = ["a", "b", "c", "d"];\nconst part = arr.slice(1, 3);\nconsole.log(part.join("-"), arr.length);',
        codeLanguage: 'javascript',
        options: ['b-c 4', 'b-c-d 4', 'b-c 2', 'a-b 4'],
        correctOptionIndex: 0,
        explanation: 'slice(1, 3) non-mutatingly copies indices 1 and 2 (["b", "c"]), leaving arr length at 4.',
        skillCategory: 'slice & join'
      },
      {
        id: 'js-m7-q3',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What do `.find()` and `.findIndex()` return here?',
        codeSnippet: 'const nums = [5, 12, 8, 130];\nconsole.log(nums.find(n => n > 10), nums.findIndex(n => n > 200));',
        codeLanguage: 'javascript',
        options: ['[12, 130] -1', '12 -1', '12 undefined', '130 0'],
        correctOptionIndex: 1,
        explanation: '.find() returns the first matching value (12); .findIndex() returns -1 when no item matches.',
        skillCategory: 'find & findIndex'
      },
      {
        id: 'js-m7-q4',
        trackId: 'javascript',
        type: 'conceptual',
        prompt: 'Which pair adds and removes elements at the START of an array?',
        codeLanguage: 'javascript',
        options: ['push / pop', 'unshift / shift', 'slice / concat', 'map / join'],
        correctOptionIndex: 1,
        explanation: 'unshift() prepends to index 0, and shift() removes index 0.',
        skillCategory: 'Front Operations'
      },
      {
        id: 'js-m7-q5',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What does `splice` do in this snippet?',
        codeSnippet: 'const items = ["x", "y", "z"];\nitems.splice(1, 1, "B");\nconsole.log(items.join(","));',
        codeLanguage: 'javascript',
        options: ['x,B,y,z', 'x,B,z', 'B,y,z', 'x,y,B'],
        correctOptionIndex: 1,
        explanation: 'splice(1, 1, "B") removes 1 element at index 1 ("y") and inserts "B" in its place.',
        skillCategory: 'splice'
      }
    ]
  },

  // MODULE 8: Advanced Array Operations (Lessons 1-98 ONLY)
  {
    id: 'js-mod-8-quiz',
    trackId: 'javascript',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 8: Advanced Array Operations',
    title: 'Module 8 Assessment: Advanced Array Operations',
    subtitle: 'Check some/every, numeric sort, flat/flatMap, destructuring, spread, and Array.isArray',
    passingScorePercent: 70,
    xpReward: 60,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'js-m8-q1',
        trackId: 'javascript',
        type: 'spot_the_bug',
        prompt: 'Why does `[10, 2, 1].sort()` produce `[1, 10, 2]` instead of `[1, 2, 10]`?',
        codeLanguage: 'javascript',
        options: [
          '.sort() converts elements to strings and sorts lexicographically by default',
          '.sort() ignores integers above 9',
          '.sort() reverses arrays first',
          '.sort() only works on strings'
        ],
        correctOptionIndex: 0,
        explanation: 'Without a comparator `(a, b) => a - b`, Array.prototype.sort compares UTF-16 string representations ("10" < "2").',
        skillCategory: 'Array Sorting'
      },
      {
        id: 'js-m8-q2',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What is printed?',
        codeSnippet: 'const [head, ...tail] = [10, 20, 30, 40];\nconsole.log(head, tail.length, Array.isArray(tail));',
        codeLanguage: 'javascript',
        options: ['10 3 true', '10 4 true', '[10] 3 false', '10 3 false'],
        correctOptionIndex: 0,
        explanation: 'head captures 10, ...tail collects [20, 30, 40] (length 3), and Array.isArray(tail) is true.',
        skillCategory: 'Destructuring & Rest'
      },
      {
        id: 'js-m8-q3',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What do `.some()` and `.every()` return?',
        codeSnippet: 'const nums = [2, 4, 7];\nconsole.log(nums.some(n => n > 5), nums.every(n => n % 2 === 0));',
        codeLanguage: 'javascript',
        options: ['true true', 'false false', 'true false', 'false true'],
        correctOptionIndex: 2,
        explanation: '7 > 5 makes .some() true; 7 is odd so .every() is false.',
        skillCategory: 'some & every'
      },
      {
        id: 'js-m8-q4',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What is logged by `.flatMap()`?',
        codeSnippet: 'const out = [1, 2].flatMap(x => [x, x * 10]);\nconsole.log(out.join("-"));',
        codeLanguage: 'javascript',
        options: ['1,10-2,20', '1-10-2-20', '[1,10]-[2,20]', '1-2-10-20'],
        correctOptionIndex: 1,
        explanation: 'flatMap maps each element and flattens the resulting arrays by 1 level into [1, 10, 2, 20].',
        skillCategory: 'flatMap'
      },
      {
        id: 'js-m8-q5',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What does `Array.from("hi")` return?',
        codeLanguage: 'javascript',
        options: ['["hi"]', '["h", "i"]', '[104, 105]', 'TypeError'],
        correctOptionIndex: 1,
        explanation: 'Array.from converts any iterable (such as a string) into a shallow-copied Array of its items.',
        skillCategory: 'Array.from'
      }
    ]
  },

  // MODULE 9: Objects & Dictionaries (Lessons 1-112 ONLY)
  {
    id: 'js-mod-9-quiz',
    trackId: 'javascript',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 9: Objects & Dictionaries',
    title: 'Module 9 Assessment: Objects & Dictionaries',
    subtitle: 'Evaluate object destructuring, spread cloning, Object.entries/hasOwn, and freeze/seal',
    passingScorePercent: 70,
    xpReward: 60,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'js-m9-q1',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What is logged?',
        codeSnippet: 'const key = "tier";\nconst user = { name: "Kai", [key]: "pro" };\nconst updated = { ...user, tier: "vip" };\nconsole.log(user.tier, updated.tier);',
        codeLanguage: 'javascript',
        options: ['vip vip', 'pro vip', 'undefined vip', 'pro pro'],
        correctOptionIndex: 1,
        explanation: 'Computed property [key] sets user.tier to "pro". Spreading {...user, tier: "vip"} creates a new object without mutating user.',
        skillCategory: 'Computed Properties & Spread'
      },
      {
        id: 'js-m9-q2',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What does `Object.freeze` guarantee on shallow properties?',
        codeSnippet: 'const cfg = Object.freeze({ port: 8080 });\ncfg.port = 3000;\nconsole.log(cfg.port);',
        codeLanguage: 'javascript',
        options: ['Prints 3000', 'Remains 8080 (or throws TypeError in strict mode)', 'Deletes cfg.port', 'Prints undefined'],
        correctOptionIndex: 1,
        explanation: 'Object.freeze makes existing properties non-writable and prevents adding/deleting top-level properties.',
        skillCategory: 'Object.freeze'
      },
      {
        id: 'js-m9-q3',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What is printed?',
        codeSnippet: 'const scores = { a: 10, b: 20 };\nconsole.log(Object.keys(scores).length, Object.hasOwn(scores, "b"));',
        codeLanguage: 'javascript',
        options: ['2 true', '4 true', '2 false', '1 true'],
        correctOptionIndex: 0,
        explanation: 'Object.keys(scores) is ["a", "b"] (length 2), and Object.hasOwn confirms "b" is an own property.',
        skillCategory: 'Object Inspection'
      },
      {
        id: 'js-m9-q4',
        trackId: 'javascript',
        type: 'fill_in_blank',
        prompt: 'How do you destructure `title` from `book` and rename it to `bookTitle`?',
        codeLanguage: 'javascript',
        options: [
          'const { title as bookTitle } = book;',
          'const { title: bookTitle } = book;',
          'const [bookTitle = title] = book;',
          'const { bookTitle = title } = book;'
        ],
        correctOptionIndex: 1,
        explanation: 'Inside object destructuring, `{ sourceProp: localAlias }` renames the extracted variable.',
        skillCategory: 'Object Destructuring'
      },
      {
        id: 'js-m9-q5',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What does `this` refer to inside `account.balanceLabel()`?',
        codeSnippet: 'const account = {\n  amount: 50,\n  balanceLabel() { return "$" + this.amount; }\n};\nconsole.log(account.balanceLabel());',
        codeLanguage: 'javascript',
        options: ['"$undefined"', '"$50"', 'ReferenceError', '"amount"'],
        correctOptionIndex: 1,
        explanation: 'When invoked as `account.balanceLabel()`, `this` binds to `account`, giving `this.amount === 50`.',
        skillCategory: 'Object Methods & this'
      }
    ]
  },

  // MODULE 10: OOP & ES6 Classes (Lessons 1-122 ONLY)
  {
    id: 'js-mod-10-quiz',
    trackId: 'javascript',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 10: OOP & ES6 Classes',
    title: 'Module 10 Assessment: OOP & ES6 Classes',
    subtitle: 'Check classes, constructors, extends/super, getters/setters, static, and #private fields',
    passingScorePercent: 70,
    xpReward: 70,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'js-m10-q1',
        trackId: 'javascript',
        type: 'spot_the_bug',
        prompt: 'What happens if a subclass constructor omits `super()` before using `this`?',
        codeSnippet: 'class Animal { constructor(name) { this.name = name; } }\nclass Dog extends Animal {\n  constructor(name) { this.name = name; }\n}\nnew Dog("Rex");',
        codeLanguage: 'javascript',
        options: [
          'Works normally',
          'Throws ReferenceError because super() must initialize `this` in a derived class',
          'Calls Animal() automatically',
          'Sets this.name to undefined'
        ],
        correctOptionIndex: 1,
        explanation: 'In derived classes (`extends`), calling `super()` before referencing `this` is mandatory.',
        skillCategory: 'extends & super'
      },
      {
        id: 'js-m10-q2',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What does calling `new Vault().#pin` outside the class do?',
        codeSnippet: 'class Vault {\n  #pin = 1234;\n  check(p) { return p === this.#pin; }\n}',
        codeLanguage: 'javascript',
        options: ['Returns 1234', 'Returns undefined', 'SyntaxError — private fields (#pin) are only accessible inside the class body', 'Returns null'],
        correctOptionIndex: 2,
        explanation: 'ES private fields prefixed with `#` are strictly encapsulated by the JS engine and throw a SyntaxError if accessed externally.',
        skillCategory: 'Private Fields (#)'
      },
      {
        id: 'js-m10-q3',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'Where should a `static` method be called?',
        codeSnippet: 'class MathBox {\n  static double(n) { return n * 2; }\n}',
        codeLanguage: 'javascript',
        options: ['new MathBox().double(5)', 'MathBox.double(5)', 'Both', 'Neither'],
        correctOptionIndex: 1,
        explanation: 'static methods belong to the class constructor itself (`MathBox.double(5)`), not instances.',
        skillCategory: 'Static Methods'
      },
      {
        id: 'js-m10-q4',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What does this getter + `instanceof` snippet log?',
        codeSnippet: 'class Box {\n  constructor(w) { this._w = w; }\n  get doubleW() { return this._w * 2; }\n}\nconst b = new Box(5);\nconsole.log(b.doubleW, b instanceof Box);',
        codeLanguage: 'javascript',
        options: ['[Function] true', '10 true', '5 true', '10 false'],
        correctOptionIndex: 1,
        explanation: 'Getters compute on property read (`b.doubleW` -> 10) without parentheses, and `b instanceof Box` is true.',
        skillCategory: 'Getters & instanceof'
      },
      {
        id: 'js-m10-q5',
        trackId: 'javascript',
        type: 'conceptual',
        prompt: 'What is method overriding in class inheritance?',
        codeLanguage: 'javascript',
        options: [
          'Preventing subclasses from adding methods',
          'A subclass defining a method with the same name as its parent to provide specialized behavior',
          'Calling delete on parent methods',
          'Converting a class into JSON'
        ],
        correctOptionIndex: 1,
        explanation: 'Overriding replaces or extends a parent method implementation in the subclass.',
        skillCategory: 'Method Overriding'
      }
    ]
  },

  // MODULE 11: Error Handling & Modern Collections (Lessons 1-132 ONLY)
  {
    id: 'js-mod-11-quiz',
    trackId: 'javascript',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 11: Error Handling & Modern Collections',
    title: 'Module 11 Assessment: Error Handling, JSON, Set & Map',
    subtitle: 'Check try/catch/finally, Error types, JSON, Set, Map, and structuredClone',
    passingScorePercent: 70,
    xpReward: 70,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'js-m11-q1',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What gets logged by `try / catch / finally`?',
        codeSnippet: 'let trace = "";\ntry {\n  throw new Error("boom");\n} catch (e) {\n  trace += e.message;\n} finally {\n  trace += ":done";\n}\nconsole.log(trace);',
        codeLanguage: 'javascript',
        options: ['boom', ':done', 'boom:done', 'Nothing is logged'],
        correctOptionIndex: 2,
        explanation: 'catch handles the thrown Error message ("boom") and finally always executes afterward (":done").',
        skillCategory: 'try...catch...finally'
      },
      {
        id: 'js-m11-q2',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What is printed after deduplicating with `Set`?',
        codeSnippet: 'const ids = new Set([1, 2, 2, 3, 1]);\nids.delete(2);\nconsole.log(ids.size, ids.has(3));',
        codeLanguage: 'javascript',
        options: ['2 true', '3 true', '4 false', '2 false'],
        correctOptionIndex: 0,
        explanation: 'Set holds {1, 2, 3}; deleting 2 leaves {1, 3} with .size === 2 and .has(3) === true.',
        skillCategory: 'Set'
      },
      {
        id: 'js-m11-q3',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'Which method retrieves a stored value from a `Map` instance?',
        codeSnippet: 'const m = new Map();\nm.set("role", "lead");\nconsole.log(m.get("role"));',
        codeLanguage: 'javascript',
        options: ['m["role"]', 'm.get("role")', 'm.find("role")', 'm.read("role")'],
        correctOptionIndex: 1,
        explanation: 'Map uses `.set(k, v)`, `.get(k)`, and `.has(k)` rather than plain object bracket indexing.',
        skillCategory: 'Map'
      },
      {
        id: 'js-m11-q4',
        trackId: 'javascript',
        type: 'spot_the_bug',
        prompt: 'What happens if you pass malformed text to `JSON.parse("{bad: 1}")`?',
        codeLanguage: 'javascript',
        options: ['Returns {}', 'Returns null', 'Throws a SyntaxError', 'Fixes quotes automatically'],
        correctOptionIndex: 2,
        explanation: 'Valid JSON requires double-quoted property names; invalid JSON causes JSON.parse to throw SyntaxError.',
        skillCategory: 'JSON.parse'
      },
      {
        id: 'js-m11-q5',
        trackId: 'javascript',
        type: 'conceptual',
        prompt: 'What advantage does `structuredClone(obj)` have over `{ ...obj }`?',
        codeLanguage: 'javascript',
        options: [
          'It creates a shallow copy only',
          'It performs a true deep clone of nested objects, arrays, Maps, and Sets',
          'It automatically freezes all fields',
          'It serializes functions into strings'
        ],
        correctOptionIndex: 1,
        explanation: 'Object spread only shallow-copies top-level references, whereas structuredClone deep-copies nested structures.',
        skillCategory: 'structuredClone'
      }
    ]
  },

  // MODULE 12: Asynchronous JavaScript (Lessons 1-145 ONLY)
  {
    id: 'js-mod-12-quiz',
    trackId: 'javascript',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 12: Asynchronous JavaScript',
    title: 'Module 12 Assessment: Asynchronous JavaScript',
    subtitle: 'Master Event Loop, Promises, async/await, Promise.all, race, and allSettled',
    passingScorePercent: 70,
    xpReward: 75,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'js-m12-q1',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'In what order do these console statements execute?',
        codeSnippet: 'console.log("A");\nsetTimeout(() => console.log("B"), 0);\nPromise.resolve().then(() => console.log("C"));\nconsole.log("D");',
        codeLanguage: 'javascript',
        options: ['A, B, C, D', 'A, D, B, C', 'A, D, C, B', 'A, C, D, B'],
        correctOptionIndex: 2,
        explanation: 'Synchronous code runs first (A, D), then Promise microtasks (C), then macrotask callbacks like setTimeout (B).',
        skillCategory: 'Event Loop'
      },
      {
        id: 'js-m12-q2',
        trackId: 'javascript',
        type: 'conceptual',
        prompt: 'What happens to `Promise.all([p1, p2, p3])` if `p2` rejects?',
        codeLanguage: 'javascript',
        options: [
          'It resolves with [val1, null, val3]',
          'The returned Promise immediately rejects with p2’s rejection reason',
          'It retries p2 automatically',
          'It converts rejection into undefined'
        ],
        correctOptionIndex: 1,
        explanation: 'Promise.all fails fast: if any input promise rejects, Promise.all rejects immediately.',
        skillCategory: 'Promise.all vs allSettled'
      },
      {
        id: 'js-m12-q3',
        trackId: 'javascript',
        type: 'fill_in_blank',
        prompt: 'Which combinator waits for ALL promises to finish and returns `{ status, value | reason }` objects even when some reject?',
        codeLanguage: 'javascript',
        options: ['Promise.all', 'Promise.race', 'Promise.allSettled', 'Promise.resolve'],
        correctOptionIndex: 2,
        explanation: 'Promise.allSettled never short-circuits on rejection; it reports the settled outcome of every promise.',
        skillCategory: 'Promise.allSettled'
      },
      {
        id: 'js-m12-q4',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What does an `async` function ALWAYS return?',
        codeSnippet: 'async function ping() {\n  return "ok";\n}',
        codeLanguage: 'javascript',
        options: ['"ok"', 'A Promise that resolves to "ok"', 'undefined', 'A callback'],
        correctOptionIndex: 1,
        explanation: 'async functions always wrap their returned value inside a resolved Promise.',
        skillCategory: 'async/await'
      },
      {
        id: 'js-m12-q5',
        trackId: 'javascript',
        type: 'conceptual',
        prompt: 'How do you prevent a repeating `setInterval` timer from running forever?',
        codeLanguage: 'javascript',
        options: [
          'Pass its numeric timer ID to clearInterval(id)',
          'Return false inside the callback',
          'Call break inside setInterval',
          'Call Promise.race()'
        ],
        correctOptionIndex: 0,
        explanation: 'Saving the handle returned by setInterval and passing it to clearInterval stops future ticks.',
        skillCategory: 'Timers'
      }
    ]
  },

  // MODULE 13: Real-World Capstones (Lessons 1-150 ONLY)
  {
    id: 'js-mod-13-quiz',
    trackId: 'javascript',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 13: Real-World Capstones',
    title: 'Module 13 Assessment: Real-World Capstones',
    subtitle: 'Apply full JavaScript mastery across validation, state ledgers, and functional pipelines',
    passingScorePercent: 70,
    xpReward: 80,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'js-m13-q1',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What does this shopping cart subtotal + coupon reducer produce?',
        codeSnippet: 'const cart = [{ price: 100, qty: 2 }, { price: 50, qty: 1 }];\nconst sum = cart.reduce((acc, item) => acc + item.price * item.qty, 0);\nconsole.log(sum * 0.9);',
        codeLanguage: 'javascript',
        options: ['135', '225', '250', '200'],
        correctOptionIndex: 1,
        explanation: '(100×2 + 50×1) = 250; applying a 10% coupon (×0.9) produces 225.',
        skillCategory: 'E-Commerce Cart Engine'
      },
      {
        id: 'js-m13-q2',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What does this immutable task completion toggle produce?',
        codeSnippet: 'const tasks = [{ id: 1, done: false }, { id: 2, done: false }];\nconst next = tasks.map(t => t.id === 2 ? { ...t, done: !t.done } : t);\nconsole.log(tasks[1].done, next[1].done);',
        codeLanguage: 'javascript',
        options: ['true true', 'false true', 'false false', 'true false'],
        correctOptionIndex: 1,
        explanation: '.map() + object spread updates task 2 in `next` without mutating the original `tasks` array.',
        skillCategory: 'Immutable State Updates'
      },
      {
        id: 'js-m13-q3',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What does this Celsius-to-Fahrenheit converter return for 25°C?',
        codeSnippet: 'const cToF = c => (c * 9) / 5 + 32;\nconsole.log(cToF(25));',
        codeLanguage: 'javascript',
        options: ['57', '77', '82', '45'],
        correctOptionIndex: 1,
        explanation: '(25 × 9) / 5 + 32 = 45 + 32 = 77.',
        skillCategory: 'Conversion Logic'
      },
      {
        id: 'js-m13-q4',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What does this password policy helper return for `"Dev99!"`?',
        codeSnippet: 'const valid = pw => pw.length >= 8 && /[0-9]/.test(pw);\nconsole.log(valid("Dev99!"));',
        codeLanguage: 'javascript',
        options: ['true', 'false', '6', 'null'],
        correctOptionIndex: 1,
        explanation: '"Dev99!" has length 6 (< 8), so the short-circuiting && check returns false.',
        skillCategory: 'Password Validator'
      },
      {
        id: 'js-m13-q5',
        trackId: 'javascript',
        type: 'output_prediction',
        prompt: 'What is the final ledger balance?',
        codeSnippet: 'const tx = [{ type: "credit", amt: 500 }, { type: "debit", amt: 180 }];\nconst bal = tx.reduce((b, t) => t.type === "credit" ? b + t.amt : b - t.amt, 0);\nconsole.log(bal);',
        codeLanguage: 'javascript',
        options: ['680', '320', '-320', '180'],
        correctOptionIndex: 1,
        explanation: '0 + 500 - 180 = 320.',
        skillCategory: 'Expense & Budget Ledger'
      }
    ]
  },

  // -------------------------------------------------------------
  // JAVASCRIPT FINAL CERTIFICATION EXAM (20 QUESTIONS SERVED BY SERVER)
  // -------------------------------------------------------------
  {
    id: 'javascript-final-exam',
    trackId: 'javascript',
    kind: 'final_exam',
    title: 'JavaScript Mastery: Final Certification Exam',
    subtitle: 'Comprehensive 20-question proctored evaluation of modern ES2024+ JavaScript engineering',
    passingScorePercent: 70,
    xpReward: 300,
    timeLimitSeconds: 1500,
    questions: []
  }
];

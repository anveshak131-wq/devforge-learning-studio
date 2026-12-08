import { CourseQuiz } from '../../types/quiz';

export const TYPESCRIPT_QUIZZES: CourseQuiz[] = [
  // MODULE 1: Primitives & Basic Types
  {
    id: 'ts-mod-1-quiz',
    trackId: 'typescript',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 1: Primitives & Basic Types',
    title: 'Module 1 Assessment: Primitives & Basic Types',
    subtitle: 'Verify string/number/boolean, unknown vs any, void, literal types, and never',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'ts-m1-q1',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'Why is `unknown` safer than `any` when typing dynamic input?',
        codeLanguage: 'typescript',
        options: [
          'unknown skips all type checks at compile time',
          'unknown forces you to narrow or check the type before calling methods or accessing properties',
          'unknown only accepts numbers',
          'unknown converts values to strings automatically'
        ],
        correctOptionIndex: 1,
        explanation: 'Unlike `any` (which turns off type checking), `unknown` prohibits operations until type narrowing proves safety.',
        skillCategory: 'unknown vs any'
      },
      {
        id: 'ts-m1-q2',
        trackId: 'typescript',
        type: 'spot_the_bug',
        prompt: 'What will TypeScript report for this literal type assignment?',
        codeSnippet: 'let env: "dev" | "prod" = "dev";\nenv = "staging";',
        codeLanguage: 'typescript',
        options: [
          'Compiles cleanly',
          'Type error: Type \'"staging"\' is not assignable to type \'"dev" | "prod"\'',
          'Coerces "staging" to "dev"',
          'Runtime ReferenceError'
        ],
        correctOptionIndex: 1,
        explanation: 'String literal union types only allow the exact specified literal values.',
        skillCategory: 'Literal Types'
      },
      {
        id: 'ts-m1-q3',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'Which return type represents a function that NEVER completes normally (for example, always throws an error)?',
        codeLanguage: 'typescript',
        options: ['void', 'null', 'never', 'unknown'],
        correctOptionIndex: 2,
        explanation: 'A function returning `void` finishes without a useful value; `never` indicates unreachable completion (throws or infinite loop).',
        skillCategory: 'never Type'
      },
      {
        id: 'ts-m1-q4',
        trackId: 'typescript',
        type: 'output_prediction',
        prompt: 'What type does TypeScript infer for `const count = 42;`?',
        codeLanguage: 'typescript',
        options: ['any', 'number', '42 (literal type because const cannot be reassigned)', 'bigint'],
        correctOptionIndex: 2,
        explanation: 'A `const` initialized with a primitive literal narrows via inference to the literal type `42`.',
        skillCategory: 'Type Inference'
      },
      {
        id: 'ts-m1-q5',
        trackId: 'typescript',
        type: 'fill_in_blank',
        prompt: 'Which tsconfig/compiler mode catches unsafe `null` and `undefined` property access at compile time?',
        codeLanguage: 'typescript',
        options: ['allowJs', 'strictNullChecks', 'noEmit', 'downlevelIteration'],
        correctOptionIndex: 1,
        explanation: 'With `strictNullChecks` enabled, `null` and `undefined` are distinct types not assignable to `string` or `number` unless explicitly allowed.',
        skillCategory: 'Strict Null Handling'
      }
    ]
  },

  // MODULE 2: Arrays & Tuples
  {
    id: 'ts-mod-2-quiz',
    trackId: 'typescript',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 2: Arrays & Tuples',
    title: 'Module 2 Assessment: Arrays & Tuples',
    subtitle: 'Check typed arrays, readonly arrays, fixed tuples, named tuples, and rest tuples',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'ts-m2-q1',
        trackId: 'typescript',
        type: 'spot_the_bug',
        prompt: 'Why does `scores.push(99)` fail to compile here?',
        codeSnippet: 'const scores: readonly number[] = [80, 90];\nscores.push(99);',
        codeLanguage: 'typescript',
        options: [
          'readonly number[] cannot store integers',
          'Property "push" does not exist on type "readonly number[]"',
          'const arrays are always empty',
          'push only accepts strings'
        ],
        correctOptionIndex: 1,
        explanation: '`readonly number[]` (or `ReadonlyArray<number>`) omits mutating methods like push, pop, and index reassignment.',
        skillCategory: 'Readonly Arrays'
      },
      {
        id: 'ts-m2-q2',
        trackId: 'typescript',
        type: 'fill_in_blank',
        prompt: 'Which tuple type matches `["Ada", 100]` in exact positional order?',
        codeLanguage: 'typescript',
        options: ['(string | number)[]', '[string, number]', 'Array<string, number>', '{0: string, 1: number}'],
        correctOptionIndex: 1,
        explanation: 'A tuple `[string, number]` enforces exact length and positional element types.',
        skillCategory: 'Tuples'
      },
      {
        id: 'ts-m2-q3',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'What is valid syntax for a named tuple representing 2D coordinates?',
        codeLanguage: 'typescript',
        options: ['type Point = [x: number, y: number];', 'type Point = [x = number, y = number];', 'type Point = (x: number, y: number);', 'type Point = <x: number, y: number>;'],
        correctOptionIndex: 0,
        explanation: 'Named tuple labels use `[label: Type, ...]` syntax to improve IDE tooltips without changing tuple runtime shape.',
        skillCategory: 'Named Tuples'
      },
      {
        id: 'ts-m2-q4',
        trackId: 'typescript',
        type: 'output_prediction',
        prompt: 'Given `type Row = [string, ...boolean[]]`, which value satisfies `Row`?',
        codeLanguage: 'typescript',
        options: ['[true, false]', '["ok"]', '["ok", 1]', '[1, "ok"]'],
        correctOptionIndex: 1,
        explanation: 'A rest tuple element `...boolean[]` allows zero or more trailing booleans, so `["ok"]` is valid.',
        skillCategory: 'Tuple Rest Elements'
      },
      {
        id: 'ts-m2-q5',
        trackId: 'typescript',
        type: 'output_prediction',
        prompt: 'What type does `x` have in `const grid: number[][] = [[1, 2]]; const x = grid[0][1];`?',
        codeLanguage: 'typescript',
        options: ['number[]', 'number', 'number[][]', 'unknown'],
        correctOptionIndex: 1,
        explanation: 'Indexing twice into a 2D `number[][]` array yields an element of type `number`.',
        skillCategory: '2D Typed Arrays'
      }
    ]
  },

  // MODULE 3: Object Types & Interfaces
  {
    id: 'ts-mod-3-quiz',
    trackId: 'typescript',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 3: Object Types & Interfaces',
    title: 'Module 3 Assessment: Object Types & Interfaces',
    subtitle: 'Evaluate type vs interface, extends, readonly, index signatures, and excess property checks',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'ts-m3-q1',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'Which feature is unique to `interface` compared to a `type` alias?',
        codeLanguage: 'typescript',
        options: [
          'Supporting optional properties (?)',
          'Declaration merging when two interfaces share the same name in the same scope',
          'Describing object shapes',
          'Using readonly properties'
        ],
        correctOptionIndex: 1,
        explanation: 'Re-declaring an `interface` with the same name merges its members, whereas duplicate `type` names produce a compile error.',
        skillCategory: 'Declaration Merging'
      },
      {
        id: 'ts-m3-q2',
        trackId: 'typescript',
        type: 'spot_the_bug',
        prompt: 'Why does passing `{ id: 1, role: "admin", extra: true }` directly to `fn(u: { id: number; role: string })` fail?',
        codeLanguage: 'typescript',
        options: [
          'Booleans are disallowed in objects',
          'Excess property checking rejects unknown properties on fresh object literals',
          'role must be optional',
          'Objects cannot have 3 keys'
        ],
        correctOptionIndex: 1,
        explanation: 'TypeScript performs strict excess property checks when an object literal is directly assigned to a typed parameter/variable.',
        skillCategory: 'Excess Property Checks'
      },
      {
        id: 'ts-m3-q3',
        trackId: 'typescript',
        type: 'fill_in_blank',
        prompt: 'How do you declare an index signature for a dictionary mapping string keys to numeric counts?',
        codeLanguage: 'typescript',
        options: [
          'interface Counts { [key: string]: number; }',
          'interface Counts { key: string -> number; }',
          'interface Counts { string: number; }',
          'interface Counts { * : number; }'
        ],
        correctOptionIndex: 0,
        explanation: '`[key: string]: number` types dynamic string properties whose values are numbers.',
        skillCategory: 'Index Signatures'
      },
      {
        id: 'ts-m3-q4',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'Which syntax lets an interface `Admin` inherit from both `User` and `Auditable`?',
        codeLanguage: 'typescript',
        options: [
          'interface Admin extends User, Auditable {}',
          'interface Admin implements User, Auditable {}',
          'interface Admin inherits User + Auditable {}',
          'An interface can only extend one parent'
        ],
        correctOptionIndex: 0,
        explanation: 'Interfaces support comma-separated multiple inheritance with `extends`.',
        skillCategory: 'Interface Inheritance'
      },
      {
        id: 'ts-m3-q5',
        trackId: 'typescript',
        type: 'output_prediction',
        prompt: 'Given `interface Item { readonly sku: string; qty?: number; }`, which statement is true?',
        codeLanguage: 'typescript',
        options: [
          'qty is required on creation',
          'sku cannot be reassigned after object creation, and qty may be omitted',
          'sku is optional',
          'Both properties are readonly'
        ],
        correctOptionIndex: 1,
        explanation: '`readonly` blocks reassignment of `sku`, while `?` makes `qty` optional (`number | undefined`).',
        skillCategory: 'Optional & Readonly'
      }
    ]
  },

  // MODULE 4: Function Contracts & Overloads
  {
    id: 'ts-mod-4-quiz',
    trackId: 'typescript',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 4: Function Contracts & Overloads',
    title: 'Module 4 Assessment: Function Contracts & Overloads',
    subtitle: 'Check function signatures, rest params, overloads, `this` typing, and Promise<T>',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'ts-m4-q1',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'In an `async function fetchUser(): ???`, what must the return type annotation wrap `User` in?',
        codeLanguage: 'typescript',
        options: ['Async<User>', 'Promise<User>', 'Future<User>', 'User'],
        correctOptionIndex: 1,
        explanation: 'All async functions return a Promise, so TypeScript requires `Promise<User>`.',
        skillCategory: 'Async Return Types'
      },
      {
        id: 'ts-m4-q2',
        trackId: 'typescript',
        type: 'spot_the_bug',
        prompt: 'Which parameter order is a TypeScript compile error?',
        codeLanguage: 'typescript',
        options: [
          'function greet(name: string, title?: string)',
          'function greet(title?: string, name: string)',
          'function greet(name: string, title = "Dr.")',
          'function greet(...names: string[])'
        ],
        correctOptionIndex: 1,
        explanation: 'A required parameter (`name: string`) cannot follow an optional parameter (`title?: string`).',
        skillCategory: 'Optional Parameters'
      },
      {
        id: 'ts-m4-q3',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'When writing TypeScript function overloads, can callers invoke the final implementation signature directly if it differs from all overload signatures?',
        codeLanguage: 'typescript',
        options: [
          'Yes, always',
          'No — callers can only match one of the declared overload signatures above the implementation',
          'Only in arrow functions',
          'Overloads are only allowed on classes'
        ],
        correctOptionIndex: 1,
        explanation: 'The implementation signature itself is hidden from callers; only the overload signatures are externally callable.',
        skillCategory: 'Function Overloads'
      },
      {
        id: 'ts-m4-q4',
        trackId: 'typescript',
        type: 'fill_in_blank',
        prompt: 'Which type represents a callback taking a `number` and returning a `boolean`?',
        codeLanguage: 'typescript',
        options: ['(n: number) => boolean', '(n: number): boolean', 'function(number): boolean', 'number -> boolean'],
        correctOptionIndex: 0,
        explanation: 'Standalone function type expressions use `=>` between parameter list and return type.',
        skillCategory: 'Function Type Expressions'
      },
      {
        id: 'ts-m4-q5',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'Where does a fake `this` parameter (`function onClick(this: HTMLElement, ev: Event)`) compile away to in emitted JavaScript?',
        codeLanguage: 'typescript',
        options: [
          'It stays as the first runtime argument',
          'It is completely erased from JavaScript output and exists purely for compile-time checking',
          'It turns into `self`',
          'It throws in strict mode'
        ],
        correctOptionIndex: 1,
        explanation: 'A leading `this: Type` annotation is a TypeScript-only compile-time constraint erased in JS.',
        skillCategory: 'Typing this'
      }
    ]
  },

  // MODULE 5: Union & Intersection Types
  {
    id: 'ts-mod-5-quiz',
    trackId: 'typescript',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 5: Union & Intersection Types',
    title: 'Module 5 Assessment: Union & Intersection Types',
    subtitle: 'Check | and &, discriminated unions, narrowing (typeof/instanceof/in), and exhaustiveness',
    passingScorePercent: 70,
    xpReward: 60,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'ts-m5-q1',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'What makes a union type a "discriminated union"?',
        codeLanguage: 'typescript',
        options: [
          'Using `any` inside an intersection',
          'Every member shares a common literal discriminant property (e.g. `kind: "ok" | "err"`)',
          'Every member is a primitive number',
          'All properties are optional'
        ],
        correctOptionIndex: 1,
        explanation: 'Checking the shared literal tag narrows the union precisely to that single variant inside `if` or `switch`.',
        skillCategory: 'Discriminated Unions'
      },
      {
        id: 'ts-m5-q2',
        trackId: 'typescript',
        type: 'output_prediction',
        prompt: 'What type does `val` narrow to inside the `if` branch?',
        codeSnippet: 'function parse(val: string | number) {\n  if (typeof val === "string") {\n    return val.toUpperCase();\n  }\n  return val.toFixed(2);\n}',
        codeLanguage: 'typescript',
        options: ['string | number', 'string (and number in the remaining return)', 'unknown', 'never'],
        correctOptionIndex: 1,
        explanation: '`typeof val === "string"` narrows `val` to `string`, leaving `number` for the fallback return.',
        skillCategory: 'typeof Narrowing'
      },
      {
        id: 'ts-m5-q3',
        trackId: 'typescript',
        type: 'fill_in_blank',
        prompt: 'Which custom return annotation creates a user-defined type guard function?',
        codeSnippet: 'function isUser(x: unknown): ________ {\n  return typeof x === "object" && x !== null && "id" in x;\n}',
        codeLanguage: 'typescript',
        options: ['boolean', 'x is User', 'asserts User', 'typeof User'],
        correctOptionIndex: 1,
        explanation: 'A type predicate return annotation `x is User` tells TypeScript the parameter is `User` when the function returns `true`.',
        skillCategory: 'Type Guard Predicates'
      },
      {
        id: 'ts-m5-q4',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'If `type A = { id: number }` and `type B = { name: string }`, what properties must a value of `A & B` have?',
        codeLanguage: 'typescript',
        options: ['Either id OR name', 'Both id AND name', 'Only id', 'Neither unless cast'],
        correctOptionIndex: 1,
        explanation: 'An intersection type `A & B` merges all members from both types.',
        skillCategory: 'Intersection Types'
      },
      {
        id: 'ts-m5-q5',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'How do you enforce compile-time exhaustive checking in the `default` branch of a discriminated `switch`?',
        codeLanguage: 'typescript',
        options: [
          'Assign the remaining value to `const _exhaustive: never = value;`',
          'Log the value to console',
          'Cast value to `any`',
          'Return `undefined`'
        ],
        correctOptionIndex: 0,
        explanation: 'If a new union variant is added later without a case branch, assigning it to `never` causes an immediate compile error.',
        skillCategory: 'Exhaustiveness with never'
      }
    ]
  },

  // MODULE 6: Enums & Const Assertions
  {
    id: 'ts-mod-6-quiz',
    trackId: 'typescript',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 6: Enums & Const Assertions',
    title: 'Module 6 Assessment: Enums & Const Assertions',
    subtitle: 'Check numeric/string enums, reverse mapping, const enums, and `as const`',
    passingScorePercent: 70,
    xpReward: 60,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'ts-m6-q1',
        trackId: 'typescript',
        type: 'output_prediction',
        prompt: 'What is `Status.Closed` in `enum Status { Open = 1, Closed }`?',
        codeLanguage: 'typescript',
        options: ['0', '1', '2', '"Closed"'],
        correctOptionIndex: 2,
        explanation: 'Numeric enums auto-increment from the preceding member: Open is 1, so Closed is 2.',
        skillCategory: 'Numeric Enums'
      },
      {
        id: 'ts-m6-q2',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'Which enum kind generates reverse mappings (`Enum[0] === "Name"`) in compiled JavaScript?',
        codeLanguage: 'typescript',
        options: ['Numeric enums (non-const)', 'String enums', 'const enums', 'All objects'],
        correctOptionIndex: 0,
        explanation: 'Standard numeric enums emit bidirectional lookup objects; string enums do not create reverse mappings.',
        skillCategory: 'Reverse Mapping'
      },
      {
        id: 'ts-m6-q3',
        trackId: 'typescript',
        type: 'output_prediction',
        prompt: 'What type does `const roles = ["admin", "user"] as const;` infer?',
        codeLanguage: 'typescript',
        options: ['string[]', 'readonly ["admin", "user"]', '("admin" | "user")[]', '[string, string]'],
        correctOptionIndex: 1,
        explanation: '`as const` makes the array deeply `readonly` and narrows its elements to exact literal types.',
        skillCategory: 'as const Assertions'
      },
      {
        id: 'ts-m6-q4',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'What is the main runtime difference of a `const enum`?',
        codeLanguage: 'typescript',
        options: [
          'Its values can be mutated at runtime',
          'Its references are inlined directly at compile time with no runtime enum object emitted',
          'It only supports functions',
          'It throws on string values'
        ],
        correctOptionIndex: 1,
        explanation: 'const enums are erased during compilation and replaced inline with their literal values (note caveats under isolatedModules).',
        skillCategory: 'Const Enums'
      },
      {
        id: 'ts-m6-q5',
        trackId: 'typescript',
        type: 'output_prediction',
        prompt: 'In `const HTTP = { OK: 200, NOT_FOUND: 404 } as const;`, can you assign `HTTP.OK = 201`?',
        codeLanguage: 'typescript',
        options: ['Yes', 'No — `as const` marks all properties `readonly`', 'Only inside functions', 'Yes at runtime and compile time'],
        correctOptionIndex: 1,
        explanation: '`as const` recursively marks every property `readonly`.',
        skillCategory: 'Object as const'
      }
    ]
  },

  // MODULE 7: Generics Fundamentals (<T>)
  {
    id: 'ts-mod-7-quiz',
    trackId: 'typescript',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 7: Generics Fundamentals (<T>)',
    title: 'Module 7 Assessment: Generics Fundamentals (<T>)',
    subtitle: 'Check generic functions, classes, interfaces, default type params, and factories',
    passingScorePercent: 70,
    xpReward: 60,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'ts-m7-q1',
        trackId: 'typescript',
        type: 'output_prediction',
        prompt: 'When calling `identity("hello")` where `function identity<T>(arg: T): T`, what is the return type?',
        codeLanguage: 'typescript',
        options: ['any', 'string or "hello" inferred directly from the argument', 'unknown', 'T'],
        correctOptionIndex: 1,
        explanation: 'TypeScript infers `T` from the argument passed at the call site without requiring explicit `<string>`.',
        skillCategory: 'Generic Functions'
      },
      {
        id: 'ts-m7-q2',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'What does `interface ApiResult<T = unknown> { data: T; ok: boolean; }` allow?',
        codeLanguage: 'typescript',
        options: [
          'T must always be passed explicitly',
          'Consumers may omit `<T>` and fall back to the default `unknown` type',
          'T can only be `unknown`',
          'Makes ok optional'
        ],
        correctOptionIndex: 1,
        explanation: '`= unknown` provides a default generic type parameter when none is supplied.',
        skillCategory: 'Default Generic Types'
      },
      {
        id: 'ts-m7-q3',
        trackId: 'typescript',
        type: 'fill_in_blank',
        prompt: 'Which parameter signature lets a generic factory instantiate `new Ctor()`?',
        codeLanguage: 'typescript',
        options: ['Ctor: T', 'Ctor: new () => T', 'Ctor: typeof T', 'Ctor: T.constructor'],
        correctOptionIndex: 1,
        explanation: '`new () => T` describes a constructible class signature returning an instance of `T`.',
        skillCategory: 'Generic Factories'
      },
      {
        id: 'ts-m7-q4',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'What problem do generics solve in `class Stack<T>` compared to `class Stack` using `any[]`?',
        codeLanguage: 'typescript',
        options: [
          'Smaller JS output size',
          'Preserves element type safety across push/pop without losing autocomplete or type checks',
          'Automatically serializes items to JSON',
          'Runs faster V8 garbage collection'
        ],
        correctOptionIndex: 1,
        explanation: '`Stack<number>` guarantees only numbers are pushed and `pop()` returns `number | undefined`, unlike `any`.',
        skillCategory: 'Generic Classes'
      },
      {
        id: 'ts-m7-q5',
        trackId: 'typescript',
        type: 'output_prediction',
        prompt: 'In `function pair<K, V>(k: K, v: V): [K, V]`, what is the inferred type of `pair("id", 7)`?',
        codeLanguage: 'typescript',
        options: ['(string | number)[]', '[string, number]', '{ K: string, V: number }', 'unknown[]'],
        correctOptionIndex: 1,
        explanation: 'Returning `[K, V]` produces a typed tuple `[string, number]`.',
        skillCategory: 'Multiple Type Parameters'
      }
    ]
  },

  // MODULE 8: Generic Constraints & Keyof
  {
    id: 'ts-mod-8-quiz',
    trackId: 'typescript',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 8: Generic Constraints & Keyof',
    title: 'Module 8 Assessment: Generic Constraints & Keyof',
    subtitle: 'Check `extends` constraints, `keyof T`, and indexed access types `T[K]`',
    passingScorePercent: 70,
    xpReward: 70,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'ts-m8-q1',
        trackId: 'typescript',
        type: 'spot_the_bug',
        prompt: 'Why does `arg.length` fail to compile in `function logLen<T>(arg: T) { return arg.length; }`?',
        codeLanguage: 'typescript',
        options: [
          'Generics cannot have return statements',
          'Type `T` is unconstrained, so TypeScript cannot guarantee `arg` has a `.length` property',
          'length is a reserved keyword',
          'Only arrays work in generics'
        ],
        correctOptionIndex: 1,
        explanation: 'Adding a constraint `<T extends { length: number }>` guarantees `.length` exists on `arg`.',
        skillCategory: 'Generic Constraints'
      },
      {
        id: 'ts-m8-q2',
        trackId: 'typescript',
        type: 'output_prediction',
        prompt: 'Given `type User = { id: number; email: string }`, what is `type UserKey = keyof User`?',
        codeLanguage: 'typescript',
        options: ['number | string', '"id" | "email"', '["id", "email"]', 'string'],
        correctOptionIndex: 1,
        explanation: '`keyof User` produces the union of property name literal types: `"id" | "email"`.',
        skillCategory: 'keyof Operator'
      },
      {
        id: 'ts-m8-q3',
        trackId: 'typescript',
        type: 'output_prediction',
        prompt: 'In `function getProp<T, K extends keyof T>(obj: T, key: K): T[K]`, what is the return type of `getProp({ id: 5, name: "Bo" }, "id")`?',
        codeLanguage: 'typescript',
        options: ['number | string', 'number', 'string', 'unknown'],
        correctOptionIndex: 1,
        explanation: 'K resolves to `"id"`, and the indexed access type `T["id"]` resolves to `number`.',
        skillCategory: 'Indexed Access T[K]'
      },
      {
        id: 'ts-m8-q4',
        trackId: 'typescript',
        type: 'spot_the_bug',
        prompt: 'What happens if you call `getProp({ id: 5 }, "missing")` with `<T, K extends keyof T>`?',
        codeLanguage: 'typescript',
        options: [
          'Returns undefined cleanly',
          'Compile-time error because `"missing"` is not assignable to `"id"`',
          'Coerces `"missing"` to `"id"`',
          'Throws ReferenceError'
        ],
        correctOptionIndex: 1,
        explanation: '`K extends keyof T` prevents typos by rejecting invalid keys at compile time.',
        skillCategory: 'Keyof Constraints'
      },
      {
        id: 'ts-m8-q5',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'Given `type Row = { id: string; tags: string[] }`, what is `Row["tags"][number]`?',
        codeLanguage: 'typescript',
        options: ['string[]', 'string', 'number', 'never'],
        correctOptionIndex: 1,
        explanation: 'Indexing an array type with `[number]` extracts its element type (`string`).',
        skillCategory: 'Lookup Types'
      }
    ]
  },

  // MODULE 9: Type Narrowing & Guards
  {
    id: 'ts-mod-9-quiz',
    trackId: 'typescript',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 9: Type Narrowing & Guards',
    title: 'Module 9 Assessment: Type Narrowing & Guards',
    subtitle: 'Check array filter predicates, assertion functions (`asserts`), and control-flow narrowing',
    passingScorePercent: 70,
    xpReward: 70,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'ts-m9-q1',
        trackId: 'typescript',
        type: 'output_prediction',
        prompt: 'What type does `cleaned` have when passing a predicate to `.filter()`?',
        codeSnippet: 'const raw: (string | null)[] = ["a", null, "b"];\nconst cleaned = raw.filter((x): x is string => x !== null);',
        codeLanguage: 'typescript',
        options: ['(string | null)[]', 'string[]', 'null[]', 'unknown[]'],
        correctOptionIndex: 1,
        explanation: 'Supplying a type predicate `(x): x is string` lets `.filter()` narrow the resulting array type to `string[]`.',
        skillCategory: 'Array Filter Predicates'
      },
      {
        id: 'ts-m9-q2',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'What does an assertion function (`function assertNonNull<T>(v: T): asserts v is NonNullable<T>`) do when it returns normally?',
        codeLanguage: 'typescript',
        options: [
          'Returns a boolean to check in an if statement',
          'Narrows `v` for all subsequent code in the calling scope (throwing if the condition fails)',
          'Creates a copy of v',
          'Only works on numbers'
        ],
        correctOptionIndex: 1,
        explanation: 'Assertion signatures tell the compiler that if the function did not throw, the asserted condition holds for the rest of the scope.',
        skillCategory: 'Assertion Functions'
      },
      {
        id: 'ts-m9-q3',
        trackId: 'typescript',
        type: 'output_prediction',
        prompt: 'How does `"role" in entity` narrow `type Member = { name: string } | { role: string; level: number }`?',
        codeLanguage: 'typescript',
        options: [
          'It leaves the union unchanged',
          'Inside `if ("role" in entity)`, `entity` narrows to `{ role: string; level: number }`',
          'It casts `entity` to `any`',
          'It causes a compile error'
        ],
        correctOptionIndex: 1,
        explanation: 'The `in` operator narrows union members to those containing that property.',
        skillCategory: 'in Narrowing'
      },
      {
        id: 'ts-m9-q4',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'What type check cleanly distinguishes `string` from `string[]` at runtime and in TypeScript?',
        codeLanguage: 'typescript',
        options: ['typeof x === "array"', 'Array.isArray(x)', 'x instanceof String', 'x.length > 0'],
        correctOptionIndex: 1,
        explanation: 'Both strings and arrays have `.length` (and `typeof []` is `"object"`), so `Array.isArray(x)` accurately narrows array types.',
        skillCategory: 'Array.isArray Narrowing'
      },
      {
        id: 'ts-m9-q5',
        trackId: 'typescript',
        type: 'spot_the_bug',
        prompt: 'Why might truthiness narrowing (`if (val)`) hide a bug when `val: number | undefined`?',
        codeLanguage: 'typescript',
        options: [
          'Numbers cannot be checked in `if`',
          '`0` is falsy, so `val === 0` is treated the same as `undefined`',
          'undefined is truthy in TypeScript',
          'TypeScript bans truthiness checks'
        ],
        correctOptionIndex: 1,
        explanation: 'Checking `val !== undefined` instead of `if (val)` avoids accidentally skipping `0` or `""`.',
        skillCategory: 'Truthiness Pitfalls'
      }
    ]
  },

  // MODULE 10: Built-in Utility Types
  {
    id: 'ts-mod-10-quiz',
    trackId: 'typescript',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 10: Built-in Utility Types',
    title: 'Module 10 Assessment: Built-in Utility Types',
    subtitle: 'Check Partial, Required, Readonly, Record, Pick, Omit, Exclude, ReturnType, and Awaited',
    passingScorePercent: 70,
    xpReward: 70,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'ts-m10-q1',
        trackId: 'typescript',
        type: 'output_prediction',
        prompt: 'Given `type User = { id: number; name: string; password: string }`, what keys exist on `Omit<User, "password">`?',
        codeLanguage: 'typescript',
        options: ['password only', 'id and name', 'All three optional', 'id only'],
        correctOptionIndex: 1,
        explanation: '`Omit<T, K>` constructs a type with all properties of `T` except those listed in `K`.',
        skillCategory: 'Omit vs Pick'
      },
      {
        id: 'ts-m10-q2',
        trackId: 'typescript',
        type: 'fill_in_blank',
        prompt: 'Which utility type turns every property of `T` optional for an update/PATCH payload?',
        codeLanguage: 'typescript',
        options: ['Required<T>', 'Partial<T>', 'Readonly<T>', 'NonNullable<T>'],
        correctOptionIndex: 1,
        explanation: '`Partial<T>` marks all top-level properties of `T` with `?`.',
        skillCategory: 'Partial<T>'
      },
      {
        id: 'ts-m10-q3',
        trackId: 'typescript',
        type: 'output_prediction',
        prompt: 'What does `Exclude<"a" | "b" | "c", "a" | "c">` evaluate to?',
        codeLanguage: 'typescript',
        options: ['"a" | "c"', '"b"', 'never', '"a" | "b" | "c"'],
        correctOptionIndex: 1,
        explanation: '`Exclude<Union, Removed>` removes `"a"` and `"c"` from the union, leaving `"b"`.',
        skillCategory: 'Exclude'
      },
      {
        id: 'ts-m10-q4',
        trackId: 'typescript',
        type: 'output_prediction',
        prompt: 'Given `async function load(): Promise<number>`, what is `Awaited<ReturnType<typeof load>>`?',
        codeLanguage: 'typescript',
        options: ['Promise<number>', 'number', 'typeof load', 'unknown'],
        correctOptionIndex: 1,
        explanation: '`ReturnType` extracts `Promise<number>`, and `Awaited<...>` recursively unwraps it to `number`.',
        skillCategory: 'ReturnType & Awaited'
      },
      {
        id: 'ts-m10-q5',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'Which utility type enforces that an object contains an entry for EVERY key in a union `type Status = "open" | "closed"`?',
        codeLanguage: 'typescript',
        options: ['Record<Status, number>', 'Partial<Status>', 'Pick<Status, "open">', 'Parameters<Status>'],
        correctOptionIndex: 0,
        explanation: '`Record<Keys, Value>` requires every union key in `Keys` to map to `Value`.',
        skillCategory: 'Record<K, V>'
      }
    ]
  },

  // MODULE 11: Conditional & Mapped Types
  {
    id: 'ts-mod-11-quiz',
    trackId: 'typescript',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 11: Conditional & Mapped Types',
    title: 'Module 11 Assessment: Conditional & Mapped Types',
    subtitle: 'Check T extends U ? X : Y, infer, mapped modifiers (-?), `as` remapping, and template literal types',
    passingScorePercent: 70,
    xpReward: 75,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'ts-m11-q1',
        trackId: 'typescript',
        type: 'output_prediction',
        prompt: 'What does `type Unwrap<T> = T extends Array<infer U> ? U : T; type X = Unwrap<boolean[]>;` resolve to?',
        codeLanguage: 'typescript',
        options: ['boolean[]', 'boolean', 'unknown', 'never'],
        correctOptionIndex: 1,
        explanation: '`infer U` binds `U` to `boolean` inside the conditional match, returning `boolean`.',
        skillCategory: 'Conditional & infer'
      },
      {
        id: 'ts-m11-q2',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'In `{ -readonly [K in keyof T]-?: T[K] }`, what do `-readonly` and `-?` do?',
        codeLanguage: 'typescript',
        options: [
          'Mark properties private',
          'Strip both `readonly` and optional (`?`) modifiers from every mapped property',
          'Delete optional properties',
          'Add readonly to every key'
        ],
        correctOptionIndex: 1,
        explanation: 'A leading minus (`-readonly`, `-?`) removes existing modifiers from mapped keys.',
        skillCategory: 'Mapping Modifiers'
      },
      {
        id: 'ts-m11-q3',
        trackId: 'typescript',
        type: 'output_prediction',
        prompt: 'What union does `type Ev = `on${Capitalize<"click" | "hover">}`;` produce?',
        codeLanguage: 'typescript',
        options: ['"onClick" | "onHover"', '"onclick" | "onhover"', '"on" | "Click" | "Hover"', 'string'],
        correctOptionIndex: 0,
        explanation: 'Template literal types distribute over unions and combine with `Capitalize` to form `"onClick" | "onHover"`.',
        skillCategory: 'Template Literal Types'
      },
      {
        id: 'ts-m11-q4',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'When does a conditional type `T extends U ? X : Y` distribute over union members?',
        codeLanguage: 'typescript',
        options: [
          'Only when T is wrapped in a tuple `[T]`',
          'When `T` is a naked (unwrapped) generic type parameter and given a union',
          'Never in TypeScript',
          'Only inside classes'
        ],
        correctOptionIndex: 1,
        explanation: 'Naked type parameters distribute across unions; wrapping as `[T] extends [U]` disables distribution.',
        skillCategory: 'Distributive Conditionals'
      },
      {
        id: 'ts-m11-q5',
        trackId: 'typescript',
        type: 'fill_in_blank',
        prompt: 'Which clause lets a mapped type rename keys dynamically (`[K in keyof T as ...]`):',
        codeLanguage: 'typescript',
        options: ['where', 'as', 'from', 'infer'],
        correctOptionIndex: 1,
        explanation: 'Key remapping in mapped types uses `[K in keyof T as NewKeyExpr]`.',
        skillCategory: 'Key Remapping'
      }
    ]
  },

  // MODULE 12: Object-Oriented TypeScript
  {
    id: 'ts-mod-12-quiz',
    trackId: 'typescript',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 12: Object-Oriented TypeScript',
    title: 'Module 12 Assessment: Object-Oriented TypeScript',
    subtitle: 'Check public/private/protected, parameter properties, abstract classes, and implements',
    passingScorePercent: 70,
    xpReward: 75,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'ts-m12-q1',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'Where is a `protected` class member accessible that a `private` member is NOT?',
        codeLanguage: 'typescript',
        options: [
          'Anywhere globally',
          'Inside subclasses that `extend` the base class',
          'Only inside JSON.stringify',
          'Protected is identical to public'
        ],
        correctOptionIndex: 1,
        explanation: '`private` restricts access to the declaring class alone; `protected` also allows access within subclasses.',
        skillCategory: 'Access Modifiers'
      },
      {
        id: 'ts-m12-q2',
        trackId: 'typescript',
        type: 'output_prediction',
        prompt: 'What does `constructor(public readonly id: string) {}` automatically do?',
        codeLanguage: 'typescript',
        options: [
          'Only declares a parameter with no class field',
          'Declares a public readonly `id` property and assigns the constructor argument to `this.id`',
          'Creates a static field on the class',
          'Throws a syntax error'
        ],
        correctOptionIndex: 1,
        explanation: 'TypeScript parameter properties declare and initialize instance fields in one step.',
        skillCategory: 'Parameter Properties'
      },
      {
        id: 'ts-m12-q3',
        trackId: 'typescript',
        type: 'spot_the_bug',
        prompt: 'What happens if you try `new BaseService()` when `abstract class BaseService` is marked `abstract`?',
        codeLanguage: 'typescript',
        options: [
          'Creates an empty object',
          'Compile error: Cannot create an instance of an abstract class',
          'Skips abstract methods automatically',
          'Converts BaseService into an interface'
        ],
        correctOptionIndex: 1,
        explanation: 'Abstract classes serve as base templates for subclasses and cannot be instantiated directly.',
        skillCategory: 'Abstract Classes'
      },
      {
        id: 'ts-m12-q4',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'What does `class Repo implements Serializable` enforce?',
        codeLanguage: 'typescript',
        options: [
          'Copies method bodies from Serializable',
          'Verifies at compile time that Repo satisfies the contract declared by Serializable',
          'Makes Repo extend Serializable prototype at runtime',
          'Serializes Repo automatically'
        ],
        correctOptionIndex: 1,
        explanation: '`implements` validates contract compliance without inheriting implementation code.',
        skillCategory: 'implements'
      },
      {
        id: 'ts-m12-q5',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'What difference exists between TypeScript’s `private` keyword and JS `#field` private fields?',
        codeLanguage: 'typescript',
        options: [
          'TypeScript `private` is enforced at compile time and erased in JS; `#field` is enforced at runtime too',
          'They have opposite inheritance behavior at runtime',
          '`private` cannot be used with readonly',
          '#field works only in interfaces'
        ],
        correctOptionIndex: 0,
        explanation: 'TS `private` is a compile-time check erased during compilation, while `#field` uses native ECMAScript runtime privacy.',
        skillCategory: 'Encapsulation'
      }
    ]
  },

  // MODULE 13: Namespaces & Type Declarations
  {
    id: 'ts-mod-13-quiz',
    trackId: 'typescript',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 13: Namespaces & Type Declarations',
    title: 'Module 13 Assessment: Type Imports & Ambient Declarations',
    subtitle: 'Check `import type`, `declare`, `declare global`, and module augmentation',
    passingScorePercent: 70,
    xpReward: 75,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'ts-m13-q1',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'Why should you use `import type { User } from "./types"` for type-only imports?',
        codeLanguage: 'typescript',
        options: [
          'It freezes User properties at runtime',
          'It guarantees the import is completely erased from emitted JavaScript and avoids bundler/circular runtime import issues',
          'It exports User globally',
          'It turns interfaces into classes'
        ],
        correctOptionIndex: 1,
        explanation: '`import type` signals to both TypeScript and bundlers (like esbuild/sucrase/vite) that no runtime import is emitted.',
        skillCategory: 'import type'
      },
      {
        id: 'ts-m13-q2',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'What is the purpose of an ambient declaration such as `declare const APP_VERSION: string;` in a `.d.ts` file?',
        codeLanguage: 'typescript',
        options: [
          'Defines a new runtime variable in memory',
          'Tells the compiler about a symbol that already exists at runtime (e.g. injected by build tooling or a script tag)',
          'Deletes the global variable',
          'Creates a JavaScript proxy'
        ],
        correctOptionIndex: 1,
        explanation: '`declare` provides compile-time type info for externally provided runtime globals without emitting code.',
        skillCategory: 'Ambient Declarations'
      },
      {
        id: 'ts-m13-q3',
        trackId: 'typescript',
        type: 'fill_in_blank',
        prompt: 'Inside an ES module file (which has `export`/`import`), how do you add a property to the global `Window` interface?',
        codeLanguage: 'typescript',
        options: [
          'Just write `interface Window { ... }` at top level',
          'Wrap `interface Window { ... }` inside `declare global { ... }`',
          'Use `window.extend()`',
          'Export a class named Window'
        ],
        correctOptionIndex: 1,
        explanation: 'Module files create a module scope; augmenting globals from inside a module requires `declare global { ... }`.',
        skillCategory: 'Global Augmentation'
      },
      {
        id: 'ts-m13-q4',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'What does module augmentation (`declare module "express-serve-static-core" { ... }`) enable?',
        codeLanguage: 'typescript',
        options: [
          'Editing node_modules directly',
          'Safely extending third-party library types (like adding `user` to `Request`) cleanly in your own `.d.ts` file',
          'Downloading npm packages at compile time',
          'Bypassing tsconfig checks'
        ],
        correctOptionIndex: 1,
        explanation: 'Module augmentation leverages interface merging on imported module declarations without modifying vendor source.',
        skillCategory: 'Module Augmentation'
      },
      {
        id: 'ts-m13-q5',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'Which file extension holds pure type declarations with no emitted JavaScript?',
        codeLanguage: 'typescript',
        options: ['.ts', '.tsx', '.d.ts', '.mts'],
        correctOptionIndex: 2,
        explanation: '`.d.ts` files are declaration files containing types/ambient signatures only.',
        skillCategory: 'Declaration Files'
      }
    ]
  },

  // MODULE 14: Enterprise Architecture Capstones
  {
    id: 'ts-mod-14-quiz',
    trackId: 'typescript',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 14: Enterprise Architecture Capstones',
    title: 'Module 14 Assessment: Enterprise Architecture Capstones',
    subtitle: 'Check typed reducers, event emitters, REST clients, schema validators, and repositories',
    passingScorePercent: 70,
    xpReward: 80,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'ts-m14-q1',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'In a typed `EventEmitter<Events extends Record<string, any>>`, how does `emit<K extends keyof Events>(ev: K, payload: Events[K])` prevent bugs?',
        codeLanguage: 'typescript',
        options: [
          'It retries failed callbacks',
          'It ties each event name `K` strictly to its exact payload type `Events[K]`',
          'It converts events to JSON strings',
          'It removes listeners automatically'
        ],
        correctOptionIndex: 1,
        explanation: 'Connecting generic `K extends keyof Events` with `Events[K]` prevents passing mismatched payloads for an event name.',
        skillCategory: 'Typed Event Emitter'
      },
      {
        id: 'ts-m14-q2',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'What is the core benefit of a Zod-style runtime validator exposing `type Infer<S> = ...`?',
        codeLanguage: 'typescript',
        options: [
          'Single source of truth: runtime validation AND compile-time TypeScript types stay synchronized automatically',
          'Eliminates the need for JSON',
          'Makes types visible inside SQL',
          'Turns all numbers into strings'
        ],
        correctOptionIndex: 0,
        explanation: 'Inferring TS types from the runtime schema guarantees runtime checks and static types never drift apart.',
        skillCategory: 'Schema Validator'
      },
      {
        id: 'ts-m14-q3',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'In a Redux-style discriminated union reducer, why is `Action` modeled as `{ type: "ADD"; item: Item } | { type: "CLEAR" }`?',
        codeLanguage: 'typescript',
        options: [
          'To let every action carry optional unrelated payloads',
          'Switching on `action.type` guarantees `action.item` is available only in the `"ADD"` branch',
          'To skip switch statements',
          'Because reducers cannot use interfaces'
        ],
        correctOptionIndex: 1,
        explanation: 'Discriminated unions enforce per-action payload typing and allow `never` exhaustiveness checking.',
        skillCategory: 'State Store & Reducer'
      },
      {
        id: 'ts-m14-q4',
        trackId: 'typescript',
        type: 'fill_in_blank',
        prompt: 'In `interface Repository<T extends { id: string }>`, why is `<T extends { id: string }>` used?',
        codeLanguage: 'typescript',
        options: [
          'To make `findById` work across any entity guaranteeing an `id: string` field',
          'To restrict T strictly to strings',
          'To disable generics',
          'To freeze repository methods'
        ],
        correctOptionIndex: 0,
        explanation: 'Constraining `T` lets shared CRUD repository methods safely index `entity.id`.',
        skillCategory: 'Generic Repository'
      },
      {
        id: 'ts-m14-q5',
        trackId: 'typescript',
        type: 'conceptual',
        prompt: 'When designing an HTTP client method `get<T>(url: string): Promise<ApiResponse<T>>`, what should `response.json()` data pass through for untrusted external APIs?',
        codeLanguage: 'typescript',
        options: [
          'Unsafe `as T` only',
          'Runtime validation / type guard or schema check (since JSON.parse / response.json returns unknown/any at runtime)',
          'Double negation `!!data`',
          '`import type`'
        ],
        correctOptionIndex: 1,
        explanation: 'TypeScript types vanish at runtime, so network payloads should be validated at runtime before trusting `T`.',
        skillCategory: 'Strongly-Typed HTTP Client'
      }
    ]
  },

  // -------------------------------------------------------------
  // TYPESCRIPT FINAL CERTIFICATION EXAM (20 QUESTIONS SERVED BY SERVER)
  // -------------------------------------------------------------
  {
    id: 'typescript-final-exam',
    trackId: 'typescript',
    kind: 'final_exam',
    title: 'TypeScript Engineering: Final Certification Exam',
    subtitle: 'Comprehensive 20-question proctored evaluation of static typing, generics, and type-level architecture',
    passingScorePercent: 70,
    xpReward: 300,
    timeLimitSeconds: 1500,
    questions: []
  }
];

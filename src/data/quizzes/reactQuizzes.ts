import { CourseQuiz } from '../../types/quiz';

export const REACT_QUIZZES: CourseQuiz[] = [
  // MODULE 1: React Fundamentals & JSX
  {
    id: 'react-mod-1-quiz',
    trackId: 'react',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 1: React Fundamentals & JSX',
    title: 'Module 1 Assessment: React Fundamentals & JSX',
    subtitle: 'Check JSX rules, fragments, expressions, conditional rendering, and list keys',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'react-m1-q1',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'Why should you avoid using the array index (`key={i}`) as a React `key` when list items can be reordered, inserted, or deleted?',
        codeLanguage: 'typescript',
        options: [
          'Numbers are illegal as React keys',
          'Index keys reuse component state/DOM nodes with the wrong item when indices shift',
          'Index keys force full browser reloads',
          'Array.prototype.map rejects index arguments'
        ],
        correctOptionIndex: 1,
        explanation: 'React reconciles list items by `key`. If an item shifts from index 1 to 0, index-based keys misalign component state and inputs.',
        skillCategory: 'Keys in Lists'
      },
      {
        id: 'react-m1-q2',
        trackId: 'react',
        type: 'spot_the_bug',
        prompt: 'What subtle UI bug occurs with `{items.length && <List items={items} />}` when `items` is empty (`[]`)?',
        codeLanguage: 'typescript',
        options: [
          'Throws a SyntaxError',
          'Renders the literal number `0` into the UI instead of nothing',
          'Renders `<List />` anyway',
          'Crashes the browser tab'
        ],
        correctOptionIndex: 1,
        explanation: 'In JavaScript, `0 && <List />` evaluates to `0`, which React renders as text! Use `items.length > 0 && ...` or a ternary.',
        skillCategory: 'Conditional Rendering'
      },
      {
        id: 'react-m1-q3',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'What does JSX `<Card title="Pro" />` compile to under the hood?',
        codeLanguage: 'typescript',
        options: [
          'Raw browser HTML string concatenation',
          'React.createElement(Card, { title: "Pro" }) returning a lightweight plain JS element descriptor object',
          'document.write("<Card>")',
          'A WebAssembly binary'
        ],
        correctOptionIndex: 1,
        explanation: 'JSX transpiles to `React.createElement` / `_jsx` calls returning plain JS virtual DOM element objects.',
        skillCategory: 'JSX Under the Hood'
      },
      {
        id: 'react-m1-q4',
        trackId: 'react',
        type: 'fill_in_blank',
        prompt: 'Which JSX attribute sets CSS classes on a `<div>` without conflicting with the JS `class` keyword?',
        codeLanguage: 'typescript',
        options: ['class', 'className', 'cssClass', 'styleClass'],
        correctOptionIndex: 1,
        explanation: 'JSX follows DOM property camelCase naming, using `className` and `htmlFor`.',
        skillCategory: 'JSX Conventions'
      },
      {
        id: 'react-m1-q5',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'How do `<React.Fragment>` / `<>...</>` let a component return multiple sibling elements?',
        codeLanguage: 'typescript',
        options: [
          'By inserting an invisible `<div>` into the DOM',
          'By grouping children into a single JSX return value without adding any extra DOM wrapper node',
          'By converting siblings into strings',
          'By wrapping children in `<section>`'
        ],
        correctOptionIndex: 1,
        explanation: 'Fragments satisfy React’s single-root return requirement with zero extra DOM elements.',
        skillCategory: 'Fragments'
      }
    ]
  },

  // MODULE 2: Props & Component Composition
  {
    id: 'react-mod-2-quiz',
    trackId: 'react',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 2: Props & Component Composition',
    title: 'Module 2 Assessment: Props & Component Composition',
    subtitle: 'Check props immutability, `children`, callback lifting, slots, and composition patterns',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'react-m2-q1',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'Which rule governs `props` passed into a React component?',
        codeLanguage: 'typescript',
        options: [
          'Components may mutate props directly to communicate with parents',
          'Props are strictly read-only/immutable; a child notifies its parent via callback props instead',
          'Props are only available in class components',
          'Default prop values override caller-provided values'
        ],
        correctOptionIndex: 1,
        explanation: 'React enforces one-way data flow: props must never be mutated by the receiving component.',
        skillCategory: 'Immutable Props Rule'
      },
      {
        id: 'react-m2-q2',
        trackId: 'react',
        type: 'output_prediction',
        prompt: 'In `<Modal><h1>Saved</h1></Modal>`, which prop inside `Modal` receives `<h1>Saved</h1>`?',
        codeLanguage: 'typescript',
        options: ['props.inner', 'props.children', 'props.slots', 'props.body'],
        correctOptionIndex: 1,
        explanation: 'Nested JSX between opening and closing component tags is automatically passed as `props.children`.',
        skillCategory: 'children Prop'
      },
      {
        id: 'react-m2-q3',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'How does component composition (passing `<UserMenu />` as a `children` or named slot prop) help solve "prop drilling"?',
        codeLanguage: 'typescript',
        options: [
          'It copies all props into `window`',
          'Intermediate layout components simply render `children`/slots without needing to know or forward inner props',
          'It deletes unused props at compile time',
          'It forbids callbacks'
        ],
        correctOptionIndex: 1,
        explanation: 'Composition lets the parent render the child directly and pass it as `children`, bypassing intermediary wrapper components.',
        skillCategory: 'Slot & Composition Pattern'
      },
      {
        id: 'react-m2-q4',
        trackId: 'react',
        type: 'fill_in_blank',
        prompt: 'How do you give an optional prop `size` a fallback `"md"` when destructuring props?',
        codeLanguage: 'typescript',
        options: [
          'function Badge({ size: "md" }) {}',
          'function Badge({ size = "md" }) {}',
          'function Badge({ size ?? "md" }) {}',
          'function Badge(size || "md") {}'
        ],
        correctOptionIndex: 1,
        explanation: 'Standard ES destructuring defaults (`{ size = "md" }`) apply whenever `size` is omitted or `undefined`.',
        skillCategory: 'Default Props'
      },
      {
        id: 'react-m2-q5',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'When a child button needs to notify its parent of a user click, what do you pass down to the child?',
        codeLanguage: 'typescript',
        options: [
          'A direct reference to the parent variable',
          'A callback function prop (e.g. `onSave={handleSave}`)',
          'A global string event name',
          'JSX fragments'
        ],
        correctOptionIndex: 1,
        explanation: 'Lifting events passes handler callbacks down as props so the child invokes them with arguments on interaction.',
        skillCategory: 'Callback Props'
      }
    ]
  },

  // MODULE 3: State Management with useState
  {
    id: 'react-mod-3-quiz',
    trackId: 'react',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 3: State Management with useState',
    title: 'Module 3 Assessment: State Management with useState',
    subtitle: 'Check functional updaters, immutable object/array state, lifting state, controlled inputs, and batching',
    passingScorePercent: 70,
    xpReward: 60,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'react-m3-q1',
        trackId: 'react',
        type: 'output_prediction',
        prompt: 'Suppose `count === 0` and an `onClick` runs `setCount(count + 1); setCount(count + 1);` (direct value, NOT updater). What is `count` after render?',
        codeLanguage: 'typescript',
        options: ['0', '1', '2', '3'],
        correctOptionIndex: 1,
        explanation: 'Both calls close over the same `count` snapshot (`0`) and schedule `setCount(1)`. Passing `c => c + 1` twice would produce `2`.',
        skillCategory: 'Functional Updater & Batching'
      },
      {
        id: 'react-m3-q2',
        trackId: 'react',
        type: 'spot_the_bug',
        prompt: 'Why does React fail to re-render when doing `items.push("new"); setItems(items);`?',
        codeLanguage: 'typescript',
        options: [
          'push only works on numbers',
          'Mutating the existing array keeps the exact same reference (`Object.is(prev, next) === true`), so React bails out',
          'setItems requires two arguments',
          'useState ignores arrays'
        ],
        correctOptionIndex: 1,
        explanation: 'React uses `Object.is` identity checks on state updates; return a new array (`[...items, "new"]`) instead of mutating.',
        skillCategory: 'Immutable Array State'
      },
      {
        id: 'react-m3-q3',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'What is "derived state" and why should you usually compute it during render rather than storing a duplicate `useState`?',
        codeLanguage: 'typescript',
        options: [
          'State saved in cookies',
          'Values directly computable from existing state/props (like `totalPrice = items.reduce(...)`), avoiding sync bugs',
          'State only inside portals',
          'Variables mutated in loops'
        ],
        correctOptionIndex: 1,
        explanation: 'Computing derived values directly during render keeps a single source of truth without stale synchronization issues.',
        skillCategory: 'Derived State'
      },
      {
        id: 'react-m3-q4',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'What makes a `<input>` a **controlled component**?',
        codeLanguage: 'typescript',
        options: [
          'Adding `disabled={false}`',
          'Driving its `value` from React state and updating that state via `onChange`',
          'Reading it via `document.getElementById`',
          'Giving it a `placeholder`'
        ],
        correctOptionIndex: 1,
        explanation: 'Controlled inputs keep React state as the single source of truth via `value` + `onChange`.',
        skillCategory: 'Controlled Inputs'
      },
      {
        id: 'react-m3-q5',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'How can you cleanly reset ALL internal state of a child `<EditForm />` when switching to a different `userId`?',
        codeLanguage: 'typescript',
        options: [
          'Mutate state variables back to null manually on click',
          'Pass a changing `key={userId}` to `<EditForm key={userId} />` so React unmounts and mounts fresh state',
          'Call `React.reset()`',
          'Pass `reset={true}` automatically'
        ],
        correctOptionIndex: 1,
        explanation: 'Changing a component’s `key` causes React to treat it as a fresh instance and re-initialize all its state.',
        skillCategory: 'Resetting State with Keys'
      }
    ]
  },

  // MODULE 4: Side Effects with useEffect
  {
    id: 'react-mod-4-quiz',
    trackId: 'react',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 4: Side Effects with useEffect',
    title: 'Module 4 Assessment: Side Effects with useEffect',
    subtitle: 'Check dependency arrays, cleanup, AbortController, useLayoutEffect, and anti-patterns',
    passingScorePercent: 70,
    xpReward: 60,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'react-m4-q1',
        trackId: 'react',
        type: 'spot_the_bug',
        prompt: 'What happens if an effect reads/writes `count` via `setCount(count + 1)` with `[count]` in its dependency array and no stop guard?',
        codeLanguage: 'typescript',
        options: [
          'Runs once and stops',
          'Triggers an infinite re-render -> effect -> setState loop',
          'Throws a compile error',
          'Runs only on unmount'
        ],
        correctOptionIndex: 1,
        explanation: 'Updating a dependency inside its own effect triggers re-render, which updates the dependency again infinitely.',
        skillCategory: 'Infinite Effect Loops'
      },
      {
        id: 'react-m4-q2',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'When does a `useEffect` cleanup function (`return () => { ... }`) execute?',
        codeLanguage: 'typescript',
        options: [
          'Never',
          'Before the effect re-runs for new dependencies AND when the component unmounts',
          'Before the very first mount render',
          'Only when an exception is thrown'
        ],
        correctOptionIndex: 1,
        explanation: 'React runs the previous cleanup before re-running an updated effect and on component unmount.',
        skillCategory: 'Effect Cleanup'
      },
      {
        id: 'react-m4-q3',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'How do you prevent stale `fetch()` responses from overwriting newer searches when `query` changes rapidly?',
        codeLanguage: 'typescript',
        options: [
          'Remove the dependency array',
          'Create an `AbortController` (or `ignore` flag) in the effect and abort/ignore inside the cleanup function',
          'Put fetch inside JSX',
          'Disable async/await'
        ],
        correctOptionIndex: 1,
        explanation: 'Aborting the in-flight request or checking an `ignore` boolean in cleanup prevents race conditions.',
        skillCategory: 'AbortController & Race Conditions'
      },
      {
        id: 'react-m4-q4',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'When should you prefer `useLayoutEffect` over `useEffect`?',
        codeLanguage: 'typescript',
        options: [
          'For all API network requests',
          'When measuring DOM geometry (`getBoundingClientRect`) and mutating layout synchronously BEFORE the browser paints to prevent flicker',
          'For initializing derived state',
          'When working with localStorage'
        ],
        correctOptionIndex: 1,
        explanation: 'useLayoutEffect fires synchronously after DOM mutations before browser paint; useEffect runs asynchronously after paint.',
        skillCategory: 'useLayoutEffect'
      },
      {
        id: 'react-m4-q5',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'When is `useEffect` an anti-pattern?',
        codeLanguage: 'typescript',
        options: [
          'Subscribing to window resize events',
          'Transforming props/state into another render value or handling a direct button click event',
          'Syncing with external timers',
          'Cleaning up WebSocket connections'
        ],
        correctOptionIndex: 1,
        explanation: 'Derived values belong directly in render, and user-triggered logic belongs in event handlers—not useEffect.',
        skillCategory: 'Effect Anti-Patterns'
      }
    ]
  },

  // MODULE 5: Refs & Imperative DOM Operations
  {
    id: 'react-mod-5-quiz',
    trackId: 'react',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 5: Refs & Imperative DOM Operations',
    title: 'Module 5 Assessment: Refs & Imperative DOM Operations',
    subtitle: 'Check useRef persistence vs state, DOM focus/scroll, timers, click-outside, and forwardRef',
    passingScorePercent: 70,
    xpReward: 60,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'react-m5-q1',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'What happens when you mutate `myRef.current = 42` compared to calling a `useState` setter?',
        codeLanguage: 'typescript',
        options: [
          'Mutating `myRef.current` triggers an immediate re-render',
          'Mutating `myRef.current` persists across renders WITHOUT triggering a re-render',
          'Refs reset to null on every render',
          'Refs cannot hold numbers'
        ],
        correctOptionIndex: 1,
        explanation: 'Refs act as mutable escape-hatch boxes persisted across renders without causing UI re-renders.',
        skillCategory: 'Ref vs State'
      },
      {
        id: 'react-m5-q2',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'Where is the best place to safely read/focus `inputRef.current` on mount?',
        codeLanguage: 'typescript',
        options: [
          'Directly inside the top level of the component render body',
          'Inside `useEffect` (or an event handler), after React has attached the DOM node',
          'Inside `React.createElement`',
          'Before JSX is returned'
        ],
        correctOptionIndex: 1,
        explanation: '`ref.current` is null until React commits the DOM element, so imperatively calling `.focus()` belongs in effects or event callbacks.',
        skillCategory: 'DOM Refs'
      },
      {
        id: 'react-m5-q3',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'Which hook restricts what imperative methods a parent can call on a child’s forwarded ref (e.g. exposing only `.focus()` instead of the whole DOM node)?',
        codeLanguage: 'typescript',
        options: ['useMemo', 'useImperativeHandle', 'useLayoutEffect', 'useCallback'],
        correctOptionIndex: 1,
        explanation: 'useImperativeHandle lets a child customize the handle value exposed to a parent ref.',
        skillCategory: 'useImperativeHandle'
      },
      {
        id: 'react-m5-q4',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'Why is storing `setInterval` / `setTimeout` IDs in a `useRef` preferred over a regular local `let timerId` variable?',
        codeLanguage: 'typescript',
        options: [
          'Local `let` variables are recreated/wiped on every re-render, whereas `ref.current` survives across re-renders',
          'useRef clears timers automatically',
          'Local variables cause SyntaxError in JSX',
          'useRef pauses JavaScript'
        ],
        correctOptionIndex: 0,
        explanation: 'A local variable resets whenever the component re-renders, losing the active timer ID.',
        skillCategory: 'Timer IDs in Refs'
      },
      {
        id: 'react-m5-q5',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'In an uncontrolled input (`<input ref={inputRef} defaultValue="Ada" />`), how is the input’s typed text read on form submit?',
        codeLanguage: 'typescript',
        options: [
          'From `useState`',
          'Directly from `inputRef.current?.value` when submitting',
          'Via `props.children`',
          'From `useEffect` only'
        ],
        correctOptionIndex: 1,
        explanation: 'Uncontrolled inputs let the DOM own the input state and read `.current.value` imperatively on submit.',
        skillCategory: 'Uncontrolled Inputs'
      }
    ]
  },

  // MODULE 6: Global State & Context API
  {
    id: 'react-mod-6-quiz',
    trackId: 'react',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 6: Global State & Context API',
    title: 'Module 6 Assessment: Global State & Context API',
    subtitle: 'Check createContext, Providers, custom consumer hooks, context splitting, and value stability',
    passingScorePercent: 70,
    xpReward: 70,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'react-m6-q1',
        trackId: 'react',
        type: 'spot_the_bug',
        prompt: 'What happens if `<ThemeContext.Provider value={{ theme, setTheme }}>` passes an un-memoized inline object literal `{ theme, setTheme }` on a parent that frequently re-renders?',
        codeLanguage: 'typescript',
        options: [
          'Nothing changes',
          'Every parent render allocates a new object reference, causing ALL context consumers to re-render even if `theme` did not change',
          'Throws ReferenceError',
          'Freezes `setTheme`'
        ],
        correctOptionIndex: 1,
        explanation: 'Context compares `value` by reference (`Object.is`). Inline object literals create a new reference every render unless memoized or split.',
        skillCategory: 'Context Performance'
      },
      {
        id: 'react-m6-q2',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'Why is wrapping `useContext(AuthContext)` inside a custom `useAuth()` hook with a null check a best practice?',
        codeLanguage: 'typescript',
        options: [
          'It caches credentials in SQL',
          'It throws a clear developer error immediately if used outside `<AuthProvider>` and hides Context import boilerplate',
          'It disables TypeScript checks',
          'It persists state across tabs automatically'
        ],
        correctOptionIndex: 1,
        explanation: 'A custom `useAuth()` hook enforces Provider boundaries and provides strict non-null TypeScript narrowing.',
        skillCategory: 'Custom Context Hooks'
      },
      {
        id: 'react-m6-q3',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'Why split `StateContext` and `DispatchContext` into two separate contexts?',
        codeLanguage: 'typescript',
        options: [
          'Dispatch cannot be passed through JSX',
          'Components that only trigger actions (`dispatch`) do not re-render whenever state changes',
          'Context only accepts one primitive value',
          'React throws if state and functions share an object'
        ],
        correctOptionIndex: 1,
        explanation: 'Since `dispatch` reference stays constant, separating dispatch from state avoids unnecessary re-renders in action-only buttons.',
        skillCategory: 'Splitting Contexts'
      },
      {
        id: 'react-m6-q4',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'What value does `useContext(MyContext)` return if no `<MyContext.Provider>` wraps the component above it?',
        codeLanguage: 'typescript',
        options: [
          'Always throws a runtime crash',
          'The `defaultValue` originally passed to `createContext(defaultValue)`',
          'The parent component’s props',
          'An empty array'
        ],
        correctOptionIndex: 1,
        explanation: '`createContext(defaultValue)` supplies that default only when no matching Provider exists above in the tree.',
        skillCategory: 'createContext Defaults'
      },
      {
        id: 'react-m6-q5',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'Which problem does React Context primarily solve?',
        codeLanguage: 'typescript',
        options: [
          'Direct SQL querying from JSX',
          'Sharing cross-cutting data (theme, auth user, locale) across deeply nested components without prop drilling',
          'Compiling JSX faster',
          'Replacing CSS stylesheets'
        ],
        correctOptionIndex: 1,
        explanation: 'Context provides tree-scoped dependency injection without manually forwarding props through every layer.',
        skillCategory: 'Context Mental Model'
      }
    ]
  },

  // MODULE 7: Complex State with useReducer
  {
    id: 'react-mod-7-quiz',
    trackId: 'react',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 7: Complex State with useReducer',
    title: 'Module 7 Assessment: Complex State with useReducer',
    subtitle: 'Check pure reducer rules, action objects, lazy `init`, context+reducer, and useState tradeoffs',
    passingScorePercent: 70,
    xpReward: 70,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'react-m7-q1',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'Which two rules MUST every `reducer(state, action)` function obey?',
        codeLanguage: 'typescript',
        options: [
          'Perform fetch() calls and mutate `state` in place',
          'Be pure (return next state immutably with zero side effects or mutations)',
          'Use `setTimeout` before returning',
          'Always return `null`'
        ],
        correctOptionIndex: 1,
        explanation: 'Reducers must be pure functions of `(state, action) => newState` so React StrictMode double-invocations remain deterministic.',
        skillCategory: 'Pure Reducers'
      },
      {
        id: 'react-m7-q2',
        trackId: 'react',
        type: 'fill_in_blank',
        prompt: 'What is the signature of `useReducer` when you want lazy initial state setup (`init`)?',
        codeLanguage: 'typescript',
        options: [
          'useReducer(reducer, initialArg, initFn)',
          'useReducer(initFn, reducer, initialArg)',
          'useReducer(reducer, () => {})',
          'useReducer(initialState)'
        ],
        correctOptionIndex: 0,
        explanation: 'Passing the 3rd argument `initFn` runs `initFn(initialArg)` only once during mount.',
        skillCategory: 'Lazy Initialization'
      },
      {
        id: 'react-m7-q3',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'When implementing Undo/Redo with `useReducer`, how is state cleanly structured?',
        codeLanguage: 'typescript',
        options: [
          'Store only `present`',
          'Keep `{ past: S[], present: S, future: S[] }` inside reducer state and shift snapshots on UNDO/REDO actions',
          'Reload the browser page on undo',
          'Mutate DOM `innerHTML`'
        ],
        correctOptionIndex: 1,
        explanation: 'Tracking `past`, `present`, and `future` history stacks makes time-travel transitions predictable in a single reducer.',
        skillCategory: 'Undo / Redo State Machine'
      },
      {
        id: 'react-m7-q4',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'Why is `useReducer` often preferred over multiple `useState` calls for multi-step wizards or complex forms?',
        codeLanguage: 'typescript',
        options: [
          'useState cannot store strings',
          'Related transitions move together in one explicit state machine (`dispatch({ type: ... })`) preventing impossible states',
          'useReducer eliminates JSX',
          'useReducer automatically saves to a database'
        ],
        correctOptionIndex: 1,
        explanation: 'Consolidating interdependent fields under typed actions prevents partial updates and centralizes transition rules.',
        skillCategory: 'useState vs useReducer'
      },
      {
        id: 'react-m7-q5',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'What stability guarantee does the `dispatch` function returned by `useReducer` provide?',
        codeLanguage: 'typescript',
        options: [
          'A brand new `dispatch` function is created on every render',
          '`dispatch` identity stays stable across renders (safe to pass down without extra `useCallback`)',
          '`dispatch` returns a Promise resolving to new state',
          '`dispatch` only works inside useEffect'
        ],
        correctOptionIndex: 1,
        explanation: 'React guarantees `dispatch` (like `setState`) has a stable identity across renders.',
        skillCategory: 'Dispatch Stability'
      }
    ]
  },

  // MODULE 8: Performance & Optimization
  {
    id: 'react-mod-8-quiz',
    trackId: 'react',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 8: Performance & Optimization',
    title: 'Module 8 Assessment: Performance & Optimization',
    subtitle: 'Check React.memo, useMemo/useCallback, lazy/Suspense, useTransition, and useDeferredValue',
    passingScorePercent: 70,
    xpReward: 75,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'react-m8-q1',
        trackId: 'react',
        type: 'spot_the_bug',
        prompt: 'Why does wrapping `<ExpensiveChild onSave={() => save(id)} />` in `React.memo(ExpensiveChild)` still re-render whenever Parent re-renders?',
        codeLanguage: 'typescript',
        options: [
          'React.memo does not support JSX',
          'The inline arrow function `() => save(id)` creates a fresh function reference every render, breaking shallow prop equality',
          'React.memo ignores props',
          'Children must be strings'
        ],
        correctOptionIndex: 1,
        explanation: 'React.memo performs shallow `Object.is` comparison on props; stabilizing `onSave` via `useCallback` preserves equality.',
        skillCategory: 'React.memo & useCallback'
      },
      {
        id: 'react-m8-q2',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'How do `useTransition` (`startTransition`) and `useDeferredValue` keep typing responsive during heavy filtering?',
        codeLanguage: 'typescript',
        options: [
          'They spawn OS processes',
          'They mark expensive state/derived UI updates as low-priority interruptible transitions so urgent input keystrokes render immediately',
          'They delete unused list elements',
          'They disable React reconciliation'
        ],
        correctOptionIndex: 1,
        explanation: 'Concurrent transitions allow urgent input updates to pre-empt slow non-urgent list renders.',
        skillCategory: 'Concurrent Transitions'
      },
      {
        id: 'react-m8-q3',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'Which component must wrap a dynamically imported `React.lazy(() => import("./Chart"))` to show a loading fallback?',
        codeLanguage: 'typescript',
        options: ['<StrictMode>', '<Suspense fallback={...}>', '<Fragment>', '<Context.Provider>'],
        correctOptionIndex: 1,
        explanation: '`Suspense` catches the loading promise from `React.lazy` and displays its `fallback` UI until the chunk loads.',
        skillCategory: 'Code Splitting & Suspense'
      },
      {
        id: 'react-m8-q4',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'Why should you avoid wrapping EVERY trivial expression (`useMemo(() => a + b, [a, b])`) in `useMemo`?',
        codeLanguage: 'typescript',
        options: [
          'useMemo allocates closure/dependency array overhead on every render, which costs more than trivial math',
          'useMemo only accepts objects',
          'useMemo causes infinite loops',
          'React blocks more than 3 useMemos'
        ],
        correctOptionIndex: 0,
        explanation: 'Reserve `useMemo` for genuinely expensive calculations or stabilizing referential dependencies.',
        skillCategory: 'When Not to Use useMemo'
      },
      {
        id: 'react-m8-q5',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'What architectural optimization avoids memoization completely when only one fast-changing piece of UI updates frequently?',
        codeLanguage: 'typescript',
        options: [
          'Storing everything at the root App level',
          'Moving state down into a smaller leaf component OR lifting static JSX via `children` composition',
          'Converting components to inline HTML',
          'Removing keys from lists'
        ],
        correctOptionIndex: 1,
        explanation: 'Isolating volatile state into a dedicated child prevents unrelated sibling subtrees from re-rendering.',
        skillCategory: 'Composition Optimization'
      }
    ]
  },

  // MODULE 9: Custom Hooks Architecture
  {
    id: 'react-mod-9-quiz',
    trackId: 'react',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 9: Custom Hooks Architecture',
    title: 'Module 9 Assessment: Custom Hooks Architecture',
    subtitle: 'Check Rules of Hooks, useDebounce, useLocalStorage, hook composition, and testing',
    passingScorePercent: 70,
    xpReward: 75,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'react-m9-q1',
        trackId: 'react',
        type: 'spot_the_bug',
        prompt: 'Which snippet violates the **Rules of Hooks**?',
        codeLanguage: 'typescript',
        options: [
          'Calling `useFetch()` at the top level of a custom `useUserProfile()` hook',
          'Calling `useState()` inside an `if (isLoggedIn) { ... }` conditional branch',
          'Calling two `useEffect` hooks sequentially in one component',
          'Returning `[value, toggle]` from `useToggle`'
        ],
        correctOptionIndex: 1,
        explanation: 'Hooks rely on deterministic call order across renders; never call them inside conditionals, loops, or nested callbacks.',
        skillCategory: 'Rules of Hooks'
      },
      {
        id: 'react-m9-q2',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'If two components `<SearchA />` and `<SearchB />` both call the same custom hook `useDebounce(query, 300)`, do they share state?',
        codeLanguage: 'typescript',
        options: [
          'Yes — custom hooks act as singletons',
          'No — custom hooks share stateful LOGIC only; each component call gets completely independent hook state',
          'Only if delay is identical',
          'Only inside Context'
        ],
        correctOptionIndex: 1,
        explanation: 'Each invocation of a custom hook creates isolated `useState`/`useEffect` instances attached to that component.',
        skillCategory: 'Hook Isolation'
      },
      {
        id: 'react-m9-q3',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'How does `useDebounce(value, delayMs)` prevent firing an API request on every keystroke?',
        codeLanguage: 'typescript',
        options: [
          'It blocks keyboard events',
          'An effect schedules `setTimeout(..., delayMs)` to update `debouncedValue`, and its cleanup calls `clearTimeout` whenever `value` changes before the timer completes',
          'It calls `useMemo` without dependencies',
          'It freezes `value` permanently'
        ],
        correctOptionIndex: 1,
        explanation: 'Clearing the pending timeout in effect cleanup resets the timer until input pauses for `delayMs`.',
        skillCategory: 'useDebounce'
      },
      {
        id: 'react-m9-q4',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'Why should custom hooks ALWAYS start with the `use` prefix (e.g. `useWindowSize`)?',
        codeLanguage: 'typescript',
        options: [
          'JavaScript syntax forbids other names',
          'React’s linter & compiler recognize `use*` functions as hooks so they enforce the Rules of Hooks inside them',
          'It automatically optimizes bundle size',
          'It exposes the function globally'
        ],
        correctOptionIndex: 1,
        explanation: 'The `use` naming convention enables `eslint-plugin-react-hooks` and React Compiler static analysis.',
        skillCategory: 'Hook Naming Convention'
      },
      {
        id: 'react-m9-q5',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'In `useInterval(callback, delay)`, why store `callback` in a `useRef` updated inside an effect?',
        codeLanguage: 'typescript',
        options: [
          'To access the latest closure state/props on each tick WITHOUT tearing down and restarting `setInterval` on every render',
          'Because `setInterval` rejects arrow functions',
          'To speed up intervals to 0ms',
          'To skip cleanup'
        ],
        correctOptionIndex: 0,
        explanation: 'Reading `savedCallback.current()` avoids stale closures while keeping the interval timer uninterrupted.',
        skillCategory: 'useInterval'
      }
    ]
  },

  // MODULE 10: Modern React 19 & Fullstack Patterns
  {
    id: 'react-mod-10-quiz',
    trackId: 'react',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 10: Modern React 19 & Fullstack Patterns',
    title: 'Module 10 Assessment: React 19 & Advanced Patterns',
    subtitle: 'Check React 19 `use()`, Actions/`useActionState`/`useOptimistic`, ref-as-prop, Portals & Compound Components',
    passingScorePercent: 70,
    xpReward: 80,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'react-m10-q1',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'What is unique about React 19’s `use(resource)` API compared to classic `useContext` or `useEffect`?',
        codeLanguage: 'typescript',
        options: [
          'It replaces JSX',
          'It can read Promises (suspending with `<Suspense>`) and Context, and CAN even be called conditionally after early returns',
          'It mutates state synchronously in the database',
          'It runs only on clicks'
        ],
        correctOptionIndex: 1,
        explanation: 'Unlike standard hooks, `use()` accepts Promises or Context and is permitted inside conditional blocks/loops.',
        skillCategory: 'React 19 use() Hook'
      },
      {
        id: 'react-m10-q2',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'What UX capability does `useOptimistic` provide during async mutations like liking a post?',
        codeLanguage: 'typescript',
        options: [
          'Cancels all network requests',
          'Displays the predicted optimistic UI immediately while pending, and automatically reverts if/when the async action settles or fails',
          'Retries failed requests 10 times',
          'Stores form history in cookies'
        ],
        correctOptionIndex: 1,
        explanation: 'useOptimistic layers temporary optimistic UI over authoritative state while an async transition/Action runs.',
        skillCategory: 'useOptimistic'
      },
      {
        id: 'react-m10-q3',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'How did React 19 simplify passing `ref` to custom function components?',
        codeLanguage: 'typescript',
        options: [
          'Requires double forwardRef wrappers',
          'Function components accept `ref` directly as a standard prop, removing the need for `forwardRef` in most cases',
          'Refs are banned on function components',
          'Refs must be passed via Context'
        ],
        correctOptionIndex: 1,
        explanation: 'In React 19, `ref` is passed as a regular prop to function components.',
        skillCategory: 'Ref as Regular Prop'
      },
      {
        id: 'react-m10-q4',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'What does `createPortal(children, domNode)` achieve while preserving React Context and event bubbling?',
        codeLanguage: 'typescript',
        options: [
          'Isolates CSS globally with shadow DOM',
          'Mounts children into a different DOM container (like `document.body` for modals/tooltips) while keeping them inside the React tree',
          'Transfers state between browser tabs',
          'Pre-renders server components'
        ],
        correctOptionIndex: 1,
        explanation: 'Portals render outside parent CSS `overflow`/`z-index` clipping in the DOM while keeping React tree hierarchy intact.',
        skillCategory: 'Portals'
      },
      {
        id: 'react-m10-q5',
        trackId: 'react',
        type: 'conceptual',
        prompt: 'What are the key constraints of **React Server Components (RSC)**?',
        codeLanguage: 'typescript',
        options: [
          'They use `useState` and `window` heavily',
          'They run exclusively on the server (zero client bundle weight, direct DB access) and cannot use client-only hooks like `useState` or browser events',
          'They run inside Web Workers on the client',
          'They disable TypeScript'
        ],
        correctOptionIndex: 1,
        explanation: 'RSCs execute on the server and serialize UI output without shipping server-only code/hooks to the browser.',
        skillCategory: 'React Server Components'
      }
    ]
  },

  // -------------------------------------------------------------
  // REACT FINAL CERTIFICATION EXAM (20 QUESTIONS SERVED BY SERVER)
  // -------------------------------------------------------------
  {
    id: 'react-final-exam',
    trackId: 'react',
    kind: 'final_exam',
    title: 'React 19 Engineering: Final Certification Exam',
    subtitle: 'Comprehensive 20-question proctored evaluation of hooks, state, performance, and modern React architecture',
    passingScorePercent: 70,
    xpReward: 350,
    timeLimitSeconds: 1500,
    questions: []
  }
];

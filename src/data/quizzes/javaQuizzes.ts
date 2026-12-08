import { CourseQuiz } from '../../types/quiz';

export const JAVA_QUIZZES: CourseQuiz[] = [
  // MODULE 1: Java Syntax, Types & JVM Architecture
  {
    id: 'java-mod-1-quiz',
    trackId: 'java',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 1: Java Syntax, Types & JVM Architecture',
    title: 'Module 1 Assessment: Java Syntax, Types & JVM',
    subtitle: 'Check primitives, casting, String pool vs StringBuilder, arrays, and JVM stack vs heap',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'java-m1-q1',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'Why does concatenating Strings inside a 10,000-iteration loop hurt performance compared to `StringBuilder`?',
        codeLanguage: 'java',
        options: [
          'Strings cannot hold more than 256 characters',
          '`String` is immutable, so every `+` allocates a new String copy in O(k), whereas `StringBuilder` mutates an internal char/byte buffer in amortized O(1)',
          'StringBuilder bypasses the JVM completely',
          'Loops forbid String variables'
        ],
        correctOptionIndex: 1,
        explanation: 'Because Java Strings are immutable, repeated `+` creates quadratic intermediate allocations; `StringBuilder` builds linearly.',
        skillCategory: 'String Immutability & StringBuilder'
      },
      {
        id: 'java-m1-q2',
        trackId: 'java',
        type: 'spot_the_bug',
        prompt: 'Why does `int x = 9.7;` fail to compile without an explicit cast `(int) 9.7`?',
        codeLanguage: 'java',
        options: [
          'int cannot store single digits',
          'double -> int is a narrowing conversion that can lose precision/range, so Java requires an explicit cast',
          '9.7 is treated as boolean',
          'Java has no primitive integers'
        ],
        correctOptionIndex: 1,
        explanation: 'Widening (`int` -> `long`/`double`) is implicit; narrowing (`double` -> `int`) requires explicit `(int)` casting.',
        skillCategory: 'Type Casting'
      },
      {
        id: 'java-m1-q3',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'In the JVM memory model, where do **object instances (`new User()`)** live vs **local primitive variables and method call frames**?',
        codeLanguage: 'java',
        options: [
          'Objects on the Stack; primitives in SQL',
          'Object instances live on the shared Heap (garbage-collected); local variables and call frames live per-thread on the Stack',
          'Everything lives permanently in Metaspace',
          'Arrays live outside JVM RAM'
        ],
        correctOptionIndex: 1,
        explanation: 'Each thread maintains its own Stack for frames/local primitives/references, while all `new` objects reside on the Heap.',
        skillCategory: 'Stack vs Heap'
      },
      {
        id: 'java-m1-q4',
        trackId: 'java',
        type: 'output_prediction',
        prompt: 'What is `a == b` vs `a == c` here?',
        codeSnippet: 'String a = "java";\nString b = "java";\nString c = new String("java");',
        codeLanguage: 'java',
        options: [
          'a == b is false; a == c is true',
          'a == b is true (same String Constant Pool literal); a == c is false (distinct Heap object)',
          'Both are false',
          'Both are true'
        ],
        correctOptionIndex: 1,
        explanation: 'String literals are interned in the String Constant Pool, whereas `new String(...)` forces a separate Heap allocation.',
        skillCategory: 'String Constant Pool'
      },
      {
        id: 'java-m1-q5',
        trackId: 'java',
        type: 'output_prediction',
        prompt: 'In Java, what is the default value of elements in `int[] nums = new int[4];`?',
        codeLanguage: 'java',
        options: ['null', 'undefined', '0', '-1'],
        correctOptionIndex: 2,
        explanation: 'Primitive `int` arrays zero-initialize all elements to `0` (`false` for boolean, `null` for object references).',
        skillCategory: 'Java Arrays'
      }
    ]
  },

  // MODULE 2: Object-Oriented Design & Encapsulation
  {
    id: 'java-mod-2-quiz',
    trackId: 'java',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 2: Object-Oriented Design & Encapsulation',
    title: 'Module 2 Assessment: OOP & Encapsulation',
    subtitle: 'Check constructors, access modifiers, static/final, overloading, equals & hashCode contract',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'java-m2-q1',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'What happens if you override `equals()` on a `User` class WITHOUT also overriding `hashCode()`?',
        codeLanguage: 'java',
        options: [
          'Compiler rejects equals()',
          'Two logically equal `User` objects can return different hashCodes, breaking `HashMap` / `HashSet` lookups',
          'equals() runs twice as slow',
          'final fields become mutable'
        ],
        correctOptionIndex: 1,
        explanation: 'The `equals`/`hashCode` contract mandates that `a.equals(b) == true` implies `a.hashCode() == b.hashCode()`.',
        skillCategory: 'equals & hashCode Contract'
      },
      {
        id: 'java-m2-q2',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'In Java access modifiers, what visibility applies if you write **no modifier** at all (default / package-private)?',
        codeLanguage: 'java',
        options: [
          'Public to every module',
          'Accessible only to classes within the same package',
          'Strictly private to the same file only',
          'Accessible to all subclasses anywhere'
        ],
        correctOptionIndex: 1,
        explanation: 'Omitting `public`/`protected`/`private` grants package-private access inside the same package.',
        skillCategory: 'Access Modifiers'
      },
      {
        id: 'java-m2-q3',
        trackId: 'java',
        type: 'spot_the_bug',
        prompt: 'Why can a `static` utility method NOT directly reference an instance field `this.balance`?',
        codeLanguage: 'java',
        options: [
          'static methods cannot take parameters',
          'static methods belong to the class itself and run without any `this` object instance',
          'balance must be boolean',
          'JVM forbids calling static methods from main()'
        ],
        correctOptionIndex: 1,
        explanation: 'Class-level (`static`) context has no `this` reference unless explicitly passed an instance.',
        skillCategory: 'Static Methods'
      },
      {
        id: 'java-m2-q4',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'Given `final List<String> tags = new ArrayList<>();`, which action does `final` forbid?',
        codeLanguage: 'java',
        options: [
          'Calling `tags.add("java")`',
          'Reassigning `tags = new ArrayList<>()` to point to a different list reference',
          'Calling `tags.size()`',
          'Passing `tags` to another method'
        ],
        correctOptionIndex: 1,
        explanation: '`final` on a reference variable locks the variable binding, not mutability of the underlying object’s contents.',
        skillCategory: 'final Variables'
      },
      {
        id: 'java-m2-q5',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'What is constructor chaining with `this(...)` in Java?',
        codeLanguage: 'java',
        options: [
          'Calling a parent constructor',
          'Invoking another overloaded constructor in the same class as the VERY FIRST statement inside a constructor',
          'Returning `this` from a void method',
          'Cloning objects'
        ],
        correctOptionIndex: 1,
        explanation: '`this(args...)` delegates initialization to another constructor of the same class and must be line 1 of the constructor.',
        skillCategory: 'Constructor Chaining'
      }
    ]
  },

  // MODULE 3: Inheritance, Polymorphism & Abstract Classes
  {
    id: 'java-mod-3-quiz',
    trackId: 'java',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 3: Inheritance, Polymorphism & Abstract Classes',
    title: 'Module 3 Assessment: Inheritance & Polymorphism',
    subtitle: 'Check extends/super, @Override, runtime polymorphism, instanceof pattern matching, and abstract classes',
    passingScorePercent: 70,
    xpReward: 60,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'java-m3-q1',
        trackId: 'java',
        type: 'output_prediction',
        prompt: 'If `Account` defines `String kind() { return "Base"; }` and `SavingsAccount extends Account` overrides `kind()` to return `"Savings"`, what does `Account acc = new SavingsAccount(); System.out.println(acc.kind());` print?',
        codeLanguage: 'java',
        options: ['Base', 'Savings', 'Compile Error', 'null'],
        correctOptionIndex: 1,
        explanation: 'Dynamic method dispatch (vtable) resolves overridden instance methods based on the runtime object type (`SavingsAccount`).',
        skillCategory: 'Runtime Polymorphism'
      },
      {
        id: 'java-m3-q2',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'Why should you ALWAYS annotate overridden subclass methods with `@Override`?',
        codeLanguage: 'java',
        options: [
          'It makes methods run 2x faster',
          'The compiler verifies that the signature actually matches a parent method instead of silently overloading with a typo',
          'It deletes parent constructors',
          'It prevents subclasses from extending'
        ],
        correctOptionIndex: 1,
        explanation: '`@Override` catches signature mismatches or misspelled parent method names at compile time.',
        skillCategory: '@Override Annotation'
      },
      {
        id: 'java-m3-q3',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'What effect does marking a class `public final class CryptoUtil` have?',
        codeLanguage: 'java',
        options: [
          'Cannot be instantiated with `new`',
          'No other class is allowed to subclass (`extend`) `CryptoUtil`',
          'All methods become static automatically',
          'Instances are immutable automatically'
        ],
        correctOptionIndex: 1,
        explanation: 'A `final` class prevents inheritance (just like `java.lang.String`).',
        skillCategory: 'final Classes'
      },
      {
        id: 'java-m3-q4',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'What advantage does Java 16+ pattern matching `if (obj instanceof String s)` offer over older `instanceof` checks?',
        codeLanguage: 'java',
        options: [
          'Removes Strings from Heap',
          'Safely checks type AND binds the cast variable `s` in scope without a separate explicit `(String) obj` cast',
          'Converts nulls to empty strings',
          'Allows multiple class inheritance'
        ],
        correctOptionIndex: 1,
        explanation: 'Pattern matching `instanceof` eliminates boilerplate casting and `ClassCastException` risks.',
        skillCategory: 'instanceof Pattern Matching'
      },
      {
        id: 'java-m3-q5',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'Can an `abstract class` contain concrete non-abstract methods and fields alongside `abstract` methods?',
        codeLanguage: 'java',
        options: [
          'No — every member must be abstract',
          'Yes — abstract classes can share state, constructors, and implemented template methods while leaving abstract hooks to subclasses',
          'Only static methods are allowed',
          'Abstract classes cannot have constructors'
        ],
        correctOptionIndex: 1,
        explanation: 'Abstract classes combine shared fields/implementation (e.g. Template Method pattern) with abstract contracts.',
        skillCategory: 'Abstract Classes'
      }
    ]
  },

  // MODULE 4: Interfaces, Records & Sealed Classes
  {
    id: 'java-mod-4-quiz',
    trackId: 'java',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 4: Interfaces, Records & Sealed Classes',
    title: 'Module 4 Assessment: Interfaces, Records & Sealed Classes',
    subtitle: 'Check default/private interface methods, @FunctionalInterface, Records, and Java 17+ sealed types',
    passingScorePercent: 70,
    xpReward: 60,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'java-m4-q1',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'What does `public record Point(int x, int y) {}` (Java 16+) generate automatically?',
        codeLanguage: 'java',
        options: [
          'Mutable setter methods for x and y',
          'Immutable `final` fields, canonical constructor, `x()`/`y()` accessors, `equals()`, `hashCode()`, and `toString()`',
          'Only an empty class',
          'A superclass allowing arbitrary `extends`'
        ],
        correctOptionIndex: 1,
        explanation: 'Java Records provide concise immutable data carriers with automatic constructor, accessors, and value semantics.',
        skillCategory: 'Java Records'
      },
      {
        id: 'java-m4-q2',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'What requirement defines a `@FunctionalInterface` in Java?',
        codeLanguage: 'java',
        options: [
          'Contains zero methods',
          'Declares exactly ONE abstract method (any number of `default` or `static` methods may coexist)',
          'Must be a `record`',
          'Only accepts String parameters'
        ],
        correctOptionIndex: 1,
        explanation: 'Single-Abstract-Method (SAM) interfaces serve as targets for lambda expressions and method references.',
        skillCategory: '@FunctionalInterface'
      },
      {
        id: 'java-m4-q3',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'When declaring `public sealed interface Shape permits Circle, Rect {}`, what modifier MUST `Circle` and `Rect` each carry?',
        codeLanguage: 'java',
        options: [
          'Only `public`',
          'One of `final`, `sealed`, or `non-sealed`',
          '`abstract` only',
          '`static`'
        ],
        correctOptionIndex: 1,
        explanation: 'Every direct permitted subtype of a `sealed` type must declare whether it terminates (`final`), restricts (`sealed`), or re-opens (`non-sealed`) inheritance.',
        skillCategory: 'Sealed Hierarchies'
      },
      {
        id: 'java-m4-q4',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'Why were `default` methods introduced on Java interfaces in Java 8?',
        codeLanguage: 'java',
        options: [
          'To store mutable instance fields on interfaces',
          'To allow adding new methods with a fallback implementation to existing interfaces without breaking all existing implementing classes',
          'To replace constructors',
          'To forbid multiple interface implementation'
        ],
        correctOptionIndex: 1,
        explanation: 'Default methods enabled evolving collection interfaces (like `List.sort` / `Collection.stream`) backwards-compatibly.',
        skillCategory: 'Default Interface Methods'
      },
      {
        id: 'java-m4-q5',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'Does an inner **non-static** member class hold an implicit reference to its enclosing outer class instance?',
        codeLanguage: 'java',
        options: [
          'No',
          'Yes (which can keep the outer instance alive in memory if misused; prefer `static class` when outer access isn’t needed)',
          'Only for records',
          'Only inside interfaces'
        ],
        correctOptionIndex: 1,
        explanation: 'Non-static inner classes capture an implicit outer `this`, whereas `static` nested classes do not.',
        skillCategory: 'Static vs Inner Classes'
      }
    ]
  },

  // MODULE 5: Exception Handling & try-with-resources
  {
    id: 'java-mod-5-quiz',
    trackId: 'java',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 5: Exception Handling & try-with-resources',
    title: 'Module 5 Assessment: Exceptions & Optional<T>',
    subtitle: 'Check checked vs unchecked exceptions, try-with-resources (AutoCloseable), and Optional<T>',
    passingScorePercent: 70,
    xpReward: 60,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'java-m5-q1',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'Which interface must a resource class implement to work inside `try (var res = new MyResource()) { ... }` (`try-with-resources`)?',
        codeLanguage: 'java',
        options: ['Serializable', 'Comparable', 'AutoCloseable (or Closeable)', 'Cloneable'],
        correctOptionIndex: 2,
        explanation: '`try-with-resources` guarantees `.close()` is invoked automatically when exiting the try block for any `AutoCloseable`.',
        skillCategory: 'try-with-resources'
      },
      {
        id: 'java-m5-q2',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'How do **checked exceptions** (e.g. `IOException`) differ from **unchecked exceptions** (subclasses of `RuntimeException`, like `IllegalArgumentException`)?',
        codeLanguage: 'java',
        options: [
          'Checked exceptions ignore try-catch blocks',
          'Checked exceptions MUST be caught or declared with `throws` at compile time; unchecked exceptions do not require `throws` declarations',
          'Unchecked exceptions cannot be caught',
          'Checked exceptions are Errors like OutOfMemoryError'
        ],
        correctOptionIndex: 1,
        explanation: 'The compiler enforces explicit handling or `throws` propagation for checked exceptions.',
        skillCategory: 'Checked vs Unchecked'
      },
      {
        id: 'java-m5-q3',
        trackId: 'java',
        type: 'spot_the_bug',
        prompt: 'What happens if you order `catch (Exception e)` BEFORE `catch (FileNotFoundException e)`?',
        codeLanguage: 'java',
        options: [
          'Java picks the more specific subclass anyway',
          'Compile error: `FileNotFoundException` has already been caught because specific exceptions must precede general superclasses',
          'Both catch blocks execute',
          'FileNotFoundException is skipped silently'
        ],
        correctOptionIndex: 1,
        explanation: 'Catch clauses are checked top-down; a broader superclass catch ahead of a subclass makes the subclass unreachable.',
        skillCategory: 'Multiple Catch Ordering'
      },
      {
        id: 'java-m5-q4',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'When working with `Optional<String> opt`, why should you prefer `opt.map(String::trim).orElse("guest")` instead of `opt.get()`?',
        codeLanguage: 'java',
        options: [
          '`opt.get()` throws `NoSuchElementException` when empty without checking `isPresent()`; `map`/`orElse` composes safely',
          '`orElse` converts Optional to arrays',
          '`opt.get()` ignores null values inside Optional',
          '`map` only works on integers'
        ],
        correctOptionIndex: 0,
        explanation: 'Chaining `map`/`flatMap`/`orElse`/`orElseThrow` avoids unguarded `.get()` crashes.',
        skillCategory: 'Optional<T>'
      },
      {
        id: 'java-m5-q5',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'If BOTH the `try` body AND the implicit `close()` in `try-with-resources` throw exceptions, what happens to the `close()` exception?',
        codeLanguage: 'java',
        options: [
          'The primary try exception is lost',
          'The primary try exception is thrown and the `close()` exception is attached as a **suppressed exception** (`getSuppressed()`)',
          'Both disappear',
          'JVM exits immediately'
        ],
        correctOptionIndex: 1,
        explanation: '`try-with-resources` preserves the primary failure while attaching cleanup exceptions via `addSuppressed()`.',
        skillCategory: 'Suppressed Exceptions'
      }
    ]
  },

  // MODULE 6: Collections Framework (Lists, Sets, Maps)
  {
    id: 'java-mod-6-quiz',
    trackId: 'java',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 6: Collections Framework (Lists, Sets, Maps)',
    title: 'Module 6 Assessment: Java Collections Framework',
    subtitle: 'Check ArrayList vs LinkedList, HashSet/TreeSet, HashMap/LinkedHashMap/TreeMap, and sorting',
    passingScorePercent: 70,
    xpReward: 70,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'java-m6-q1',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'Which `Map` implementation preserves **insertion order** (or access order for building an LRU cache)?',
        codeLanguage: 'java',
        options: ['HashMap', 'LinkedHashMap', 'TreeMap', 'ConcurrentMap only'],
        correctOptionIndex: 1,
        explanation: '`LinkedHashMap` chains entries in a doubly linked list preserving insertion or LRU access order.',
        skillCategory: 'LinkedHashMap'
      },
      {
        id: 'java-m6-q2',
        trackId: 'java',
        type: 'output_prediction',
        prompt: 'In Java 8+, what happens inside a `HashMap` bucket if hash collisions grow past the treeification threshold (`8`, when table capacity >= 64)?',
        codeLanguage: 'java',
        options: [
          'HashMap throws OutOfMemoryError',
          'The bucket converts from a linked list (`O(n)`) into a balanced Red-Black Tree (`O(log n)`)',
          'Duplicate keys overwrite different keys',
          'Keys are sorted alphabetically globally'
        ],
        correctOptionIndex: 1,
        explanation: 'Java 8 treeifies overloaded buckets into Red-Black Trees to guarantee O(log n) worst-case lookup per bucket.',
        skillCategory: 'HashMap Treeification'
      },
      {
        id: 'java-m6-q3',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'What happens if you call `.add()` on a collection created via `List.of("a", "b")` or `Map.of("k", 1)`?',
        codeLanguage: 'java',
        options: [
          'Appends cleanly',
          'Throws `UnsupportedOperationException` because Java 9+ factory collections are unmodifiable (and disallow null elements)',
          'Ignores silently',
          'Returns false'
        ],
        correctOptionIndex: 1,
        explanation: '`List.of`, `Set.of`, and `Map.of` produce unmodifiable immutable-snapshot collections rejecting mutations and nulls.',
        skillCategory: 'Immutable Collections'
      },
      {
        id: 'java-m6-q4',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'How do `Comparable<T>` and `Comparator<T>` differ for sorting custom objects?',
        codeLanguage: 'java',
        options: [
          'Comparable is external; Comparator must be implemented by the entity',
          '`Comparable<T>` defines natural ordering inside the class (`compareTo`), while `Comparator<T>` defines external/multiple custom orderings (`compare`)',
          'Neither works with TreeSet',
          'Comparator only sorts Strings'
        ],
        correctOptionIndex: 1,
        explanation: 'Classes implement `Comparable` for natural order, whereas `Comparator` lets callers pass flexible orderings externally.',
        skillCategory: 'Comparable vs Comparator'
      },
      {
        id: 'java-m6-q5',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'Which `Set` implementation maintains elements in sorted order with O(log N) operations?',
        codeLanguage: 'java',
        options: ['HashSet', 'LinkedHashSet', 'TreeSet', 'EnumSet only'],
        correctOptionIndex: 2,
        explanation: '`TreeSet` is backed by a `TreeMap` (Red-Black Tree), keeping elements sorted in O(log N).',
        skillCategory: 'TreeSet'
      }
    ]
  },

  // MODULE 7: Generics & Type Bounds
  {
    id: 'java-mod-7-quiz',
    trackId: 'java',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 7: Generics & Type Bounds',
    title: 'Module 7 Assessment: Generics & Type Bounds',
    subtitle: 'Check generic bounds, `? extends T` vs `? super T` (PECS), and JVM type erasure',
    passingScorePercent: 70,
    xpReward: 70,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'java-m7-q1',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'What does the **PECS** rule ("Producer Extends, Consumer Super") prescribe for reading vs writing wildcard collections?',
        codeLanguage: 'java',
        options: [
          'Use `? extends T` when you only **read/produce** `T` items from the collection; use `? super T` when you **write/consume** `T` items into it',
          'Use `? super T` to read and `? extends T` to write',
          'Never use wildcards in method signatures',
          'Generics accept primitive `int` directly'
        ],
        correctOptionIndex: 0,
        explanation: '`List<? extends Number>` lets you safely read `Number`s; `List<? super Integer>` lets you safely `.add(Integer)` items.',
        skillCategory: 'PECS Principle'
      },
      {
        id: 'java-m7-q2',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'Why is `if (obj instanceof List<String>)` or `new T()` illegal in Java generics?',
        codeLanguage: 'java',
        options: [
          'Lists do not inherit from Object',
          '**Type Erasure** replaces generic parameters with their upper bound (`Object` or `Bound`) in compiled bytecode, so runtime `T` class metadata is erased',
          'Java forbids generics on interfaces',
          '`new` only works on Strings'
        ],
        correctOptionIndex: 1,
        explanation: 'At runtime in JVM bytecode, `List<String>` and `List<Integer>` share the raw `List` class due to type erasure.',
        skillCategory: 'Type Erasure'
      },
      {
        id: 'java-m7-q3',
        trackId: 'java',
        type: 'spot_the_bug',
        prompt: 'Which generic instantiation is a compile error in Java?',
        codeLanguage: 'java',
        options: [
          'List<Integer> nums = new ArrayList<>();',
          'List<int> nums = new ArrayList<>();',
          'Map<String, Double> m = new HashMap<>();',
          'Optional<String> o = Optional.empty();'
        ],
        correctOptionIndex: 1,
        explanation: 'Java generics work only with reference types (`Integer`, not primitive `int`).',
        skillCategory: 'No Primitive Generics'
      },
      {
        id: 'java-m7-q4',
        trackId: 'java',
        type: 'fill_in_blank',
        prompt: 'In multiple type bounds `<T extends ClassA & InterfaceB>`, what rule applies to class vs interface ordering?',
        codeLanguage: 'java',
        options: [
          'Interfaces must appear first',
          'At most one concrete/abstract class bound may appear, and it MUST be listed FIRST before interfaces',
          'Multiple classes are allowed',
          'Use commas instead of `&`'
        ],
        correctOptionIndex: 1,
        explanation: 'Multiple bounds use `&` (`<T extends BaseClass & Iface1 & Iface2>`) with any class bound placed first.',
        skillCategory: 'Multiple Type Bounds'
      },
      {
        id: 'java-m7-q5',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'How do generic frameworks (like Jackson or a Repository factory) instantiate or deserialize a `T` despite type erasure?',
        codeLanguage: 'java',
        options: [
          'Call `new T()` directly',
          'Pass a `Class<T>` type token (e.g. `User.class`) or a `Supplier<T>` factory argument',
          'Disable JVM bytecode compilation',
          'Use `<?> ` casts'
        ],
        correctOptionIndex: 1,
        explanation: 'Passing `Class<T>` preserves runtime type metadata explicitly where erased `T` cannot.',
        skillCategory: 'Type Tokens'
      }
    ]
  },

  // MODULE 8: Functional Java: Lambdas & Streams API
  {
    id: 'java-mod-8-quiz',
    trackId: 'java',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 8: Functional Java: Lambdas & Streams API',
    title: 'Module 8 Assessment: Lambdas & Streams API',
    subtitle: 'Check standard functional interfaces, method references, map/flatMap, groupingBy, and laziness',
    passingScorePercent: 70,
    xpReward: 75,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'java-m8-q1',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'What happens if you write `list.stream().filter(x -> x > 5).map(x -> x * 2);` WITHOUT a terminal operation (`toList()`, `forEach()`, `count()`)?',
        codeLanguage: 'java',
        options: [
          'Executes immediately on the list',
          'Nothing executes — intermediate operations (`filter`, `map`, `flatMap`) are lazy until a terminal operation triggers the pipeline',
          'Throws IllegalStateException',
          'Mutates `list` in place'
        ],
        correctOptionIndex: 1,
        explanation: 'Streams are lazy pipelines evaluated only when a terminal operation consumes elements.',
        skillCategory: 'Stream Laziness'
      },
      {
        id: 'java-m8-q2',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'Which `java.util.function` interface takes one argument `T` and returns a `boolean` (`Stream.filter`)?',
        codeLanguage: 'java',
        options: ['Function<T, R>', 'Consumer<T>', 'Predicate<T>', 'Supplier<T>'],
        correctOptionIndex: 2,
        explanation: '`Predicate<T>` tests a condition (`boolean test(T t)`), `Function<T, R>` transforms, `Consumer<T>` returns void, and `Supplier<T>` takes 0 args.',
        skillCategory: 'Functional Interfaces'
      },
      {
        id: 'java-m8-q3',
        trackId: 'java',
        type: 'output_prediction',
        prompt: 'When each `Order` contains a `List<Item>`, which Stream operation flattens `Stream<Order>` into a single `Stream<Item>`?',
        codeLanguage: 'java',
        options: [
          'orders.stream().map(Order::getItems)',
          'orders.stream().flatMap(o -> o.getItems().stream())',
          'orders.stream().filter(Order::getItems)',
          'orders.stream().collect(Collectors.toList())'
        ],
        correctOptionIndex: 1,
        explanation: '`flatMap` transforms each element into a stream of zero or more items and merges them into one flat stream.',
        skillCategory: 'flatMap'
      },
      {
        id: 'java-m8-q4',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'What does `Collectors.groupingBy(Employee::getDept)` return when terminating a `Stream<Employee>`?',
        codeLanguage: 'java',
        options: [
          'List<Employee>',
          'Map<String, List<Employee>> keyed by department',
          'Set<String>',
          'Optional<Employee>'
        ],
        correctOptionIndex: 1,
        explanation: '`Collectors.groupingBy` buckets elements into a `Map` keyed by the classifier function.',
        skillCategory: 'Collectors.groupingBy'
      },
      {
        id: 'java-m8-q5',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'Which caution applies to using `.parallelStream()` blindly?',
        codeLanguage: 'java',
        options: [
          'parallelStream cannot run on Collections',
          'Small workloads suffer ForkJoinPool overhead, and blocking I/O or non-thread-safe shared mutations inside lambdas cause bugs/starvation',
          'parallelStream refuses lambdas',
          'It disables generics'
        ],
        correctOptionIndex: 1,
        explanation: 'Parallel streams share the common ForkJoinPool and require stateless, associative, non-blocking CPU work.',
        skillCategory: 'Parallel Streams'
      }
    ]
  },

  // MODULE 9: Multithreading, Concurrency & Virtual Threads
  {
    id: 'java-mod-9-quiz',
    trackId: 'java',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 9: Multithreading, Concurrency & Virtual Threads',
    title: 'Module 9 Assessment: Concurrency & Virtual Threads',
    subtitle: 'Check synchronized vs volatile vs AtomicInteger, ExecutorService, CompletableFuture & Java 21 Virtual Threads',
    passingScorePercent: 70,
    xpReward: 75,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'java-m9-q1',
        trackId: 'java',
        type: 'spot_the_bug',
        prompt: 'Why is `volatile int count = 0; count++;` NOT thread-safe across two concurrent threads?',
        codeLanguage: 'java',
        options: [
          'volatile is invalid on int',
          '`volatile` guarantees visibility across CPU caches, NOT atomicity — `count++` is a compound read-modify-write race (use `AtomicInteger` or `synchronized`)',
          'volatile pauses all threads forever',
          'count++ cannot throw'
        ],
        correctOptionIndex: 1,
        explanation: 'Compound operations like `count++` require atomic CAS (`AtomicInteger`) or mutual exclusion (`synchronized`/`ReentrantLock`).',
        skillCategory: 'volatile vs AtomicInteger'
      },
      {
        id: 'java-m9-q2',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'What breakthrough do Java 21 **Virtual Threads** (`Executors.newVirtualThreadPerTaskExecutor()`) provide for blocking I/O workloads?',
        codeLanguage: 'java',
        options: [
          'They turn blocking HTTP calls into CPU busy-wait loops',
          'JVM-managed lightweight threads unmount from OS carrier threads when parked on I/O, scaling to hundreds of thousands of concurrent blocking tasks cleanly',
          'They skip garbage collection',
          'They force single-threaded execution'
        ],
        correctOptionIndex: 1,
        explanation: 'Project Loom virtual threads decouple Java `Thread` instances from expensive 1:1 OS kernel threads during blocking I/O.',
        skillCategory: 'Project Loom Virtual Threads'
      },
      {
        id: 'java-m9-q3',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'What causes a **deadlock** between Thread A and Thread B using two locks (`lock1`, `lock2`)?',
        codeLanguage: 'java',
        options: [
          'Thread A finishes before Thread B starts',
          'Thread A holds `lock1` waiting for `lock2` while Thread B simultaneously holds `lock2` waiting for `lock1` (preventable by consistent global lock ordering)',
          'Using AtomicInteger',
          'Calling t.join() once'
        ],
        correctOptionIndex: 1,
        explanation: 'Circular wait between locks freezes both threads permanently; acquiring locks in consistent global order prevents it.',
        skillCategory: 'Deadlock Prevention'
      },
      {
        id: 'java-m9-q4',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'How does `CompletableFuture<T>` improve over plain `Future<T>.get()`?',
        codeLanguage: 'java',
        options: [
          'Future.get() cannot return objects',
          'CompletableFuture lets you compose non-blocking callbacks (`thenApply`, `thenCompose`, `exceptionally`, `allOf`) without blocking caller threads early',
          'CompletableFuture deletes thread pools',
          'Future cannot run in ExecutorService'
        ],
        correctOptionIndex: 1,
        explanation: 'CompletableFuture enables declarative async pipelines and error recovery instead of blocking immediately on `.get()`.',
        skillCategory: 'CompletableFuture'
      },
      {
        id: 'java-m9-q5',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'What bug happens if you reuse a `ThreadLocal` inside a pooled `ExecutorService` thread without calling `threadLocal.remove()`?',
        codeLanguage: 'java',
        options: [
          'Compiler fails',
          'Stale request data or memory leaks persist across unrelated future tasks assigned to that recycled worker thread',
          'JVM deletes the ThreadPool',
          'volatile turns off'
        ],
        correctOptionIndex: 1,
        explanation: 'Always clear `ThreadLocal` values in a `finally` block (or prefer Java 21 `ScopedValue`) when using pooled threads.',
        skillCategory: 'ThreadLocal & Scoped Values'
      }
    ]
  },

  // MODULE 10: Enterprise Architecture & Spring Core Principles
  {
    id: 'java-mod-10-quiz',
    trackId: 'java',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 10: Enterprise Architecture & Spring Core Principles',
    title: 'Module 10 Assessment: Enterprise & Spring Architecture',
    subtitle: 'Check IoC/DI, Bean scopes, AOP, @Transactional, HikariCP, JUnit/Mockito, and GraalVM',
    passingScorePercent: 70,
    xpReward: 80,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'java-m10-q1',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'Why is **Constructor Injection** preferred over field `@Autowired` injection in Spring services?',
        codeLanguage: 'java',
        options: [
          'Constructor injection disables Singleton beans',
          'Dependencies can be `private final` (immutable), required contracts are explicit, and unit testing with Mockito works cleanly without Spring reflection',
          'Field injection throws NullPointerException inside Spring Boot',
          'Constructor injection bypasses IoC'
        ],
        correctOptionIndex: 1,
        explanation: 'Constructor injection makes components immutable, test-friendly, and immune to half-constructed state.',
        skillCategory: 'IoC & Dependency Injection'
      },
      {
        id: 'java-m10-q2',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'What is the **default Spring Bean scope** if `@Scope` is omitted?',
        codeLanguage: 'java',
        options: ['Prototype (new instance per injection)', 'Singleton (one shared instance per Spring ApplicationContext)', 'Request', 'Session'],
        correctOptionIndex: 1,
        explanation: 'Spring beans default to `singleton` per ApplicationContext, so services should stay stateless or thread-safe.',
        skillCategory: 'Bean Scopes'
      },
      {
        id: 'java-m10-q3',
        trackId: 'java',
        type: 'spot_the_bug',
        prompt: 'Why do both Spring `@Transactional` and `@Async` silently fail when a method calls another method `this.saveOrder()` **inside the same class**?',
        codeLanguage: 'java',
        options: [
          'Spring AOP uses dynamic proxies wrapping the bean from outside; internal `this.` calls bypass the proxy interceptor',
          '@Transactional only works on controllers',
          'Java forbids `this.` inside services',
          'Annotations require `@Retention(SOURCE)`'
        ],
        correctOptionIndex: 0,
        explanation: 'Proxy-based AOP (`@Transactional`, caching, logging) only intercepts calls crossing the proxy boundary from an external caller bean.',
        skillCategory: 'AOP & @Transactional Proxies'
      },
      {
        id: 'java-m10-q4',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'Which annotation `@Retention` policy MUST custom runtime annotations use if frameworks inspect them via Reflection (`Class.getAnnotation`)?',
        codeLanguage: 'java',
        options: ['RetentionPolicy.SOURCE', 'RetentionPolicy.CLASS', 'RetentionPolicy.RUNTIME', 'RetentionPolicy.COMPILE'],
        correctOptionIndex: 2,
        explanation: '`SOURCE` is discarded by javac and `CLASS` is ignored at runtime by JVM reflection; `RetentionPolicy.RUNTIME` keeps annotations queryable.',
        skillCategory: 'Reflection & Annotations'
      },
      {
        id: 'java-m10-q5',
        trackId: 'java',
        type: 'conceptual',
        prompt: 'What primary startup benefit does compiling a Spring Boot app to a **GraalVM Native Image** provide?',
        codeLanguage: 'java',
        options: [
          'Eliminates static typing',
          'Ahead-of-Time (AOT) compilation produces a native OS executable that boots in milliseconds with low baseline RAM',
          'Removes the need for a database',
          'Runs Python bytecode inside JVM'
        ],
        correctOptionIndex: 1,
        explanation: 'GraalVM AOT native binaries avoid JVM warmup/JIT startup overhead, ideal for serverless/scale-to-zero containers.',
        skillCategory: 'GraalVM Native Images'
      }
    ]
  },

  // -------------------------------------------------------------
  // JAVA FINAL CERTIFICATION EXAM (20 QUESTIONS SERVED BY SERVER)
  // -------------------------------------------------------------
  {
    id: 'java-final-exam',
    trackId: 'java',
    kind: 'final_exam',
    title: 'Java Enterprise Engineering: Final Certification Exam',
    subtitle: 'Comprehensive 20-question proctored evaluation of JVM, OOP, Collections, Generics, Streams, and Concurrency',
    passingScorePercent: 70,
    xpReward: 350,
    timeLimitSeconds: 1500,
    questions: []
  }
];

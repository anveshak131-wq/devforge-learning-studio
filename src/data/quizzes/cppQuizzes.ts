import { CourseQuiz } from '../../types/quiz';

export const CPP_QUIZZES: CourseQuiz[] = [
  // MODULE 1: Fundamentals, Types & Memory Layout
  {
    id: 'cpp-mod-1-quiz',
    trackId: 'cpp',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 1: Fundamentals, Types & Memory Layout',
    title: 'Module 1 Assessment: Fundamentals, Types & Memory Layout',
    subtitle: 'Check uniform initialization, auto/decltype deduction, consteval, const pointers, and nullptr',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'cpp-m1-q1',
        trackId: 'cpp',
        type: 'spot_the_bug',
        prompt: 'Why does `int whole{rate};` fail to compile under C++ uniform initialization rules?',
        codeSnippet: 'double rate = 3.75;\nint whole{rate};',
        codeLanguage: 'cpp',
        options: [
          'Brace initialization forbids narrowing conversions (like `double` to `int`), turning silent truncation into a compile-time error',
          '`int` variables cannot be initialized from non-constant variables',
          'Braces `{}` are reserved strictly for arrays and structs',
          '`double` cannot be converted to `int` even with `static_cast<int>(rate)`'
        ],
        correctOptionIndex: 0,
        explanation: 'List-initialization (`{}`) rejects narrowing conversions where precision or range could be lost, catching bugs that `int whole = rate;` or `int whole(rate);` silently truncate.',
        skillCategory: 'Uniform Initialization & Narrowing'
      },
      {
        id: 'cpp-m1-q2',
        trackId: 'cpp',
        type: 'output_prediction',
        prompt: 'Which statement accurately describes the deduced types of `a` and `b`, and whether `a = 20;` compiles?',
        codeSnippet: 'int x = 10;\nconst int& ref = x;\nauto a = ref;\ndecltype(ref) b = x;\na = 20;',
        codeLanguage: 'cpp',
        options: [
          '`a` is `const int&` and `a = 20;` fails to compile',
          '`a` is `int&` and `a = 20;` mutates `x` to `20`',
          '`a` is `int` (top-level `const` and `&` stripped), `b` is `const int&`, and `a = 20;` compiles without changing `x`',
          '`b` is `int` while `a` is `const int`'
        ],
        correctOptionIndex: 2,
        explanation: 'Plain `auto` decays by stripping references and top-level `const`, producing an independent `int` copy. `decltype(ref)` preserves exact declared type `const int&`.',
        skillCategory: 'auto & decltype Deduction'
      },
      {
        id: 'cpp-m1-q3',
        trackId: 'cpp',
        type: 'conceptual',
        prompt: 'In C++20, how does a `consteval` function differ from a `constexpr` function?',
        codeLanguage: 'cpp',
        options: [
          '`consteval` functions can only return `void`',
          'A `consteval` (immediate) function must evaluate at compile time on every call—runtime arguments are ill-formed—whereas `constexpr` can run at compile time or runtime',
          '`constexpr` is evaluated by the linker, while `consteval` is evaluated by the preprocessor',
          '`consteval` allows heap allocations that leak past compilation'
        ],
        correctOptionIndex: 1,
        explanation: '`consteval` guarantees compile-time evaluation for every invocation (producing a constant expression or a compile error), whereas `constexpr` merely permits compile-time evaluation when given constant arguments.',
        skillCategory: 'constexpr vs consteval'
      },
      {
        id: 'cpp-m1-q4',
        trackId: 'cpp',
        type: 'spot_the_bug',
        prompt: 'Which labeled lines fail to compile in this pointer-constness example?',
        codeSnippet: 'int a = 1, b = 2;\nconst int* p = &a;\nint* const q = &a;\n*p = 5; // Line A\nq = &b; // Line B',
        codeLanguage: 'cpp',
        options: [
          'Only Line A fails to compile',
          'Only Line B fails to compile',
          'Neither line fails; `const` only warns at runtime',
          'Both Line A and Line B fail: `p` points to `const int` (cannot mutate `*p`), and `q` is a `const` pointer (cannot reassign `q`)'
        ],
        correctOptionIndex: 3,
        explanation: 'Read pointer declarations right-to-left: `const int* p` is a mutable pointer to a `const int`, whereas `int* const q` is a `const` pointer to a mutable `int`.',
        skillCategory: 'Const Pointers vs Pointer to Const'
      },
      {
        id: 'cpp-m1-q5',
        trackId: 'cpp',
        type: 'conceptual',
        prompt: 'Why does `dispatch(nullptr)` unambiguously select `dispatch(const char*)` here, whereas `dispatch(NULL)` can be ambiguous or pick `dispatch(int)`?',
        codeSnippet: 'void dispatch(int id);\nvoid dispatch(const char* name);\ndispatch(nullptr);',
        codeLanguage: 'cpp',
        options: [
          '`nullptr` has type `std::nullptr_t`, which implicitly converts to pointer types (not integral types), whereas `NULL` is an integer constant like `0` or `0L`',
          '`nullptr` is a macro expanding to `(void*)0`',
          '`NULL` only works in C++20 modules',
          '`std::nullptr_t` converts exclusively to `const char*` and no other pointer type'
        ],
        correctOptionIndex: 0,
        explanation: 'Because `NULL` expands to an integral literal (`0`/`0L`), overload resolution prefers `int` (or fails with ambiguity if `0L` matches both `int` and pointer equally). `nullptr` has dedicated type `std::nullptr_t` for pointer conversion.',
        skillCategory: 'nullptr vs NULL'
      }
    ]
  },

  // MODULE 2: References, Memory Management & Stack vs Heap
  {
    id: 'cpp-mod-2-quiz',
    trackId: 'cpp',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 2: References, Memory Management & Stack vs Heap',
    title: 'Module 2 Assessment: References, Memory & Stack vs Heap',
    subtitle: 'Check string_view lifetimes, new[]/delete[], struct alignment, std::span, and std::variant',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'cpp-m2-q1',
        trackId: 'cpp',
        type: 'spot_the_bug',
        prompt: 'What critical memory-safety bug exists in this `std::string_view` snippet?',
        codeSnippet: 'std::string makeName() { return "devforge"; }\nstd::string_view view = makeName();\nstd::cout << view << \'\\n\';',
        codeLanguage: 'cpp',
        options: [
          '`std::string_view` cannot bind to a `std::string`',
          '`std::string_view` copies the characters onto the heap and leaks them',
          '`makeName()` returns a temporary `std::string` destroyed at the semicolon, leaving `view` with a dangling pointer (undefined behavior)',
          '`std::cout` cannot print `std::string_view` without `.c_str()`'
        ],
        correctOptionIndex: 2,
        explanation: '`std::string_view` is non-owning and does NOT extend the lifetime of temporary `std::string` prvalues. Once `makeName()`\'s temporary dies at `;`, `view` points to freed storage.',
        skillCategory: 'std::string_view Lifetimes'
      },
      {
        id: 'cpp-m2-q2',
        trackId: 'cpp',
        type: 'spot_the_bug',
        prompt: 'What happens when an array allocated with `new int[64]` is freed using scalar `delete buf;`?',
        codeSnippet: 'int* buf = new int[64];\nbuf[0] = 7;\ndelete buf;',
        codeLanguage: 'cpp',
        options: [
          'It frees only `buf[0]` and keeps `buf[1..63]` valid',
          'It triggers undefined behavior: `new[]` must always be paired with `delete[]` to match allocator metadata and element destruction',
          'It silently works identically to `delete[] buf;` for all types',
          'The compiler converts `delete buf;` to `delete[] buf;` automatically'
        ],
        correctOptionIndex: 1,
        explanation: 'Mismatched `new[]` and scalar `delete` is explicitly undefined behavior in C++, often corrupting heap metadata or skipping destructors for array elements.',
        skillCategory: 'new[] and delete[]'
      },
      {
        id: 'cpp-m2-q3',
        trackId: 'cpp',
        type: 'conceptual',
        prompt: 'On a 64-bit LP64 platform (`alignof(double) == 8`, `alignof(int) == 4`), why is `sizeof(Packet)` 24 bytes instead of 13, and how can you shrink it without changing member types?',
        codeSnippet: 'struct Packet {\n  char tag;\n  double timestamp;\n  int seq;\n};',
        codeLanguage: 'cpp',
        options: [
          'C++ always pads every struct to a multiple of 24 bytes',
          'Every `char` automatically occupies 8 bytes in a struct',
          'Adding `alignas(1)` to `Packet` packs it into 13 bytes legally',
          '7 padding bytes are inserted after `tag` and 4 trailing padding bytes after `seq` for 8-byte alignment; ordering fields largest-to-smallest (`double`, `int`, `char`) reduces `sizeof(Packet)` to 16 bytes'
        ],
        correctOptionIndex: 3,
        explanation: 'Each member is placed at an offset divisible by its alignment, and total struct size must be a multiple of the strictest member alignment (`8`). Ordering `double` (8), `int` (4), `char` (1) leaves only 3 trailing padding bytes (16 bytes total).',
        skillCategory: 'Memory Alignment & Padding'
      },
      {
        id: 'cpp-m2-q4',
        trackId: 'cpp',
        type: 'fill_in_blank',
        prompt: 'Which C++20 parameter type allows `normalize` to mutate elements from a `std::vector<double>`, a `std::array<double, 4>`, or a C-style array without copying or heap allocation?',
        codeSnippet: 'void normalize(_______ data) {\n  for (double& v : data) v *= 0.5;\n}',
        codeLanguage: 'cpp',
        options: [
          'std::span<double>',
          'std::span<const double>',
          'std::initializer_list<double>',
          'std::vector<double>'
        ],
        correctOptionIndex: 0,
        explanation: '`std::span<double>` is a lightweight non-owning `(pointer, size)` view over any contiguous mutable sequence of `double`s; `std::span<const double>` would forbid `v *= 0.5`.',
        skillCategory: 'std::span (C++20)'
      },
      {
        id: 'cpp-m2-q5',
        trackId: 'cpp',
        type: 'output_prediction',
        prompt: 'What does this `std::variant` snippet print?',
        codeSnippet: 'std::variant<int, std::string> v = "42";\nif (auto* p = std::get_if<int>(&v)) {\n  std::cout << *p;\n} else {\n  std::cout << std::holds_alternative<std::string>(v);\n}',
        codeLanguage: 'cpp',
        options: ['42', '0', '1', 'Throws std::bad_variant_access'],
        correctOptionIndex: 2,
        explanation: 'The string literal `"42"` constructs the `std::string` alternative. `std::get_if<int>(&v)` returns `nullptr` without throwing, and `std::holds_alternative<std::string>(v)` prints `1` (`true`).',
        skillCategory: 'std::variant'
      }
    ]
  },

  // MODULE 3: Classes, Constructors, Destructors & RAII
  {
    id: 'cpp-mod-3-quiz',
    trackId: 'cpp',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 3: Classes, Constructors, Destructors & RAII',
    title: 'Module 3 Assessment: Classes, Constructors, Destructors & RAII',
    subtitle: 'Check virtual destructors, member initialization order, explicit, Rule of Zero, and override',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'cpp-m3-q1',
        trackId: 'cpp',
        type: 'spot_the_bug',
        prompt: 'What defect occurs when `delete ptr;` runs in this polymorphic hierarchy?',
        codeSnippet: 'class Base {\npublic:\n  ~Base() = default;\n  virtual void run() = 0;\n};\nclass Derived : public Base {\n  std::vector<int> data_{1, 2, 3};\npublic:\n  void run() override {}\n};\nBase* ptr = new Derived();\ndelete ptr;',
        codeLanguage: 'cpp',
        options: [
          '`Base` cannot have a defaulted destructor because `run()` is pure virtual',
          'Undefined behavior (typically leaking `Derived::data_`): deleting a `Derived` object through a `Base*` when `~Base()` is non-virtual omits `~Derived()`',
          'The code fails to compile unless `~Derived()` is explicitly written',
          '`std::vector` automatically frees itself even on undefined behavior'
        ],
        correctOptionIndex: 1,
        explanation: 'Polymorphic base classes deleted through base pointers MUST declare `virtual ~Base() = default;` (or a `protected` non-virtual destructor if base-pointer deletion is disallowed).',
        skillCategory: 'Virtual Destructors'
      },
      {
        id: 'cpp-m3-q2',
        trackId: 'cpp',
        type: 'output_prediction',
        prompt: 'What happens when `Pair p(5);` is constructed?',
        codeSnippet: 'struct Pair {\n  int a;\n  int b;\n  Pair(int v) : b(v), a(b + 1) {}\n};',
        codeLanguage: 'cpp',
        options: [
          '`p.b` becomes `5` and `p.a` becomes `6`',
          'Compile error because the initializer list order differs from member order',
          '`p.a` is zero-initialized to `1` and `p.b` becomes `5`',
          'Undefined behavior: members are initialized in declaration order (`a` before `b`), so `a(b + 1)` reads an uninitialized `b`'
        ],
        correctOptionIndex: 3,
        explanation: 'C++ always initializes non-static data members in the order they are declared in the class body, ignoring the order written in the constructor initializer list.',
        skillCategory: 'Member Initializer Lists'
      },
      {
        id: 'cpp-m3-q3',
        trackId: 'cpp',
        type: 'conceptual',
        prompt: 'When `Buffer(std::size_t size)` is marked `explicit`, which call is rejected by the compiler?',
        codeSnippet: 'class Buffer {\npublic:\n  explicit Buffer(std::size_t size);\n};\nvoid send(const Buffer& buf);',
        codeLanguage: 'cpp',
        options: [
          'Implicit conversion calls such as `send(1024);` or copy-initialization `Buffer b = 1024;`',
          'Direct initialization `Buffer b(1024);`',
          'Explicit temporary construction `send(Buffer(1024));`',
          'Heap allocation `std::make_unique<Buffer>(1024);`'
        ],
        correctOptionIndex: 0,
        explanation: '`explicit` prevents a constructor from participating in implicit conversions and copy-initialization (`=`), requiring explicit construction syntax.',
        skillCategory: 'explicit Constructors'
      },
      {
        id: 'cpp-m3-q4',
        trackId: 'cpp',
        type: 'conceptual',
        prompt: 'How should a modern C++ class be structured under the **Rule of Zero**?',
        codeLanguage: 'cpp',
        options: [
          'Define an empty destructor, copy constructor, and move constructor on every class',
          'Avoid using constructors or destructors anywhere in the codebase',
          'Store each resource inside a dedicated RAII member (`std::vector`, `std::unique_ptr`, `std::jthread`, etc.) so the class declares no custom destructor, copy, or move operations',
          'Store raw pointers and rely on a garbage collector'
        ],
        correctOptionIndex: 2,
        explanation: 'Under the Rule of Zero, business-logic classes compose single-purpose RAII resource wrappers, letting the compiler synthesize correct copy, move, and destruction semantics automatically.',
        skillCategory: 'Rule of Zero & RAII'
      },
      {
        id: 'cpp-m3-q5',
        trackId: 'cpp',
        type: 'spot_the_bug',
        prompt: 'Why does `Circle` fail to compile in this snippet?',
        codeSnippet: 'struct Shape {\n  virtual double area() const = 0;\n};\nstruct Circle : Shape {\n  double r{2.0};\n  double area() override { return 3.14 * r * r; }\n};',
        codeLanguage: 'cpp',
        options: [
          'Structs cannot use `virtual` functions or `override`',
          '`Circle::area()` omits the `const` qualifier from `Shape::area() const`, so `override` catches the signature mismatch at compile time',
          'Pure virtual functions cannot return `double`',
          'Default member initializers (`r{2.0}`) are forbidden in derived classes'
        ],
        correctOptionIndex: 1,
        explanation: 'Without `override`, `double area()` would silently declare a brand-new non-const virtual function instead of overriding `area() const`, leaving `Circle` abstract. `override` turns that silent bug into a compile error.',
        skillCategory: 'override & Polymorphism'
      }
    ]
  },

  // MODULE 4: Operator Overloading & Move Semantics
  {
    id: 'cpp-mod-4-quiz',
    trackId: 'cpp',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 4: Operator Overloading & Move Semantics',
    title: 'Module 4 Assessment: Operator Overloading & Move Semantics',
    subtitle: 'Check noexcept move guarantees, const + std::move, <=> spaceship, std::forward, and operator<<',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'cpp-m4-q1',
        trackId: 'cpp',
        type: 'conceptual',
        prompt: 'Why is marking a move constructor `noexcept` crucial for types stored in `std::vector`?',
        codeLanguage: 'cpp',
        options: [
          '`std::vector` refuses to compile for any type without a `noexcept` move constructor',
          'Without `noexcept`, `std::vector` allocates each element individually on the heap',
          '`noexcept` automatically enables lock-free multithreaded `push_back`',
          'To preserve the strong exception guarantee during reallocation, `std::vector` copies elements instead of moving them unless the move constructor is `noexcept` (or copying is unavailable)'
        ],
        correctOptionIndex: 3,
        explanation: 'If moving an element halfway through buffer reallocation threw an exception, `std::vector` could not restore the original elements. Using `std::move_if_noexcept`, it only moves when guaranteed not to throw.',
        skillCategory: 'noexcept Move Guarantee'
      },
      {
        id: 'cpp-m4-q2',
        trackId: 'cpp',
        type: 'output_prediction',
        prompt: 'What does this move-semantics test print?',
        codeSnippet: 'struct Tracer {\n  Tracer() = default;\n  Tracer(const Tracer&) { std::cout << "C"; }\n  Tracer(Tracer&&) noexcept { std::cout << "M"; }\n};\nconst Tracer t1;\nTracer t2 = std::move(t1);',
        codeLanguage: 'cpp',
        options: [
          '`C` (`std::move(t1)` yields `const Tracer&&`, which binds to `const Tracer&` and silently copies)',
          '`M` (`std::move` strips `const` so the move constructor runs)',
          'Compile error because `std::move` cannot accept a `const` variable',
          'Nothing is printed due to mandatory copy elision'
        ],
        correctOptionIndex: 0,
        explanation: '`std::move` only casts to an rvalue reference while preserving `const`. A `const Tracer&&` cannot bind to non-const `Tracer&&`, so overload resolution silently selects the copy constructor `Tracer(const Tracer&)`.',
        skillCategory: 'std::move & Const Correctness'
      },
      {
        id: 'cpp-m4-q3',
        trackId: 'cpp',
        type: 'conceptual',
        prompt: 'What does defaulting `operator<=>` in C++20 automatically generate for `Version`?',
        codeSnippet: 'struct Version {\n  int major, minor, patch;\n  auto operator<=>(const Version&) const = default;\n};',
        codeLanguage: 'cpp',
        options: [
          'Only `<` and `>`; `==` must still be written manually',
          'Only `operator==` and `operator!=`',
          'Memberwise lexicographical `<=>` plus synthesized `==`, `!=`, `<`, `<=`, `>`, and `>=` operators',
          'A hash specialization for `std::unordered_set<Version>`'
        ],
        correctOptionIndex: 2,
        explanation: 'In C++20, a defaulted `operator<=>` performs memberwise three-way comparison in declaration order and also implicitly defaults `operator==`, giving all six relational and equality operators.',
        skillCategory: 'C++20 Spaceship Operator (<=>)'
      },
      {
        id: 'cpp-m4-q4',
        trackId: 'cpp',
        type: 'spot_the_bug',
        prompt: 'Even when `relay(std::string("hi"))` is passed an rvalue, `consume` always receives an lvalue. How do you fix `relay` for perfect forwarding?',
        codeSnippet: 'template <typename T>\nvoid relay(T&& arg) {\n  consume(arg);\n}',
        codeLanguage: 'cpp',
        options: [
          'Change the parameter to `T& arg`',
          'Call `consume(std::forward<T>(arg));` because inside `relay`, the named parameter `arg` is itself an lvalue expression',
          'Call `consume(std::move(arg));` unconditionally',
          'Mark `relay` as `noexcept`'
        ],
        correctOptionIndex: 1,
        explanation: 'Every named variable—even one of rvalue-reference type—is an lvalue. `std::forward<T>(arg)` casts `arg` back to an rvalue only when `T` was deduced from an rvalue (via reference collapsing).',
        skillCategory: 'Perfect Forwarding & std::forward'
      },
      {
        id: 'cpp-m4-q5',
        trackId: 'cpp',
        type: 'conceptual',
        prompt: 'Why is the stream insertion operator `operator<<` for `std::ostream` implemented as a non-member (often `friend`) function rather than a member function of `Point`?',
        codeLanguage: 'cpp',
        options: [
          'Member functions cannot take `std::ostream&` as a parameter',
          'C++ forbids overloading `<<` as a member function for any type',
          '`friend` functions run faster than member functions at runtime',
          'For a binary member operator, `*this` must be the left-hand operand; because `std::cout` is on the left in `std::cout << pt`, `operator<<` cannot be a member of `Point`'
        ],
        correctOptionIndex: 3,
        explanation: 'A member `Point::operator<<(std::ostream&)` would require awkward `pt << std::cout;` syntax. A free/friend `operator<<(std::ostream&, const Point&)` supports natural `std::cout << pt;`.',
        skillCategory: 'Stream Insertion Operator (<<)'
      }
    ]
  },

  // MODULE 5: Modern Smart Pointers & Memory Safety
  {
    id: 'cpp-mod-5-quiz',
    trackId: 'cpp',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 5: Modern Smart Pointers & Memory Safety',
    title: 'Module 5 Assessment: Modern Smart Pointers & Memory Safety',
    subtitle: 'Check make_shared, cyclic shared_ptr leaks, unique_ptr ownership, PIMPL, and weak_ptr::lock',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'cpp-m5-q1',
        trackId: 'cpp',
        type: 'conceptual',
        prompt: 'What are the two main advantages of `std::make_shared<T>(args...)` over `std::shared_ptr<T>(new T(args...))`?',
        codeLanguage: 'cpp',
        options: [
          'It creates a stack-allocated object and skips atomic reference counting',
          'It combines the object and control block into a single heap allocation (better cache locality) and prevents leaks if another subexpression throws',
          'It allows `std::shared_ptr` to break reference cycles automatically',
          'It supports custom deleters with zero syntax'
        ],
        correctOptionIndex: 1,
        explanation: '`std::make_shared` performs one combined allocation for `T` and the reference-count control block, and avoids interleaving `new T` with throwing sibling arguments.',
        skillCategory: 'std::make_shared Efficiency'
      },
      {
        id: 'cpp-m5-q2',
        trackId: 'cpp',
        type: 'spot_the_bug',
        prompt: 'What happens when `a` and `b` go out of scope in this doubly-linked node setup, and how should it be fixed?',
        codeSnippet: 'struct Node {\n  std::shared_ptr<Node> next;\n  std::shared_ptr<Node> prev;\n};\nauto a = std::make_shared<Node>();\nauto b = std::make_shared<Node>();\na->next = b;\nb->prev = a;',
        codeLanguage: 'cpp',
        options: [
          'Neither `Node` is destroyed (strong ref counts drop from 2 to 1, leaking both); change `prev` to `std::weak_ptr<Node>` to break the cycle',
          'Both nodes are destroyed twice, causing a double-free crash',
          'The code fails to compile because `Node` cannot contain `shared_ptr<Node>`',
          '`a` is freed while `b` remains alive'
        ],
        correctOptionIndex: 0,
        explanation: 'A mutual `std::shared_ptr` cycle keeps strong reference counts at 1 forever after `a` and `b` leave scope. Making the back-link `std::weak_ptr<Node>` breaks the ownership cycle.',
        skillCategory: 'Cyclic References & weak_ptr'
      },
      {
        id: 'cpp-m5-q3',
        trackId: 'cpp',
        type: 'output_prediction',
        prompt: 'What does this `std::unique_ptr` ownership transfer snippet print?',
        codeSnippet: 'auto p1 = std::make_unique<int>(42);\nauto p2 = std::move(p1);\nstd::cout << (p1 == nullptr) << "," << *p2;',
        codeLanguage: 'cpp',
        options: ['0,42', '42,42', '1,42', 'Compile error: unique_ptr cannot be moved'],
        correctOptionIndex: 2,
        explanation: 'While `std::unique_ptr` is non-copyable, it is movable: `std::move(p1)` transfers sole ownership to `p2` and resets `p1` to `nullptr`, printing `1,42`.',
        skillCategory: 'Transferring unique_ptr Ownership'
      },
      {
        id: 'cpp-m5-q4',
        trackId: 'cpp',
        type: 'spot_the_bug',
        prompt: 'In this PIMPL header, why does destroying a `Widget` in another `.cpp` file fail to compile when no destructor is declared on `Widget`?',
        codeSnippet: '// widget.hpp\nclass Widget {\n  struct Impl;\n  std::unique_ptr<Impl> pimpl_;\npublic:\n  Widget();\n};',
        codeLanguage: 'cpp',
        options: [
          '`std::unique_ptr` cannot hold pointers to nested structs',
          '`std::shared_ptr` is required for PIMPL because `unique_ptr` has no control block',
          'Incomplete types cannot be forward-declared inside a class',
          'The compiler implicitly generates an inline `~Widget()` whose `std::default_delete<Impl>` requires `Impl` to be complete; declare `~Widget();` in the header and write `Widget::~Widget() = default;` in the `.cpp` after defining `Impl`'
        ],
        correctOptionIndex: 3,
        explanation: '`std::default_delete<T>` performs `static_assert(sizeof(T) > 0)` before `delete`. Defining `~Widget() = default;` in the `.cpp` file after `struct Widget::Impl` is complete resolves the error.',
        skillCategory: 'PIMPL & Incomplete Types'
      },
      {
        id: 'cpp-m5-q5',
        trackId: 'cpp',
        type: 'conceptual',
        prompt: 'Why should you call `if (auto sp = wp.lock())` rather than checking `if (!wp.expired())` before using a `std::weak_ptr<T> wp`?',
        codeLanguage: 'cpp',
        options: [
          '`expired()` is deprecated and removed in C++20',
          '`expired()` increments the strong reference count permanently',
          '`wp.lock()` atomically tests liveness and returns a `std::shared_ptr<T>` that keeps the object alive, avoiding a race where another thread destroys it between `expired()` and access',
          '`wp.lock()` locks a `std::mutex` inside the control block'
        ],
        correctOptionIndex: 2,
        explanation: 'Even in single-threaded code (via callbacks) and especially in multithreaded code, checking `expired()` separately is a TOCTOU race. `lock()` atomically promotes to `shared_ptr` or returns empty.',
        skillCategory: 'std::weak_ptr::lock()'
      }
    ]
  },

  // MODULE 6: Templates & Generic Programming
  {
    id: 'cpp-mod-6-quiz',
    trackId: 'cpp',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 6: Templates & Generic Programming',
    title: 'Module 6 Assessment: Templates & Generic Programming',
    subtitle: 'Check fold expressions, if constexpr, template specialization rules, CRTP, and CTAD',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'cpp-m6-q1',
        trackId: 'cpp',
        type: 'output_prediction',
        prompt: 'What does this C++17/20 binary fold expression output?',
        codeSnippet: 'template <typename... Ts>\nauto sum(Ts... args) {\n  return (args + ... + 0);\n}\nstd::cout << sum(2, 4, 6) << "," << sum();',
        codeLanguage: 'cpp',
        options: [
          'Compile error on `sum()` because an empty parameter pack is invalid',
          '`12,0`',
          '`12,1`',
          '`0,0`'
        ],
        correctOptionIndex: 1,
        explanation: 'A binary right fold `(args + ... + 0)` evaluates `2 + (4 + (6 + 0))` = `12`, and cleanly falls back to the identity init value `0` when the pack is empty.',
        skillCategory: 'Fold Expressions'
      },
      {
        id: 'cpp-m6-q2',
        trackId: 'cpp',
        type: 'conceptual',
        prompt: 'Why does `stringify(std::string("ok"))` compile cleanly even though `std::to_string(std::string)` does not exist?',
        codeSnippet: 'template <typename T>\nauto stringify(const T& val) {\n  if constexpr (std::is_arithmetic_v<T>) {\n    return std::to_string(val);\n  } else {\n    return val;\n  }\n}',
        codeLanguage: 'cpp',
        options: [
          'The linker strips unused `std::to_string` calls',
          'Because `std::string` implicitly converts to `double`',
          '`auto` return type skips type checking on both branches',
          'When `std::is_arithmetic_v<T>` is false, the true branch of `if constexpr` is discarded at compile time and never instantiated for `T = std::string`'
        ],
        correctOptionIndex: 3,
        explanation: 'Unlike runtime `if`, `if constexpr` discards the non-taken branch during template instantiation, allowing each branch to use operations valid only for its matching types.',
        skillCategory: 'if constexpr'
      },
      {
        id: 'cpp-m6-q3',
        trackId: 'cpp',
        type: 'spot_the_bug',
        prompt: 'Why does the second `inspect` declaration fail to compile?',
        codeSnippet: 'template <typename T, typename U>\nvoid inspect(T a, U b) {}\n\ntemplate <typename T>\nvoid inspect<T, int>(T a, int b) {}',
        codeLanguage: 'cpp',
        options: [
          'C++ forbids partial specialization of function templates; use function overloading (`void inspect(T a, int b)`), `if constexpr`, or concepts instead',
          'Partial specialization requires `typename U = int` on the second declaration',
          'Template parameters must be passed by `const&` for specialization',
          'Only variadic function templates can be partially specialized'
        ],
        correctOptionIndex: 0,
        explanation: 'Class templates and variable templates support partial specialization, whereas function templates only support full specialization or overloading (which behaves better with overload resolution anyway).',
        skillCategory: 'Template Specialization Rules'
      },
      {
        id: 'cpp-m6-q4',
        trackId: 'cpp',
        type: 'conceptual',
        prompt: 'What is the primary architectural benefit of CRTP (`struct FileLogger : Logger<FileLogger>`) over traditional `virtual` inheritance?',
        codeSnippet: 'template <typename Derived>\nstruct Logger {\n  void log(std::string_view msg) {\n    static_cast<Derived*>(this)->writeImpl(msg);\n  }\n};',
        codeLanguage: 'cpp',
        options: [
          'It allows storing heterogeneous `Logger` pointers in a single `std::vector<Logger*>` without type erasure',
          'It supports dynamic library plugin loading at runtime',
          'It delivers static (compile-time) polymorphism with zero vtable pointer overhead and allows the compiler to inline `writeImpl`',
          'It eliminates template code bloat across different derived types'
        ],
        correctOptionIndex: 2,
        explanation: 'CRTP resolves the derived implementation statically at compile time via `static_cast<Derived*>(this)`, avoiding vtable indirection and enabling full inlining.',
        skillCategory: 'CRTP (Static Polymorphism)'
      },
      {
        id: 'cpp-m6-q5',
        trackId: 'cpp',
        type: 'fill_in_blank',
        prompt: 'Which C++17/20 language feature enables omitting `<int>` and `<int, std::string>` in `std::vector nums{1, 2, 3};` and `std::pair entry{42, "ok"s};`?',
        codeLanguage: 'cpp',
        options: [
          'SFINAE (Substitution Failure Is Not An Error)',
          'Class Template Argument Deduction (CTAD)',
          'Non-Type Template Parameters (NTTP)',
          'Argument-Dependent Lookup (ADL)'
        ],
        correctOptionIndex: 1,
        explanation: 'CTAD deduces class template arguments directly from initializer/constructor arguments and explicit or implicit deduction guides.',
        skillCategory: 'CTAD & Deduction Guides'
      }
    ]
  },

  // MODULE 7: C++20 Concepts & Constraints
  {
    id: 'cpp-mod-7-quiz',
    trackId: 'cpp',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 7: C++20 Concepts & Constraints',
    title: 'Module 7 Assessment: C++20 Concepts & Constraints',
    subtitle: 'Check requires expressions, compound requirements, subsumption rules, terse templates, and std::predicate',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'cpp-m7-q1',
        trackId: 'cpp',
        type: 'fill_in_blank',
        prompt: 'Which C++20 compound requirement enforces that `a + b` is a valid expression whose result is convertible to `T`?',
        codeSnippet: 'template <typename T>\nconcept Addable = requires(T a, T b) {\n  _______\n};',
        codeLanguage: 'cpp',
        options: [
          '`a + b : T;`',
          '`typename (a + b) == T;`',
          '`{ a + b } -> std::convertible_to<T>;`',
          '`return (a + b) as T;`'
        ],
        correctOptionIndex: 2,
        explanation: 'In a compound requirement `{ expr } -> Concept<Args...>;`, the result type of `expr` (`decltype((expr))`) is checked as the first argument to the trailing type-constraint concept.',
        skillCategory: 'Compound Requirements'
      },
      {
        id: 'cpp-m7-q2',
        trackId: 'cpp',
        type: 'spot_the_bug',
        prompt: 'Why does this C++20 `HasSize` concept definition fail to compile?',
        codeSnippet: 'template <typename T>\nconcept HasSize = requires(const T& c) {\n  { c.size() } -> std::size_t;\n};',
        codeLanguage: 'cpp',
        options: [
          'The constraint after `->` in a compound requirement must be a concept (like `std::same_as<std::size_t>` or `std::convertible_to<std::size_t>`), not a bare type',
          '`requires` parameter lists cannot take `const T&`',
          'Member functions cannot be called inside a `requires` expression',
          '`concept` definitions must end with `= true;`'
        ],
        correctOptionIndex: 0,
        explanation: 'A bare type after `->` is invalid syntax in C++20. You must supply a concept such as `std::same_as<std::size_t>` or `std::convertible_to<std::size_t>`.',
        skillCategory: 'Concepts & Type Constraints'
      },
      {
        id: 'cpp-m7-q3',
        trackId: 'cpp',
        type: 'output_prediction',
        prompt: 'What does `printKind(42);` output and why?',
        codeSnippet: 'template <typename T>\nconcept Integral = std::is_integral_v<T>;\n\ntemplate <typename T>\nconcept SignedIntegral = Integral<T> && std::is_signed_v<T>;\n\nvoid printKind(Integral auto) { std::cout << "I"; }\nvoid printKind(SignedIntegral auto) { std::cout << "S"; }\n\nprintKind(42);',
        codeLanguage: 'cpp',
        options: [
          'Compile error: ambiguous overload between `Integral` and `SignedIntegral`',
          '`I`, because `Integral` appears first',
          '`IS`, because both overloads match and execute in order',
          '`S`, because `SignedIntegral` is defined directly using `Integral && ...`, so it subsumes `Integral` as strictly more constrained'
        ],
        correctOptionIndex: 3,
        explanation: 'Because `SignedIntegral` references the `Integral` concept in a conjunction, C++20 concept subsumption determines `SignedIntegral` is strictly more constrained than `Integral`, breaking the tie unambiguously.',
        skillCategory: 'Concept Subsumption Rules'
      },
      {
        id: 'cpp-m7-q4',
        trackId: 'cpp',
        type: 'conceptual',
        prompt: 'In this terse C++20 function template, can `a` and `b` be deduced as two different integral types (e.g., `int` and `long`)?',
        codeSnippet: 'void process(std::integral auto a, std::integral auto b);',
        codeLanguage: 'cpp',
        options: [
          'No; both `auto` parameters must deduce the exact same type',
          'Yes; each `auto` parameter introduces an independent constrained template parameter (`template <std::integral T, std::integral U>`)',
          'Only if `a` and `b` are passed by `const&`',
          'No; terse syntax is limited to a single `auto` parameter per function'
        ],
        correctOptionIndex: 1,
        explanation: 'Each `Concept auto` parameter in an abbreviated function template generates its own distinct template type parameter. Use a traditional `template <std::integral T> void process(T a, T b)` when both must match.',
        skillCategory: 'Terse Function Templates'
      },
      {
        id: 'cpp-m7-q5',
        trackId: 'cpp',
        type: 'conceptual',
        prompt: 'What additional constraint does `std::predicate<F, int>` enforce beyond `std::invocable<F, int>`?',
        codeLanguage: 'cpp',
        options: [
          '`F` must be a stateless lambda with `[]`',
          '`F` must be marked `noexcept`',
          'Invoking `F(int)` must return a type modeling `boolean-testable` (usable in conditions), rather than `void` or an arbitrary non-boolean type',
          '`F` must mutate its `int` argument'
        ],
        correctOptionIndex: 2,
        explanation: '`std::invocable` only checks callability, whereas `std::regular_invocable` / `std::predicate` additionally requires a boolean-testable return type (and equality preservation).',
        skillCategory: 'std::invocable & std::predicate'
      }
    ]
  },

  // MODULE 8: STL Containers & Memory Iterators
  {
    id: 'cpp-mod-8-quiz',
    trackId: 'cpp',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 8: STL Containers & Memory Iterators',
    title: 'Module 8 Assessment: STL Containers & Memory Iterators',
    subtitle: 'Check iterator invalidation, emplace_back, std::erase_if, heterogeneous lookup, and reserve vs size',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'cpp-m8-q1',
        trackId: 'cpp',
        type: 'spot_the_bug',
        prompt: 'What defect causes undefined behavior when reading `first` after the loop?',
        codeSnippet: 'std::vector<int> v{10, 20};\nint& first = v[0];\nfor (int i = 0; i < 100; ++i) {\n  v.push_back(i);\n}\nstd::cout << first << \'\\n\';',
        codeLanguage: 'cpp',
        options: [
          '`v[0]` returns a temporary `int` rather than a reference',
          '`std::vector` forbids taking references to its elements',
          'Exceeding `v.capacity()` causes `push_back` to reallocate the underlying buffer, invalidating all references (`first`), pointers, and iterators into `v`',
          '`push_back` overwrites index `0` on reallocation'
        ],
        correctOptionIndex: 2,
        explanation: 'Whenever a `std::vector` grows past its current `capacity()`, it allocates a new contiguous block and moves/copies elements there, leaving `first` dangling to freed memory.',
        skillCategory: 'Iterator & Reference Invalidation'
      },
      {
        id: 'cpp-m8-q2',
        trackId: 'cpp',
        type: 'conceptual',
        prompt: 'When appending a heavy object to `std::vector<Record>`, why can `vec.emplace_back(id, name)` be faster than `vec.push_back(Record(id, name))`?',
        codeLanguage: 'cpp',
        options: [
          '`emplace_back` constructs the `Record` in-place directly inside the vector’s buffer using forwarded arguments, avoiding a temporary object and move/copy',
          '`emplace_back` never triggers vector reallocation',
          '`emplace_back` skips calling `Record`’s constructor',
          '`push_back` always deep-copies the entire vector on every call'
        ],
        correctOptionIndex: 0,
        explanation: '`emplace_back` performs in-place placement `new` with the forwarded constructor arguments, eliminating the intermediate `Record` temporary that `push_back(Record(...))` creates.',
        skillCategory: 'emplace_back vs push_back'
      },
      {
        id: 'cpp-m8-q3',
        trackId: 'cpp',
        type: 'fill_in_blank',
        prompt: 'Which C++20 standard library function replaces the legacy erase-remove idiom in a single call across `vector`, `deque`, `list`, `map`, and `unordered_map`?',
        codeSnippet: 'std::vector<int> nums{1, -2, 3, -4, 5};\n_______(nums, [](int n) { return n < 0; });',
        codeLanguage: 'cpp',
        options: [
          'std::remove_if',
          'std::ranges::remove_if',
          'nums.erase_if',
          'std::erase_if'
        ],
        correctOptionIndex: 3,
        explanation: '`std::erase_if(container, pred)` (and `std::erase(container, value)`) in C++20 uniformly erases matching elements in-place and returns the count erased.',
        skillCategory: 'C++20 Uniform Erasure'
      },
      {
        id: 'cpp-m8-q4',
        trackId: 'cpp',
        type: 'conceptual',
        prompt: 'Why is declaring `std::map<std::string, int, std::less<>>` (with transparent comparator `std::less<>`) beneficial when calling `.contains("timeout"sv)` or `.find("timeout")`?',
        codeLanguage: 'cpp',
        options: [
          'It switches the underlying red-black tree to an O(1) hash table',
          'It enables heterogeneous lookup so the map compares keys directly against `std::string_view` or `const char*` without allocating a temporary `std::string`',
          'It allows duplicate keys in `std::map`',
          'It disables rebalancing on insertions'
        ],
        correctOptionIndex: 1,
        explanation: 'A default `std::map<std::string, int>` uses `std::less<std::string>`, forcing construction of a temporary `std::string` on lookup. Transparent `std::less<>` (`is_transparent`) permits zero-allocation lookups.',
        skillCategory: 'Heterogeneous Lookup'
      },
      {
        id: 'cpp-m8-q5',
        trackId: 'cpp',
        type: 'output_prediction',
        prompt: 'What does this `std::vector` capacity snippet output?',
        codeSnippet: 'std::vector<int> v;\nv.reserve(10);\nv.push_back(7);\nstd::cout << v.size() << "," << (v.capacity() >= 10);',
        codeLanguage: 'cpp',
        options: ['1,1', '11,1', '10,1', '1,0'],
        correctOptionIndex: 0,
        explanation: '`reserve(10)` pre-allocates storage (`capacity() >= 10`) without constructing elements, so `size()` remains `0` until `push_back(7)` makes `size() == 1`.',
        skillCategory: 'Vector Growth & Capacity'
      }
    ]
  },

  // MODULE 9: Modern Algorithms, Lambdas & C++20 Ranges
  {
    id: 'cpp-mod-9-quiz',
    trackId: 'cpp',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 9: Modern Algorithms, Lambdas & C++20 Ranges',
    title: 'Module 9 Assessment: Algorithms, Lambdas & C++20 Ranges',
    subtitle: 'Check strict weak ordering, lazy views pipelines, range projections, dangling lambda captures, and std::format',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'cpp-m9-q1',
        trackId: 'cpp',
        type: 'spot_the_bug',
        prompt: 'Why can this `std::sort` comparator cause out-of-bounds memory access or crashes on inputs containing duplicate values?',
        codeSnippet: 'std::sort(scores.begin(), scores.end(), [](int a, int b) {\n  return a <= b;\n});',
        codeLanguage: 'cpp',
        options: [
          'Lambdas passed to `std::sort` must capture `[=]`',
          '`std::sort` requires a strict weak ordering where `comp(x, x)` is `false` (irreflexivity); returning `a <= b` violates this for equal elements',
          '`std::sort` only supports `std::greater<int>` for custom ordering',
          'Returning `bool` from a comparator is deprecated in C++20'
        ],
        correctOptionIndex: 1,
        explanation: 'Algorithms like `std::sort` assume irreflexivity (`comp(x, x) == false`) when advancing partition scans. Using `<=` instead of `<` is undefined behavior and notoriously walks past container bounds.',
        skillCategory: 'std::sort & Strict Weak Ordering'
      },
      {
        id: 'cpp-m9-q2',
        trackId: 'cpp',
        type: 'conceptual',
        prompt: 'Why does constructing `pipeline` from an infinite `std::views::iota(1)` finish immediately without hanging or exhausting memory?',
        codeSnippet: 'auto pipeline = std::views::iota(1)\n  | std::views::filter([](int n) { return n % 2 == 0; })\n  | std::views::transform([](int n) { return n * n; })\n  | std::views::take(3);',
        codeLanguage: 'cpp',
        options: [
          '`std::views::iota(1)` stops automatically at `100` by default',
          'The pipe operator executes each stage on a separate background thread',
          '`std::views::take(3)` truncates `iota` at compile time using `constexpr`',
          'C++20 range adaptors (`std::views`) are lazy non-owning views—elements are computed one-by-one on demand during iteration and stop after 3 values'
        ],
        correctOptionIndex: 3,
        explanation: 'Views perform zero eager allocation and zero work upon pipeline creation; pulling elements through the iterator computes `4, 16, 36` lazily and halts at `take(3)`.',
        skillCategory: 'Lazy C++20 Views & iota'
      },
      {
        id: 'cpp-m9-q3',
        trackId: 'cpp',
        type: 'fill_in_blank',
        prompt: 'Using a C++20 ranges **projection**, how do you sort `users` in descending order by `score` without writing a custom comparator lambda?',
        codeSnippet: 'struct User { std::string name; int score; };\nstd::vector<User> users{{"Ada", 95}, {"Lin", 88}};\nstd::ranges::sort(users, std::ranges::greater{}, _______);',
        codeLanguage: 'cpp',
        options: [
          '&User::score',
          'User.score',
          'std::proj<score>',
          '&users::score'
        ],
        correctOptionIndex: 0,
        explanation: 'Passing a pointer-to-member `&User::score` as the projection argument transforms each `User` element to its `score` before `std::ranges::greater{}` compares them.',
        skillCategory: 'Ranges Projections'
      },
      {
        id: 'cpp-m9-q4',
        trackId: 'cpp',
        type: 'spot_the_bug',
        prompt: 'What happens when a caller invokes the `std::function<int()>` returned by `makeCounter()`?',
        codeSnippet: 'std::function<int()> makeCounter() {\n  int count = 0;\n  return [&]() { return ++count; };\n}',
        codeLanguage: 'cpp',
        options: [
          'It compiles and safely increments `count` on every call',
          'Compile error because `std::function` rejects reference-capturing lambdas',
          'Undefined behavior: `[&]` captures local variable `count` by reference, which becomes dangling as soon as `makeCounter()` returns',
          '`count` is automatically promoted to static storage duration'
        ],
        correctOptionIndex: 2,
        explanation: 'A closure outliving its enclosing stack frame must capture by value (e.g., `[count = 0]() mutable { return ++count; }`), never by reference `[&]`.',
        skillCategory: 'Lambda Capture Lifetimes'
      },
      {
        id: 'cpp-m9-q5',
        trackId: 'cpp',
        type: 'output_prediction',
        prompt: 'What string does this C++20 `std::format` expression produce?',
        codeSnippet: 'std::string s = std::format("{1}:{0:04x}", 26, "id");\nstd::cout << s;',
        codeLanguage: 'cpp',
        options: ['26:id', 'id:001a', 'id:0x1a', '001a:id'],
        correctOptionIndex: 1,
        explanation: '`{1}` selects argument index 1 (`"id"`), and `{0:04x}` formats argument index 0 (`26`, which is `0x1a` in hex) zero-padded to width 4 in lowercase hex without `0x`: `id:001a`.',
        skillCategory: 'std::format (C++20)'
      }
    ]
  },

  // MODULE 10: Concurrency, Multithreading & Coroutines
  {
    id: 'cpp-mod-10-quiz',
    trackId: 'cpp',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 10: Concurrency, Multithreading & Coroutines',
    title: 'Module 10 Assessment: Concurrency, Multithreading & Coroutines',
    subtitle: 'Check std::jthread, std::scoped_lock, condition_variable spurious wakeups, latch vs barrier, and coroutines',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'cpp-m10-q1',
        trackId: 'cpp',
        type: 'conceptual',
        prompt: 'What two major improvements does C++20’s `std::jthread` provide over `std::thread`?',
        codeLanguage: 'cpp',
        options: [
          'It runs coroutines without a promise type and eliminates all data races automatically',
          'It pins threads to specific CPU cores and replaces `std::mutex`',
          'Its destructor automatically requests stop and calls `join()` (avoiding `std::terminate` on scope exit), and it provides integrated `std::stop_token` cooperative cancellation',
          'It allocates thread stacks inside `std::pmr` arenas'
        ],
        correctOptionIndex: 2,
        explanation: '`std::jthread` is an RAII joining thread that automatically cancels and joins in `~jthread()`, preventing `std::terminate()` crashes when exceptions unwind a scope.',
        skillCategory: 'std::jthread & stop_token'
      },
      {
        id: 'cpp-m10-q2',
        trackId: 'cpp',
        type: 'spot_the_bug',
        prompt: 'What concurrency hazard does this two-thread locking pattern create, and which C++17/20 RAII wrapper fixes it in one line?',
        codeSnippet: '// Thread A:                         // Thread B:\nstd::lock_guard<std::mutex> g1(m1);  std::lock_guard<std::mutex> g1(m2);\nstd::lock_guard<std::mutex> g2(m2);  std::lock_guard<std::mutex> g2(m1);',
        codeLanguage: 'cpp',
        options: [
          'AB-BA deadlock; replace both guards with `std::scoped_lock lock(m1, m2);` which uses a deadlock-avoidance locking algorithm',
          'Priority inversion; replace with `std::unique_lock` without locking',
          'False sharing; mark both mutexes `inline`',
          'Compile error because a single thread cannot hold two `lock_guard` objects'
        ],
        correctOptionIndex: 0,
        explanation: 'Acquiring `m1` then `m2` in one thread and `m2` then `m1` in another risks permanent AB-BA deadlock. `std::scoped_lock` acquires multiple mutexes simultaneously without deadlock.',
        skillCategory: 'Deadlock & std::scoped_lock'
      },
      {
        id: 'cpp-m10-q3',
        trackId: 'cpp',
        type: 'spot_the_bug',
        prompt: 'Why is calling `cv.wait(lk);` without a predicate or `while` loop a classic concurrency bug?',
        codeSnippet: 'std::unique_lock<std::mutex> lk(mtx);\ncv.wait(lk); // wait until ready == true\nprocess(sharedQueue);',
        codeLanguage: 'cpp',
        options: [
          '`cv.wait` requires `std::lock_guard` rather than `std::unique_lock`',
          '`cv.wait` unlocks the mutex permanently and never re-acquires it',
          '`cv.wait` throws `std::system_error` unless a timeout is supplied',
          '`condition_variable::wait` is subject to spurious wakeups (and lost wakeups if `ready` was already true before waiting); always use `cv.wait(lk, [&]{ return ready; });`'
        ],
        correctOptionIndex: 3,
        explanation: 'OS condition variables may wake spuriously without a notification, and notifications before `wait()` are not queued. Passing a predicate loop guarantees `ready` holds upon return.',
        skillCategory: 'std::condition_variable'
      },
      {
        id: 'cpp-m10-q4',
        trackId: 'cpp',
        type: 'conceptual',
        prompt: 'How does `std::barrier` differ from `std::latch` in C++20?',
        codeLanguage: 'cpp',
        options: [
          '`std::latch` is blocking while `std::barrier` spins on an atomic flag',
          '`std::latch` is a single-use countdown synchronization point, whereas `std::barrier` is reusable across multiple phases and can execute a completion function when all threads arrive',
          '`std::barrier` only works with `std::jthread`, whereas `std::latch` requires `std::async`',
          '`std::latch` can count up and down, while `std::barrier` only counts to 1'
        ],
        correctOptionIndex: 1,
        explanation: 'Once a `std::latch` counter reaches zero it stays permanently open. `std::barrier` resets for the next phase after invoking its optional completion callback.',
        skillCategory: 'std::latch & std::barrier'
      },
      {
        id: 'cpp-m10-q5',
        trackId: 'cpp',
        type: 'conceptual',
        prompt: 'In C++20, what turns a function into a **coroutine**, and what does `co_yield expr;` do?',
        codeLanguage: 'cpp',
        options: [
          'Adding a `coroutine` keyword to the signature; `co_yield` terminates the coroutine immediately',
          'Returning `std::future<T>`; `co_yield` spawns a new OS thread for `expr`',
          'Using `co_await`, `co_yield`, or `co_return` in its body; `co_yield expr;` passes `expr` to `promise_type::yield_value` and suspends execution with its frame preserved for resumption',
          'Inheriting from `std::coroutine_handle<>`; `co_yield` blocks the OS thread until notified'
        ],
        correctOptionIndex: 2,
        explanation: 'Presence of `co_await`, `co_yield`, or `co_return` makes a function a coroutine. `co_yield expr;` is syntactic sugar for `co_await promise.yield_value(expr);`, suspending the coroutine until resumed.',
        skillCategory: 'C++20 Coroutines'
      }
    ]
  },

  // -------------------------------------------------------------
  // C++ FINAL CERTIFICATION EXAM (20 QUESTIONS SERVED BY SERVER)
  // -------------------------------------------------------------
  {
    id: 'cpp-final-exam',
    trackId: 'cpp',
    kind: 'final_exam',
    title: 'Modern C++20 Systems Engineering: Final Certification Exam',
    subtitle: 'Comprehensive 20-question proctored evaluation of memory layout, RAII, move semantics, smart pointers, templates, concepts, STL, ranges, and concurrency',
    passingScorePercent: 70,
    xpReward: 350,
    timeLimitSeconds: 720,
    questions: []
  }
];

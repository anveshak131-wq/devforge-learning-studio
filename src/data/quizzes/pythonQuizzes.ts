import { CourseQuiz } from '../../types/quiz';

export const PYTHON_QUIZZES: CourseQuiz[] = [
  // -------------------------------------------------------------
  // MODULE 1 CHECKPOINT: SYNTAX & VARIABLES (Lessons 1-10 ONLY)
  // -------------------------------------------------------------
  {
    id: 'py-mod-1-quiz',
    trackId: 'python',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 1: Syntax & Variables',
    moduleIndex: 0,
    title: 'Checkpoint 1: Syntax & Variables',
    subtitle: 'Covers printing, variables, comments, basic data types, type(), casting, and snake_case',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'py-q1-1',
        type: 'output_prediction',
        prompt: 'What will be printed when this Python code runs?',
        codeLanguage: 'python',
        codeSnippet: 'score = 50\n# score = 100\nscore = 75\nprint(score)',
        options: ['50', '100', '75', 'SyntaxError'],
        correctOptionIndex: 2,
        explanation:
          'Lines starting with # are comments and are ignored by Python. The variable score starts at 50, skips the comment, and is updated to 75 before print(score) runs.',
        skillCategory: 'Variables & Comments',
      },
      {
        id: 'py-q1-2',
        type: 'spot_the_bug',
        prompt: 'Why does running this code cause an error in Python?',
        codeLanguage: 'python',
        codeSnippet: 'points = 42\nmsg = "Score: " + points\nprint(msg)',
        options: [
          'String variables cannot use double quotes',
          'Python cannot join a str and an int with + unless you convert points using str(points)',
          'The variable name msg is invalid in Python',
          'print() only accepts integer values',
        ],
        correctOptionIndex: 1,
        explanation:
          'Using + between text (str) and a whole number (int) raises a TypeError. You must convert the integer first with str(points).',
        skillCategory: 'Strings & Type Casting',
      },
      {
        id: 'py-q1-3',
        type: 'output_prediction',
        prompt: 'What does this type casting code print?',
        codeLanguage: 'python',
        codeSnippet: 'raw_age = "20"\nage_num = int(raw_age)\nprint(type(age_num))',
        options: ["<class 'str'>", "<class 'int'>", "<class 'float'>", '20'],
        correctOptionIndex: 1,
        explanation:
          'int("20") converts the string "20" into a whole integer 20, so type(age_num) outputs <class \'int\'>.',
        skillCategory: 'type() & int()',
      },
      {
        id: 'py-q1-4',
        type: 'conceptual',
        prompt: 'Which boolean assignment follows valid Python syntax?',
        codeLanguage: 'python',
        options: [
          'is_ready = true',
          'is_ready = TRUE',
          'is_ready = True',
          'is_ready = "True"',
        ],
        correctOptionIndex: 2,
        explanation:
          'In Python, boolean keywords must be capitalized as True or False. Wrapping "True" in quotes makes it a string, and lowercase true causes a NameError.',
        skillCategory: 'Booleans',
      },
      {
        id: 'py-q1-5',
        type: 'conceptual',
        prompt: 'Which variable name follows Python snake_case naming rules?',
        codeLanguage: 'python',
        options: [
          'playerScoreTotal',
          'player_score_total',
          '2player_score',
          'player-score-total',
        ],
        correctOptionIndex: 1,
        explanation:
          'Python snake_case uses lowercase letters separated by underscores (_). Variable names cannot start with digits or contain hyphens (-).',
        skillCategory: 'snake_case Conventions',
      },
    ],
  },

  // -------------------------------------------------------------
  // MODULE 2 CHECKPOINT: OPERATORS & MATH (Lessons 1-20 ONLY)
  // -------------------------------------------------------------
  {
    id: 'py-mod-2-quiz',
    trackId: 'python',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 2: Operators & Math',
    moduleIndex: 1,
    title: 'Checkpoint 2: Operators & Math',
    subtitle: 'Covers arithmetic, //, %, **, +=, comparisons, logical operators, round(), and abs()',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'py-q2-1',
        type: 'output_prediction',
        prompt: 'What will be printed when this division code executes?',
        codeLanguage: 'python',
        codeSnippet: 'x = 10\ny = 3\nprint(x // y, x % y)',
        options: ['3.33 1', '3 1', '3 3', '3.0 1'],
        correctOptionIndex: 1,
        explanation:
          'In Python, // performs floor division (10 // 3 = 3), while % returns the modulo remainder (10 % 3 = 1).',
        skillCategory: 'Floor Division & Modulo',
      },
      {
        id: 'py-q2-2',
        type: 'output_prediction',
        prompt: 'What does this code print using exponents and in-place updates?',
        codeLanguage: 'python',
        codeSnippet: 'coins = 2 ** 3\ncoins += 12\nprint(coins)',
        options: ['18', '20', '14', '64'],
        correctOptionIndex: 1,
        explanation:
          '2 ** 3 evaluates to 8 (2 to the power of 3). Then coins += 12 adds 12 in place, producing 20.',
        skillCategory: 'Exponentiation & Assignment',
      },
      {
        id: 'py-q2-3',
        type: 'output_prediction',
        prompt: 'What boolean result does this logical expression print?',
        codeLanguage: 'python',
        codeSnippet: 'has_ticket = True\nis_vip = False\ncan_enter = has_ticket and not is_vip\nprint(can_enter)',
        options: ['True', 'False', 'None', 'SyntaxError'],
        correctOptionIndex: 0,
        explanation:
          'not is_vip becomes True because is_vip is False. Since both sides of and are True, can_enter evaluates to True.',
        skillCategory: 'Logical Operators',
      },
      {
        id: 'py-q2-4',
        type: 'output_prediction',
        prompt: 'What is printed by round() and abs() below?',
        codeLanguage: 'python',
        codeSnippet: 'temp_diff = abs(-14)\nrounded_val = round(4.678, 1)\nprint(temp_diff, rounded_val)',
        options: ['-14 4.7', '14 4.6', '14 4.7', '14 5'],
        correctOptionIndex: 2,
        explanation:
          'abs(-14) returns the positive distance 14. round(4.678, 1) rounds to 1 decimal place, yielding 4.7.',
        skillCategory: 'round() & abs()',
      },
      {
        id: 'py-q2-5',
        type: 'conceptual',
        prompt: 'What is the difference between = and == in Python?',
        codeLanguage: 'python',
        options: [
          '= checks equality and == assigns a value',
          '= assigns a value to a variable, while == compares two values for equality',
          'Both assign values identically',
          '== only works on strings',
        ],
        correctOptionIndex: 1,
        explanation:
          'A single = stores a value into a variable. Double == is a comparison operator that returns True or False.',
        skillCategory: 'Comparison Operators',
      },
    ],
  },

  // -------------------------------------------------------------
  // MODULE 3 CHECKPOINT: STRING POWER & FORMATTING (Lessons 1-30 ONLY)
  // -------------------------------------------------------------
  {
    id: 'py-mod-3-quiz',
    trackId: 'python',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 3: String Power & Formatting',
    moduleIndex: 2,
    title: 'Checkpoint 3: String Power & Formatting',
    subtitle: 'Covers len(), f-strings, casing, strip(), replace(), split(), join(), and slicing',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'py-q3-1',
        type: 'output_prediction',
        prompt: 'What does this string slicing expression output?',
        codeLanguage: 'python',
        codeSnippet: 'text = "DevForge"\nprint(text[1:6:2])',
        options: ['"evF"', 'eFr', 'eFrg', 'dFg'],
        correctOptionIndex: 1,
        explanation:
          'Slicing [start:stop:step] starts at index 1 ("e"), steps by 2 through index 3 ("F") and index 5 ("r"), and stops before index 6, printing eFr.',
        skillCategory: 'String Slicing',
      },
      {
        id: 'py-q3-2',
        type: 'output_prediction',
        prompt: 'What will be printed after cleaning and transforming this string?',
        codeLanguage: 'python',
        codeSnippet: 'raw = "  python  "\nclean = raw.strip().upper()\nprint(clean, len(clean))',
        options: ['PYTHON 10', 'PYTHON 6', '  PYTHON   10', 'python 6'],
        correctOptionIndex: 1,
        explanation:
          '.strip() removes leading and trailing spaces ("python"), .upper() converts it to "PYTHON", and len("PYTHON") returns 6.',
        skillCategory: 'strip(), upper() & len()',
      },
      {
        id: 'py-q3-3',
        type: 'output_prediction',
        prompt: 'What does this f-string print?',
        codeLanguage: 'python',
        codeSnippet: 'user = "Ada"\nxp = 250\nprint(f"{user} has {xp} XP")',
        options: ['{user} has {xp} XP', 'Ada has 250 XP', 'Ada + 250 XP', 'TypeError'],
        correctOptionIndex: 1,
        explanation:
          'An f-string prefixed with f"..." inserts the values of expressions inside curly braces {}, including integers, without manual str() calls.',
        skillCategory: 'f-strings',
      },
      {
        id: 'py-q3-4',
        type: 'output_prediction',
        prompt: 'What is printed when chaining .split() and "-".join()?',
        codeLanguage: 'python',
        codeSnippet: 'tags = "py sql web".split(" ")\nslug = "-".join(tags)\nprint(slug)',
        options: ['pysqlweb', 'py-sql-web', '["py", "sql", "web"]', 'py - sql - web'],
        correctOptionIndex: 1,
        explanation:
          '.split(" ") breaks the text on spaces into ["py", "sql", "web"], and "-".join(...) stitches those parts back together with hyphens.',
        skillCategory: 'split() & join()',
      },
      {
        id: 'py-q3-5',
        type: 'output_prediction',
        prompt: 'What does negative indexing return on this string?',
        codeLanguage: 'python',
        codeSnippet: 'lang = "Python"\nprint(lang[-1], "py" in lang.lower())',
        options: ['n True', 'P True', 'n False', 'o True'],
        correctOptionIndex: 0,
        explanation:
          'Index -1 accesses the last character ("n"). lang.lower() becomes "python", and "py" in "python" is True.',
        skillCategory: 'Negative Indexing & in',
      },
    ],
  },

  // -------------------------------------------------------------
  // MODULE 4 CHECKPOINT: CONTROL FLOW & LOGIC (Lessons 1-40 ONLY)
  // -------------------------------------------------------------
  {
    id: 'py-mod-4-quiz',
    trackId: 'python',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 4: Control Flow & Logic',
    moduleIndex: 3,
    title: 'Checkpoint 4: Control Flow & Logic',
    subtitle: 'Covers if/elif/else, truthy/falsy values, ternary, chained comparisons, is vs ==, pass',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'py-q4-1',
        type: 'output_prediction',
        prompt: 'Which branch executes in this elif chain?',
        codeLanguage: 'python',
        codeSnippet: 'score = 84\nif score >= 90:\n    grade = "A"\nelif score >= 80:\n    grade = "B"\nelse:\n    grade = "C"\nprint(grade)',
        options: ['A', 'B', 'C', 'AB'],
        correctOptionIndex: 1,
        explanation:
          'score >= 90 is False, so Python checks elif score >= 80 (True), sets grade = "B", and skips the else block.',
        skillCategory: 'if / elif / else',
      },
      {
        id: 'py-q4-2',
        type: 'conceptual',
        prompt: 'Which value is considered FALSY in a Python if condition?',
        codeLanguage: 'python',
        options: ['"False"', '-1', '"" (empty string)', '"0"'],
        correctOptionIndex: 2,
        explanation:
          'Empty strings "", 0, 0.0, False, and None are falsy in Python. Any non-empty string (even "False" or "0") and non-zero numbers are truthy.',
        skillCategory: 'Truthy & Falsy Values',
      },
      {
        id: 'py-q4-3',
        type: 'output_prediction',
        prompt: 'What does this one-line ternary expression print?',
        codeLanguage: 'python',
        codeSnippet: 'age = 17\nstatus = "Adult" if age >= 18 else "Minor"\nprint(status)',
        options: ['Adult', 'Minor', 'True', 'False'],
        correctOptionIndex: 1,
        explanation:
          'Since age >= 18 evaluates to False, the conditional expression picks the else branch ("Minor").',
        skillCategory: 'Ternary Expressions',
      },
      {
        id: 'py-q4-4',
        type: 'output_prediction',
        prompt: 'What is printed by this chained comparison?',
        codeLanguage: 'python',
        codeSnippet: 'temp = 24\nin_range = 18 <= temp <= 26\nprint(in_range)',
        options: ['True', 'False', '24', 'SyntaxError'],
        correctOptionIndex: 0,
        explanation:
          'Python supports chained comparisons: 18 <= temp <= 26 means (18 <= temp) and (temp <= 26), which is True for temp = 24.',
        skillCategory: 'Chained Comparisons',
      },
      {
        id: 'py-q4-5',
        type: 'conceptual',
        prompt: 'What is the purpose of the pass statement inside an empty if block?',
        codeLanguage: 'python',
        codeSnippet: 'if is_maintenance:\n    pass',
        options: [
          'It immediately exits the entire program',
          'It acts as a valid do-nothing placeholder so Python does not raise an IndentationError',
          'It converts a condition into True',
          'It prints "pass" to the console',
        ],
        correctOptionIndex: 1,
        explanation:
          'Python blocks cannot be empty. Writing pass satisfies indentation syntax cleanly when you plan to fill in code later.',
        skillCategory: 'pass & Code Stubs',
      },
    ],
  },

  // -------------------------------------------------------------
  // MODULE 5 CHECKPOINT: LOOPS & ITERATION (Lessons 1-50 ONLY)
  // -------------------------------------------------------------
  {
    id: 'py-mod-5-quiz',
    trackId: 'python',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 5: Loops & Iteration',
    moduleIndex: 4,
    title: 'Checkpoint 5: Loops & Iteration',
    subtitle: 'Covers for loops, range(), while, break, continue, enumerate(), accumulators, and nested loops',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'py-q5-1',
        type: 'output_prediction',
        prompt: 'What numbers are summed in this accumulator loop?',
        codeLanguage: 'python',
        codeSnippet: 'total = 0\nfor n in range(1, 6, 2):\n    total += n\nprint(total)',
        options: ['9', '15', '6', '10'],
        correctOptionIndex: 0,
        explanation:
          'range(1, 6, 2) yields 1, 3, and 5 (stopping before 6). Adding them together produces 1 + 3 + 5 = 9.',
        skillCategory: 'range() & Accumulators',
      },
      {
        id: 'py-q5-2',
        type: 'output_prediction',
        prompt: 'What does this loop print when using continue and break?',
        codeLanguage: 'python',
        codeSnippet: 'out = ""\nfor n in range(1, 6):\n    if n == 2:\n        continue\n    if n == 5:\n        break\n    out += str(n)\nprint(out)',
        options: ['1234', '134', '1345', '12345'],
        correctOptionIndex: 1,
        explanation:
          'When n == 2, continue skips adding "2". When n == 5, break exits the loop early. So out becomes "134".',
        skillCategory: 'break & continue',
      },
      {
        id: 'py-q5-3',
        type: 'output_prediction',
        prompt: 'How many times does this while loop execute?',
        codeLanguage: 'python',
        codeSnippet: 'count = 3\nwhile count > 0:\n    count -= 1\nprint(count)',
        options: ['Prints 0 after 3 iterations', 'Prints 1 after 2 iterations', 'Infinite loop', 'Prints -1'],
        correctOptionIndex: 0,
        explanation:
          'count steps 3 -> 2 -> 1 -> 0. Once count is 0, count > 0 is False and the loop stops, printing 0.',
        skillCategory: 'while Loops',
      },
      {
        id: 'py-q5-4',
        type: 'output_prediction',
        prompt: 'What does enumerate() provide during iteration over a string?',
        codeLanguage: 'python',
        codeSnippet: 'res = ""\nfor idx, ch in enumerate("ABC"):\n    res += f"{idx}{ch}"\nprint(res)',
        options: ['ABC', '0A1B2C', '1A2B3C', 'A0B1C2'],
        correctOptionIndex: 1,
        explanation:
          'enumerate("ABC") pairs each 0-based index with its character: (0, "A"), (1, "B"), (2, "C"), forming "0A1B2C".',
        skillCategory: 'enumerate()',
      },
      {
        id: 'py-q5-5',
        type: 'output_prediction',
        prompt: 'What is printed by this nested loop counter?',
        codeLanguage: 'python',
        codeSnippet: 'hits = 0\nfor i in range(3):\n    for j in range(2):\n        hits += 1\nprint(hits)',
        options: ['5', '6', '3', '2'],
        correctOptionIndex: 1,
        explanation:
          'The outer loop runs 3 times and the inner loop runs 2 times per outer step, so hits increments 3 * 2 = 6 times.',
        skillCategory: 'Nested Loops',
      },
    ],
  },

  // -------------------------------------------------------------
  // MODULE 6 CHECKPOINT: FUNCTIONS & MODULAR CODE (Lessons 1-62 ONLY)
  // -------------------------------------------------------------
  {
    id: 'py-mod-6-quiz',
    trackId: 'python',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 6: Functions & Modular Code',
    moduleIndex: 5,
    title: 'Checkpoint 6: Functions & Modular Code',
    subtitle: 'Covers def, return, default/keyword arguments, scope, docstrings, lambda, and recursion',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'py-q6-1',
        type: 'output_prediction',
        prompt: 'What does this function with a default parameter return?',
        codeLanguage: 'python',
        codeSnippet: 'def greet(name, role="Member"):\n    return f"{role}: {name}"\n\nprint(greet("Nova"))',
        options: ['Member: Nova', 'Nova: Member', 'None', 'TypeError'],
        correctOptionIndex: 0,
        explanation:
          'When role is omitted, Python uses the default parameter value "Member", returning "Member: Nova".',
        skillCategory: 'Default Arguments',
      },
      {
        id: 'py-q6-2',
        type: 'spot_the_bug',
        prompt: 'What does calling total = show_sum(3, 4) store in total?',
        codeLanguage: 'python',
        codeSnippet: 'def show_sum(a, b):\n    print(a + b)\n\ntotal = show_sum(3, 4)\nprint(total)',
        options: [
          '7 followed by 7',
          '7 followed by None because there is no return statement',
          'None followed by 7',
          'Raises NameError',
        ],
        correctOptionIndex: 1,
        explanation:
          'print() only displays output on screen; without return, a Python function implicitly returns None.',
        skillCategory: 'return vs print',
      },
      {
        id: 'py-q6-3',
        type: 'output_prediction',
        prompt: 'What is printed when using a local variable inside a function?',
        codeLanguage: 'python',
        codeSnippet: 'x = 10\ndef bump():\n    x = 25\n    return x\n\ny = bump()\nprint(x, y)',
        options: ['25 25', '10 25', '25 10', 'UnboundLocalError'],
        correctOptionIndex: 1,
        explanation:
          'Assigning x = 25 inside bump() creates a local variable without modifying the global x = 10.',
        skillCategory: 'Variable Scope',
      },
      {
        id: 'py-q6-4',
        type: 'output_prediction',
        prompt: 'What does passing a lambda function into a higher-order function print?',
        codeLanguage: 'python',
        codeSnippet: 'def apply_twice(fn, val):\n    return fn(fn(val))\n\nprint(apply_twice(lambda n: n + 3, 4))',
        options: ['7', '10', '12', 'TypeError'],
        correctOptionIndex: 1,
        explanation:
          'The lambda adds 3. Calling it twice on 4 evaluates (4 + 3) + 3 = 10.',
        skillCategory: 'lambda & Higher-Order Functions',
      },
      {
        id: 'py-q6-5',
        type: 'output_prediction',
        prompt: 'What does this recursive countdown function return?',
        codeLanguage: 'python',
        codeSnippet: 'def sum_down(n):\n    if n <= 0:\n        return 0\n    return n + sum_down(n - 1)\n\nprint(sum_down(3))',
        options: ['3', '6', '0', 'RecursionError'],
        correctOptionIndex: 1,
        explanation:
          'sum_down(3) returns 3 + sum_down(2) -> 3 + 2 + sum_down(1) -> 3 + 2 + 1 + 0 = 6.',
        skillCategory: 'Recursion',
      },
    ],
  },

  // -------------------------------------------------------------
  // MODULE 7 CHECKPOINT: LISTS & SEQUENCES (Lessons 1-74 ONLY)
  // -------------------------------------------------------------
  {
    id: 'py-mod-7-quiz',
    trackId: 'python',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 7: Lists & Sequences',
    moduleIndex: 6,
    title: 'Checkpoint 7: Lists & Sequences',
    subtitle: 'Covers list indexing, append/pop, slicing, sum/min/max, sorted vs .sort, count/index/insert',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'py-q7-1',
        type: 'output_prediction',
        prompt: 'What is printed after mutating a shared list reference?',
        codeLanguage: 'python',
        codeSnippet: 'a = [10, 20, 30]\nb = a\nb.append(40)\nprint(len(a), a[-1])',
        options: ['3 30', '4 40', '4 30', 'TypeError'],
        correctOptionIndex: 1,
        explanation:
          'b = a points both variables to the same list in memory. Appending 40 via b updates a as well, so len(a) is 4 and a[-1] is 40.',
        skillCategory: 'List References & Indexing',
      },
      {
        id: 'py-q7-2',
        type: 'output_prediction',
        prompt: 'What is the output of sorted() compared to .sort()?',
        codeLanguage: 'python',
        codeSnippet: 'nums = [3, 1, 2]\nout = sorted(nums)\nprint(nums[0], out[0])',
        options: ['1 1', '3 1', '3 3', '1 3'],
        correctOptionIndex: 1,
        explanation:
          'sorted(nums) returns a new sorted list without mutating nums, so nums[0] stays 3 while out[0] is 1.',
        skillCategory: 'sorted() vs .sort()',
      },
      {
        id: 'py-q7-3',
        type: 'output_prediction',
        prompt: 'What does .pop() remove and return below?',
        codeLanguage: 'python',
        codeSnippet: 'items = ["a", "b", "c"]\nlast = items.pop()\nprint(last, len(items))',
        options: ['a 2', 'c 2', 'c 3', 'None 2'],
        correctOptionIndex: 1,
        explanation:
          '.pop() with no index removes and returns the final element ("c"), leaving 2 items in the list.',
        skillCategory: 'append() & pop()',
      },
      {
        id: 'py-q7-4',
        type: 'output_prediction',
        prompt: 'What does list slicing [::-1] and sum() compute here?',
        codeLanguage: 'python',
        codeSnippet: 'vals = [5, 10, 15, 20]\nrev = vals[::-1]\nprint(rev[0], sum(vals))',
        options: ['5 50', '20 50', '20 4', '15 30'],
        correctOptionIndex: 1,
        explanation:
          'vals[::-1] produces a reversed copy starting at 20, and sum(vals) totals 5 + 10 + 15 + 20 = 50.',
        skillCategory: 'Slicing & sum()',
      },
      {
        id: 'py-q7-5',
        type: 'output_prediction',
        prompt: 'What happens after .insert() and .count() run?',
        codeLanguage: 'python',
        codeSnippet: 'tags = ["py", "js"]\ntags.insert(1, "py")\nprint(tags.count("py"), tags[1])',
        options: ['1 js', '2 py', '2 js', '1 py'],
        correctOptionIndex: 1,
        explanation:
          'tags.insert(1, "py") places "py" at index 1 (shifting "js" to index 2), making tags.count("py") equal to 2.',
        skillCategory: 'insert() & count()',
      },
    ],
  },

  // -------------------------------------------------------------
  // MODULE 8 CHECKPOINT: DICTIONARIES (Lessons 1-84 ONLY)
  // -------------------------------------------------------------
  {
    id: 'py-mod-8-quiz',
    trackId: 'python',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 8: Dictionaries & Key-Value Stores',
    moduleIndex: 7,
    title: 'Checkpoint 8: Dictionaries & Key-Value Stores',
    subtitle: 'Covers dict lookup, .get(), del/pop, .keys()/.values()/.items(), nested dicts, and .update()',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'py-q8-1',
        type: 'output_prediction',
        prompt: 'What does dict.get() return for missing vs existing keys?',
        codeLanguage: 'python',
        codeSnippet: 'cfg = {"port": 8080}\nprint(cfg.get("host", "localhost"), cfg.get("port", 80))',
        options: ['localhost 8080', 'None 8080', 'localhost 80', 'KeyError'],
        correctOptionIndex: 0,
        explanation:
          '.get(key, default) returns the default value ("localhost") when a key is missing, and the stored value (8080) when the key exists.',
        skillCategory: 'Safe Access with .get()',
      },
      {
        id: 'py-q8-2',
        type: 'output_prediction',
        prompt: 'What is printed after .update() merges two dictionaries?',
        codeLanguage: 'python',
        codeSnippet: 'user = {"name": "Alex", "tier": 1}\nuser.update({"tier": 2, "vip": True})\nprint(user["tier"], "vip" in user)',
        options: ['1 True', '2 True', '2 False', 'KeyError'],
        correctOptionIndex: 1,
        explanation:
          '.update() overwrites matching keys ("tier" becomes 2) and inserts new keys ("vip": True).',
        skillCategory: '.update() & in',
      },
      {
        id: 'py-q8-3',
        type: 'output_prediction',
        prompt: 'What does summing .values() produce after deleting a key?',
        codeLanguage: 'python',
        codeSnippet: 'cart = {"book": 20, "pen": 5, "bag": 50}\ndel cart["pen"]\nprint(sum(cart.values()))',
        options: ['75', '70', '2', 'KeyError'],
        correctOptionIndex: 1,
        explanation:
          'del cart["pen"] removes the "pen": 5 entry. The remaining values are 20 and 50, whose sum is 70.',
        skillCategory: 'del & .values()',
      },
      {
        id: 'py-q8-4',
        type: 'output_prediction',
        prompt: 'How do you access a nested dictionary value below?',
        codeLanguage: 'python',
        codeSnippet: 'profile = {"account": {"email": "dev@io"}}\nprint(profile["account"]["email"])',
        options: ['dev@io', '{"email": "dev@io"}', 'account', 'KeyError'],
        correctOptionIndex: 0,
        explanation:
          'Chained bracket lookups first fetch the inner dictionary at "account" and then read its "email" key.',
        skillCategory: 'Nested Dictionaries',
      },
      {
        id: 'py-q8-5',
        type: 'output_prediction',
        prompt: 'What does iterating .items() add up here?',
        codeLanguage: 'python',
        codeSnippet: 'scores = {"a": 10, "b": 20}\ntotal = 0\nfor k, v in scores.items():\n    if k == "b":\n        total += v\nprint(total)',
        options: ['30', '20', '10', '0'],
        correctOptionIndex: 1,
        explanation:
          '.items() yields key-value pairs; only key "b" matches the if check, adding its value 20.',
        skillCategory: '.items() Iteration',
      },
    ],
  },

  // -------------------------------------------------------------
  // MODULE 9 CHECKPOINT: SETS & TUPLES (Lessons 1-92 ONLY)
  // -------------------------------------------------------------
  {
    id: 'py-mod-9-quiz',
    trackId: 'python',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 9: Sets & Tuples',
    moduleIndex: 8,
    title: 'Checkpoint 9: Sets & Tuples',
    subtitle: 'Covers tuple immutability & unpacking, set(), .add/.discard, |, &, -, and deduplication',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'py-q9-1',
        type: 'output_prediction',
        prompt: 'What values do a and b hold after tuple unpacking?',
        codeLanguage: 'python',
        codeSnippet: 'a, b = 5, 10\na, b = b, a + b\nprint(a, b)',
        options: ['10 15', '10 20', '5 15', '15 10'],
        correctOptionIndex: 0,
        explanation:
          'Python evaluates the entire right-hand tuple first (10, 15) and then unpacks those values into a and b simultaneously.',
        skillCategory: 'Tuple Unpacking',
      },
      {
        id: 'py-q9-2',
        type: 'spot_the_bug',
        prompt: 'Why does adding a Python list inside a set raise a TypeError?',
        codeLanguage: 'python',
        codeSnippet: 's = set()\ns.add([1, 2])',
        options: [
          'Sets only accept strings',
          'Lists are mutable and therefore unhashable',
          'Sets can only hold 1 item',
          '.add() only accepts dictionaries',
        ],
        correctOptionIndex: 1,
        explanation:
          'Set items must be hashable so Python can hash them for O(1) lookups. Mutable lists are unhashable (tuples are hashable).',
        skillCategory: 'Hashability & Sets',
      },
      {
        id: 'py-q9-3',
        type: 'output_prediction',
        prompt: 'What does this set union and intersection expression return?',
        codeLanguage: 'python',
        codeSnippet: 's1 = {1, 2, 3}\ns2 = {2, 3, 4}\nprint(sorted(list((s1 | s2) - (s1 & s2))))',
        options: ['[2, 3]', '[1, 4]', '[1, 2, 3, 4]', '[]'],
        correctOptionIndex: 1,
        explanation:
          's1 | s2 is {1, 2, 3, 4} and s1 & s2 is {2, 3}. Subtracting the intersection leaves {1, 4}, sorted as [1, 4].',
        skillCategory: 'Union, Intersection & Difference',
      },
      {
        id: 'py-q9-4',
        type: 'output_prediction',
        prompt: 'What is printed when deduplicating a list with set()?',
        codeLanguage: 'python',
        codeSnippet: 'ids = [101, 102, 101, 103, 102]\nunique = list(set(ids))\nprint(len(unique))',
        options: ['5', '3', '2', 'TypeError'],
        correctOptionIndex: 1,
        explanation:
          'Converting a list into a set strips duplicate items, leaving only the 3 unique IDs (101, 102, 103).',
        skillCategory: 'Deduplication with set()',
      },
      {
        id: 'py-q9-5',
        type: 'conceptual',
        prompt: 'What happens if you try to reassign an element of a tuple like coords[0] = 99?',
        codeLanguage: 'python',
        options: [
          'The first element updates to 99',
          'Raises a TypeError because tuples are immutable',
          'Appends 99 to the end of the tuple',
          'Converts the tuple into a list automatically',
        ],
        correctOptionIndex: 1,
        explanation:
          'Tuples are immutable sequences; once created, their items cannot be reassigned in place.',
        skillCategory: 'Tuple Immutability',
      },
    ],
  },

  // -------------------------------------------------------------
  // MODULE 10 CHECKPOINT: COMPREHENSIONS (Lessons 1-98 ONLY)
  // -------------------------------------------------------------
  {
    id: 'py-mod-10-quiz',
    trackId: 'python',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 10: Comprehensions',
    moduleIndex: 9,
    title: 'Checkpoint 10: Comprehensions',
    subtitle: 'Covers list, filtered, string, dict, set, and nested flattening comprehensions',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'py-q10-1',
        type: 'output_prediction',
        prompt: 'What list does this filtered comprehension build?',
        codeLanguage: 'python',
        codeSnippet: 'nums = [1, 2, 3, 4, 5]\nres = [x * 2 for x in nums if x > 2]\nprint(res)',
        options: ['[2, 4, 6, 8, 10]', '[6, 8, 10]', '[3, 4, 5]', '[4, 6, 8, 10]'],
        correctOptionIndex: 1,
        explanation:
          'The filter if x > 2 keeps 3, 4, and 5; multiplying each by 2 yields [6, 8, 10].',
        skillCategory: 'Filtered List Comprehensions',
      },
      {
        id: 'py-q10-2',
        type: 'output_prediction',
        prompt: 'What does this dictionary comprehension evaluate to?',
        codeLanguage: 'python',
        codeSnippet: 'squares = {n: n ** 2 for n in [2, 3]}\nprint(squares[3])',
        options: ['6', '9', '4', 'KeyError'],
        correctOptionIndex: 1,
        explanation:
          'The dictionary comprehension maps 2 -> 4 and 3 -> 9, so squares[3] is 9.',
        skillCategory: 'Dictionary Comprehensions',
      },
      {
        id: 'py-q10-3',
        type: 'output_prediction',
        prompt: 'How many elements are inside this set comprehension?',
        codeLanguage: 'python',
        codeSnippet: 'lens = {len(w) for w in ["cat", "dog", "bird"]}\nprint(len(lens))',
        options: ['3', '2', '4', '10'],
        correctOptionIndex: 1,
        explanation:
          '"cat" and "dog" both have length 3, and "bird" has length 4, so the set contains {3, 4} (2 unique lengths).',
        skillCategory: 'Set Comprehensions',
      },
      {
        id: 'py-q10-4',
        type: 'output_prediction',
        prompt: 'What does this nested comprehension flatten the matrix into?',
        codeLanguage: 'python',
        codeSnippet: 'matrix = [[1, 2], [3, 4]]\nflat = [x for row in matrix for x in row]\nprint(flat)',
        options: ['[[1, 2], [3, 4]]', '[1, 2, 3, 4]', '[2, 4]', '[4, 3, 2, 1]'],
        correctOptionIndex: 1,
        explanation:
          'In nested comprehensions, the outer loop appears first (for row in matrix) and the inner loop second (for x in row), producing [1, 2, 3, 4].',
        skillCategory: 'Nested Comprehensions',
      },
      {
        id: 'py-q10-5',
        type: 'output_prediction',
        prompt: 'What string list does this comprehension produce?',
        codeLanguage: 'python',
        codeSnippet: 'words = ["py", "sql"]\nprint([w.upper() for w in words])',
        options: ['["py", "sql"]', '["PY", "SQL"]', '["Py", "Sql"]', 'PYSQL'],
        correctOptionIndex: 1,
        explanation:
          'The list comprehension calls .upper() on each word in words, creating ["PY", "SQL"].',
        skillCategory: 'String Comprehensions',
      },
    ],
  },

  // -------------------------------------------------------------
  // MODULE 11 CHECKPOINT: CLASSES & OOP (Lessons 1-105 ONLY)
  // -------------------------------------------------------------
  {
    id: 'py-mod-11-quiz',
    trackId: 'python',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 11: Classes & Object-Oriented Python',
    moduleIndex: 10,
    title: 'Checkpoint 11: Classes & OOP',
    subtitle: 'Covers class, __init__, self, methods, inheritance, super(), __str__, and _private',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'py-q11-1',
        type: 'output_prediction',
        prompt: 'What does this class with __init__ and an instance method print?',
        codeLanguage: 'python',
        codeSnippet: 'class Counter:\n    def __init__(self, start):\n        self.value = start\n    def inc(self):\n        self.value += 1\n\nc = Counter(5)\nc.inc()\nprint(c.value)',
        options: ['5', '6', '1', 'TypeError'],
        correctOptionIndex: 1,
        explanation:
          '__init__ sets self.value to 5 when c is created. Calling c.inc() mutates self.value to 6.',
        skillCategory: '__init__, self & Methods',
      },
      {
        id: 'py-q11-2',
        type: 'output_prediction',
        prompt: 'What is printed when a subclass inherits and calls super().__init__()?',
        codeLanguage: 'python',
        codeSnippet: 'class Device:\n    def __init__(self, brand):\n        self.brand = brand\n\nclass Laptop(Device):\n    def __init__(self, brand, ram):\n        super().__init__(brand)\n        self.ram = ram\n\nmac = Laptop("Apple", 16)\nprint(mac.brand, mac.ram)',
        options: ['Apple 16', '16 Apple', 'None 16', 'AttributeError'],
        correctOptionIndex: 0,
        explanation:
          'super().__init__(brand) invokes the parent Device constructor to store self.brand before Laptop stores self.ram.',
        skillCategory: 'Inheritance & super()',
      },
      {
        id: 'py-q11-3',
        type: 'conceptual',
        prompt: 'When is a class __str__(self) method automatically invoked?',
        codeLanguage: 'python',
        options: [
          'Only when deleting the object',
          'When converting the instance with str(obj) or passing it to print(obj)',
          'Only inside super()',
          'Before __init__ runs',
        ],
        correctOptionIndex: 1,
        explanation:
          '__str__ defines the human-readable string representation returned by str(obj) and printed by print(obj).',
        skillCategory: '__str__ Dunder Method',
      },
      {
        id: 'py-q11-4',
        type: 'conceptual',
        prompt: 'What does a single leading underscore (e.g., self._balance) signal in Python OOP?',
        codeLanguage: 'python',
        options: [
          'Python prevents all external reads with a SyntaxError',
          'A convention signaling the attribute is intended for internal use within the class/module',
          'It automatically encrypts the attribute',
          'It marks the variable as global',
        ],
        correctOptionIndex: 1,
        explanation:
          'Unlike strict private keywords in Java/C++, a single underscore _name is Python’s convention indicating an internal/protected attribute.',
        skillCategory: 'Privacy Conventions',
      },
      {
        id: 'py-q11-5',
        type: 'spot_the_bug',
        prompt: 'Why does calling p.greet() raise a TypeError here?',
        codeLanguage: 'python',
        codeSnippet: 'class Person:\n    def greet():\n        return "Hi"\n\np = Person()\np.greet()',
        options: [
          'Methods inside classes cannot return strings',
          'greet() is missing the self parameter, so Python passes the instance p and receives 0 expected args',
          'Person() needs arguments',
          'greet must be named __greet__',
        ],
        correctOptionIndex: 1,
        explanation:
          'Instance methods automatically receive the object instance as their first positional argument (conventionally named self).',
        skillCategory: 'self Parameter',
      },
    ],
  },

  // -------------------------------------------------------------
  // MODULE 12 CHECKPOINT: REAL-WORLD CAPSTONES (Lessons 1-110 ONLY)
  // -------------------------------------------------------------
  {
    id: 'py-mod-12-quiz',
    trackId: 'python',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 12: Real-World Capstones',
    moduleIndex: 11,
    title: 'Checkpoint 12: Real-World Capstones',
    subtitle: 'Covers applied OOP classes, frequency dicts, shopping carts, contact CRUD, and stats',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'py-q12-1',
        type: 'output_prediction',
        prompt: 'What does this word-frequency counter print?',
        codeLanguage: 'python',
        codeSnippet: 'counts = {}\nfor w in "go py go".split(" "):\n    counts[w] = counts.get(w, 0) + 1\nprint(counts["go"], counts["py"])',
        options: ['2 1', '1 1', '3 1', 'KeyError'],
        correctOptionIndex: 0,
        explanation:
          'counts.get(w, 0) + 1 safely starts unseen words at 0 and increments existing entries, yielding "go": 2 and "py": 1.',
        skillCategory: 'Frequency Dictionaries',
      },
      {
        id: 'py-q12-2',
        type: 'output_prediction',
        prompt: 'What total does this shopping cart subtotal comprehension return?',
        codeLanguage: 'python',
        codeSnippet: 'items = [{"price": 10, "qty": 2}, {"price": 5, "qty": 3}]\ntotal = sum(i["price"] * i["qty"] for i in items)\nprint(total)',
        options: ['15', '35', '30', '25'],
        correctOptionIndex: 1,
        explanation:
          '(10 * 2) + (5 * 3) = 20 + 15 = 35.',
        skillCategory: 'Cart Aggregation',
      },
      {
        id: 'py-q12-3',
        type: 'output_prediction',
        prompt: 'What value does this Temperature converter method print?',
        codeLanguage: 'python',
        codeSnippet: 'class Temp:\n    def __init__(self, c):\n        self.c = c\n    def to_f(self):\n        return (self.c * 9 / 5) + 32\n\nprint(Temp(0).to_f())',
        options: ['0.0', '32.0', '273.15', '50.0'],
        correctOptionIndex: 1,
        explanation:
          '0 * 9 / 5 + 32 = 32.0 (freezing point in Fahrenheit).',
        skillCategory: 'OOP Domain Models',
      },
      {
        id: 'py-q12-4',
        type: 'output_prediction',
        prompt: 'How does this gradebook average behave after filtering scores?',
        codeLanguage: 'python',
        codeSnippet: 'scores = [80, 90, 100]\npassing = [s for s in scores if s >= 85]\nprint(sum(passing) / len(passing))',
        options: ['90.0', '95.0', '85.0', '190'],
        correctOptionIndex: 1,
        explanation:
          'Only 90 and 100 are >= 85. Their average is (90 + 100) / 2 = 95.0.',
        skillCategory: 'Gradebook Statistics',
      },
      {
        id: 'py-q12-5',
        type: 'conceptual',
        prompt: 'Why is a dictionary preferred over a plain list for a ContactBook lookup by email?',
        codeLanguage: 'python',
        options: [
          'Dictionaries allow O(1) key lookup by email instead of scanning every item in a list',
          'Lists cannot store strings',
          'Dictionaries preserve sorted alphabetical order automatically without keys',
          'Lists raise an error when storing more than 10 objects',
        ],
        correctOptionIndex: 0,
        explanation:
          'Keying contacts by a unique identifier like email enables instant O(1) hash lookup, updates, and deletion.',
        skillCategory: 'CRUD Data Modeling',
      },
    ],
  },

  // -------------------------------------------------------------
  // MODULE 13 CHECKPOINT: FILE I/O & CONTEXT MANAGERS (Lessons 1-120 ONLY)
  // -------------------------------------------------------------
  {
    id: 'py-mod-13-quiz',
    trackId: 'python',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 13: File I/O & Context Managers',
    moduleIndex: 12,
    title: 'Checkpoint 13: File I/O & Context Managers',
    subtitle: 'Covers r/w/a modes, with blocks, JSON dumps/loads, CSV, __enter__/__exit__, and pathlib',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'py-q13-1',
        type: 'conceptual',
        prompt: 'What happens when opening an existing file with mode "w" vs mode "a"?',
        codeLanguage: 'python',
        options: [
          '"w" appends to the end; "a" erases existing content',
          '"w" truncates (overwrites) the file, whereas "a" appends new writes to the end',
          'Both modes preserve existing content and append',
          'Both modes raise FileExistsError',
        ],
        correctOptionIndex: 1,
        explanation:
          'Write mode ("w") clears the existing file contents on open, while append mode ("a") keeps existing contents and writes after them.',
        skillCategory: 'File Access Modes',
      },
      {
        id: 'py-q13-2',
        type: 'conceptual',
        prompt: 'Why is opening files with a "with open(...) as f:" block recommended?',
        codeLanguage: 'python',
        options: [
          'It automatically closes the file handle when the block exits, even if an exception occurs',
          'It doubles disk read speed',
          'It converts binary files to JSON automatically',
          'It disables file permissions checks',
        ],
        correctOptionIndex: 0,
        explanation:
          'The with statement acts as a context manager, guaranteeing __exit__ runs to close the file safely even on errors.',
        skillCategory: 'Context Managers (with)',
      },
      {
        id: 'py-q13-3',
        type: 'output_prediction',
        prompt: 'What do json.dumps() and json.loads() return here?',
        codeLanguage: 'python',
        codeSnippet: 'import json\nraw = json.dumps({"ok": True})\nparsed = json.loads(raw)\nprint(type(raw) is str, parsed["ok"])',
        options: ['True True', 'False True', 'True "True"', 'False False'],
        correctOptionIndex: 0,
        explanation:
          'json.dumps() serializes a Python dict into a JSON string (str), and json.loads() deserializes that JSON string back into a Python dict.',
        skillCategory: 'JSON Serialization',
      },
      {
        id: 'py-q13-4',
        type: 'conceptual',
        prompt: 'Which two dunder methods must a custom class implement to work as a context manager in a "with" statement?',
        codeLanguage: 'python',
        options: [
          '__init__ and __str__',
          '__enter__ and __exit__',
          '__open__ and __close__',
          '__iter__ and __next__',
        ],
        correctOptionIndex: 1,
        explanation:
          'Python’s context manager protocol calls __enter__ on entering the with block and __exit__ when leaving it.',
        skillCategory: '__enter__ & __exit__',
      },
      {
        id: 'py-q13-5',
        type: 'output_prediction',
        prompt: 'How does pathlib.Path join directory segments cleanly?',
        codeLanguage: 'python',
        codeSnippet: 'from pathlib import Path\np = Path("data") / "users.json"\nprint(p.name)',
        options: ['data', 'users.json', '.json', 'TypeError'],
        correctOptionIndex: 1,
        explanation:
          'pathlib overrides the / operator to join path segments cleanly across OSes, and p.name returns the final filename "users.json".',
        skillCategory: 'pathlib',
      },
    ],
  },

  // -------------------------------------------------------------
  // MODULE 14 CHECKPOINT: ITERATORS & GENERATORS (Lessons 1-130 ONLY)
  // -------------------------------------------------------------
  {
    id: 'py-mod-14-quiz',
    trackId: 'python',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 14: Iterators & Generators',
    moduleIndex: 13,
    title: 'Checkpoint 14: Iterators & Generators',
    subtitle: 'Covers iter()/next(), yield, generator expressions, zip(), itertools.chain, and yield from',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'py-q14-1',
        type: 'output_prediction',
        prompt: 'What does calling next() twice on this generator print?',
        codeLanguage: 'python',
        codeSnippet: 'def gen():\n    yield 10\n    yield 20\n\ng = gen()\nprint(next(g), next(g))',
        options: ['10 10', '10 20', '20 10', 'StopIteration'],
        correctOptionIndex: 1,
        explanation:
          'A generator pauses at each yield and resumes from that line on the next next() call, returning 10 then 20.',
        skillCategory: 'Generators & yield',
      },
      {
        id: 'py-q14-2',
        type: 'conceptual',
        prompt: 'Why is a generator expression (x * 2 for x in range(1_000_000)) more memory-efficient than [x * 2 for x in range(1_000_000)]?',
        codeLanguage: 'python',
        options: [
          'The generator computes items lazily one at a time instead of allocating a million-element list in RAM',
          'Generator expressions automatically compress strings',
          'Lists cannot store integers larger than 10,000',
          'Generators run on the GPU',
        ],
        correctOptionIndex: 0,
        explanation:
          'Generator expressions yield values on demand, using O(1) memory rather than storing all elements upfront.',
        skillCategory: 'Generator Expressions',
      },
      {
        id: 'py-q14-3',
        type: 'output_prediction',
        prompt: 'How does zip() behave when given sequences of unequal length?',
        codeLanguage: 'python',
        codeSnippet: 'pairs = list(zip(["a", "b", "c"], [1, 2]))\nprint(len(pairs))',
        options: ['3', '2', 'ValueError', '0'],
        correctOptionIndex: 1,
        explanation:
          'By default, zip() stops as soon as the shortest iterable is exhausted, producing 2 pairs: ("a", 1) and ("b", 2).',
        skillCategory: 'zip() Pairing',
      },
      {
        id: 'py-q14-4',
        type: 'conceptual',
        prompt: 'What exception does next(it) raise once an iterator or generator has no more items?',
        codeLanguage: 'python',
        options: ['IndexError', 'KeyError', 'StopIteration', 'EOFError'],
        correctOptionIndex: 2,
        explanation:
          'When an iterator is exhausted, calling next() raises StopIteration (which for loops catch automatically to terminate).',
        skillCategory: 'Iterator Protocol',
      },
      {
        id: 'py-q14-5',
        type: 'conceptual',
        prompt: 'What does "yield from sub_gen()" accomplish inside a Python generator?',
        codeLanguage: 'python',
        options: [
          'Delegates iteration cleanly, yielding each value produced by sub_gen() directly to the caller',
          'Terminates the outer generator immediately',
          'Converts sub_gen() into a dictionary',
          'Runs sub_gen() asynchronously in another thread',
        ],
        correctOptionIndex: 0,
        explanation:
          'yield from delegates yielding (and .send()/.close() forwarding) directly to a sub-generator without a manual for-loop.',
        skillCategory: 'yield from',
      },
    ],
  },

  // -------------------------------------------------------------
  // MODULE 15 CHECKPOINT: DECORATORS & FUNCTIONAL PYTHON (Lessons 1-140 ONLY)
  // -------------------------------------------------------------
  {
    id: 'py-mod-15-quiz',
    trackId: 'python',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 15: Decorators & Functional Python',
    moduleIndex: 14,
    title: 'Checkpoint 15: Decorators & Functional Python',
    subtitle: 'Covers closures, @decorators, @wraps, @lru_cache, map/filter/reduce, @property, and @dataclass',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'py-q15-1',
        type: 'output_prediction',
        prompt: 'What does this closure print?',
        codeLanguage: 'python',
        codeSnippet: 'def make_multiplier(n):\n    return lambda x: x * n\n\ndbl = make_multiplier(2)\nprint(dbl(10))',
        options: ['20', '10', '2', 'TypeError'],
        correctOptionIndex: 0,
        explanation:
          'The inner lambda forms a closure retaining n = 2 from its enclosing function scope, so dbl(10) computes 10 * 2 = 20.',
        skillCategory: 'Function Closures',
      },
      {
        id: 'py-q15-2',
        type: 'conceptual',
        prompt: 'Why should decorators wrap their inner wrapper function with @functools.wraps(func)?',
        codeLanguage: 'python',
        options: [
          'To preserve the original function’s __name__ and __doc__ metadata instead of overwriting them with "wrapper"',
          'To make the function run asynchronously',
          'To allow the function to mutate tuples',
          'To disable type checking',
        ],
        correctOptionIndex: 0,
        explanation:
          '@functools.wraps(func) copies __name__, __doc__, and signature metadata from the wrapped function onto the wrapper.',
        skillCategory: 'Decorators & @wraps',
      },
      {
        id: 'py-q15-3',
        type: 'output_prediction',
        prompt: 'What does combining map() and filter() evaluate to here?',
        codeLanguage: 'python',
        codeSnippet: 'nums = [1, 2, 3, 4]\nres = list(filter(lambda x: x % 2 != 0, map(lambda x: x * 2, nums)))\nprint(res)',
        options: ['[2, 4, 6, 8]', '[]', '[1, 3]', '[2, 6]'],
        correctOptionIndex: 1,
        explanation:
          'map doubles every element to [2, 4, 6, 8] (all even). filter then looks for odd numbers (x % 2 != 0), returning an empty list [].',
        skillCategory: 'map() & filter()',
      },
      {
        id: 'py-q15-4',
        type: 'conceptual',
        prompt: 'What does decorating a class with @dataclass automatically generate?',
        codeLanguage: 'python',
        options: [
          'SQL database tables on disk',
          '__init__, __repr__, and __eq__ methods based on typed class fields',
          'Async coroutines for every attribute',
          'Thread locks on all properties',
        ],
        correctOptionIndex: 1,
        explanation:
          '@dataclass removes boilerplate by auto-generating __init__, __repr__, and __eq__ from the annotated fields.',
        skillCategory: '@dataclass',
      },
      {
        id: 'py-q15-5',
        type: 'conceptual',
        prompt: 'What is the difference between @classmethod and @staticmethod?',
        codeLanguage: 'python',
        options: [
          '@classmethod receives the class (cls) as its first argument; @staticmethod receives neither self nor cls',
          '@staticmethod receives cls automatically; @classmethod receives self',
          'Both can only be called on instances, never on the class',
          'There is no difference in Python 3',
        ],
        correctOptionIndex: 0,
        explanation:
          '@classmethod binds the class itself (cls) so it can inspect class attributes or act as a factory; @staticmethod is just a plain helper namespaced under the class.',
        skillCategory: '@classmethod & @staticmethod',
      },
    ],
  },

  // -------------------------------------------------------------
  // MODULE 16 CHECKPOINT: ASYNC PYTHON & ADVANCED MASTERY (Lessons 1-150)
  // -------------------------------------------------------------
  {
    id: 'py-mod-16-quiz',
    trackId: 'python',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 16: Async Python & Advanced Mastery',
    moduleIndex: 15,
    title: 'Checkpoint 16: Async Python & Advanced Mastery',
    subtitle: 'Covers async/await, asyncio.gather(), regex (re), type hints, and systems architecture',
    passingScorePercent: 70,
    xpReward: 150,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'py-q16-1',
        type: 'conceptual',
        prompt: 'What does calling an async def coroutine function without await return?',
        codeLanguage: 'python',
        codeSnippet: 'async def fetch_data():\n    return 42\n\nres = fetch_data()',
        options: [
          '42 immediately',
          'A coroutine object that has not executed yet until awaited or scheduled on an event loop',
          'None',
          'SyntaxError',
        ],
        correctOptionIndex: 1,
        explanation:
          'Calling an async def function constructs a coroutine object; you must await it (or pass it to asyncio.run / gather) for the body to run.',
        skillCategory: 'async def & await',
      },
      {
        id: 'py-q16-2',
        type: 'conceptual',
        prompt: 'Why is asyncio.gather(task_a(), task_b()) faster for two independent 1-second I/O calls than awaiting them one after another?',
        codeLanguage: 'python',
        options: [
          'gather() schedules them concurrently on the event loop, completing both in ~1 second instead of ~2 seconds',
          'gather() deletes the network calls',
          'await runs tasks sequentially in separate OS processes',
          'gather() disables exception handling',
        ],
        correctOptionIndex: 0,
        explanation:
          'await a() followed by await b() runs them sequentially. asyncio.gather() runs awaitables concurrently on the event loop.',
        skillCategory: 'asyncio.gather()',
      },
      {
        id: 'py-q16-3',
        type: 'output_prediction',
        prompt: 'What does re.findall() return on this string?',
        codeLanguage: 'python',
        codeSnippet: 'import re\ntext = "Order #12 and #45"\nprint(re.findall(r"\\d+", text))',
        options: ['["12", "45"]', '["1", "2", "4", "5"]', '[12, 45]', '["#12", "#45"]'],
        correctOptionIndex: 0,
        explanation:
          '\\d+ matches one or more consecutive digits, returning the string matches ["12", "45"].',
        skillCategory: 'Regular Expressions (re)',
      },
      {
        id: 'py-q16-4',
        type: 'conceptual',
        prompt: 'How do Python type hints like def add(a: int, b: int) -> int behave at runtime?',
        codeLanguage: 'python',
        options: [
          'Python halts with a TypeError whenever someone passes floats at runtime',
          'Type hints document expected types for editors/linters (like mypy) without enforcing runtime type checks automatically',
          'They turn Python into C++ machine code',
          'They require importing typing for int',
        ],
        correctOptionIndex: 1,
        explanation:
          'Python type annotations are optional metadata checked by static tools and IDEs; Python itself remains dynamically typed at runtime.',
        skillCategory: 'Type Hints',
      },
      {
        id: 'py-q16-5',
        type: 'conceptual',
        prompt: 'In an API Token Bucket rate limiter, what determines whether a burst of requests succeeds?',
        codeLanguage: 'python',
        options: [
          'Whether enough tokens remain in the bucket after refilling at the configured rate up to max capacity',
          'Whether the client uses HTTP/1.0',
          'Alphabetical order of headers',
          'Whether variables use camelCase',
        ],
        correctOptionIndex: 0,
        explanation:
          'A token bucket refills at a fixed rate up to bucket capacity, allowing short bursts while capping sustained throughput.',
        skillCategory: 'Masterclass Systems',
      },
    ],
  },

  // -------------------------------------------------------------
  // PYTHON FINAL CERTIFICATION EXAM (20 QUESTIONS SERVED BY SERVER)
  // -------------------------------------------------------------
  {
    id: 'python-final-exam',
    trackId: 'python',
    kind: 'final_exam',
    title: 'Python Professional Mastery: Final Certification Exam',
    subtitle: 'Comprehensive 20-question evaluation of Python engineering skills',
    passingScorePercent: 70,
    xpReward: 300,
    timeLimitSeconds: 1200,
    questions: [],
  },
];

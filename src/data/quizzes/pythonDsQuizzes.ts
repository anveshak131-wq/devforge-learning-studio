import { CourseQuiz } from '../../types/quiz';

export const PYTHON_DS_QUIZZES: CourseQuiz[] = [
  // MODULE 1: NumPy Arrays & Dimensionality
  {
    id: 'pyds-mod-1-quiz',
    trackId: 'python-ds',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 1: NumPy Arrays & Dimensionality',
    title: 'Module 1 Assessment: NumPy Arrays & Dimensionality',
    subtitle: 'Check ndim/shape/size, dtype truncation, linspace, flatten vs ravel, and C vs Fortran memory order',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'pyds-m1-q1',
        trackId: 'python-ds',
        type: 'output_prediction',
        prompt: 'What does this NumPy dimensionality inspection snippet print?',
        codeSnippet: 'import numpy as np\na = np.arange(12).reshape(3, 2, 2)\nprint(a.ndim, a.shape, a.size)',
        codeLanguage: 'python',
        options: [
          '2 (3, 4) 12',
          '3 (3, 2, 2) 3',
          '3 (3, 2, 2) 12',
          '1 (12,) 12'
        ],
        correctOptionIndex: 2,
        explanation: '`reshape(3, 2, 2)` creates a 3D tensor (`ndim == 3`) with `shape == (3, 2, 2)` and total element count `size == 3 * 2 * 2 == 12`.',
        skillCategory: 'ndim, shape & size'
      },
      {
        id: 'pyds-m1-q2',
        trackId: 'python-ds',
        type: 'conceptual',
        prompt: 'What is the key difference between `arr.ravel()` and `arr.flatten()` when converting a 2D NumPy array to 1D?',
        codeLanguage: 'python',
        options: [
          '`ravel()` returns a memory-sharing view whenever possible, whereas `flatten()` always allocates and returns an independent copy',
          '`flatten()` modifies the original array in place, whereas `ravel()` creates a read-only tuple',
          '`ravel()` only works on float64 arrays, whereas `flatten()` works on all dtypes',
          '`flatten()` preserves 2D shape while `ravel()` removes NaN values'
        ],
        correctOptionIndex: 0,
        explanation: '`ravel()` avoids copying memory by returning a contiguous view when possible (mutating it can mutate `arr`), while `flatten()` always returns a new copy.',
        skillCategory: 'flatten vs ravel'
      },
      {
        id: 'pyds-m1-q3',
        trackId: 'python-ds',
        type: 'spot_the_bug',
        prompt: 'What happens when this code assigns a floating-point value into an integer NumPy array?',
        codeSnippet: 'import numpy as np\narr = np.zeros(3, dtype=np.int32)\narr[0] = 3.9\nprint(arr[0])',
        codeLanguage: 'python',
        options: [
          'NumPy promotes the entire array dtype to float64 and prints 3.9',
          'Python raises a TypeError because int32 cannot accept floats',
          'It rounds 3.9 to the nearest integer and prints 4',
          'NumPy keeps the fixed int32 dtype and silently truncates 3.9 to 3'
        ],
        correctOptionIndex: 3,
        explanation: 'Unlike Python lists, an `ndarray` has a fixed homogeneous `dtype`. Assigning `3.9` into an `int32` array silently truncates toward zero, storing `3`.',
        skillCategory: 'Homogeneous dtypes'
      },
      {
        id: 'pyds-m1-q4',
        trackId: 'python-ds',
        type: 'output_prediction',
        prompt: 'What array does `np.linspace(0, 1, 5)` generate?',
        codeSnippet: 'import numpy as np\nx = np.linspace(0, 1, 5)\nprint(x)',
        codeLanguage: 'python',
        options: [
          '[0.  0.2 0.4 0.6 0.8]',
          '[0.   0.25 0.5  0.75 1.  ]',
          '[0 1 2 3 4]',
          '[0.  0.2 0.4 0.6 0.8 1. ]'
        ],
        correctOptionIndex: 1,
        explanation: '`np.linspace(start, stop, num)` returns `num` evenly spaced samples **including** `stop` by default (`endpoint=True`), dividing `[0, 1]` into 4 equal intervals of `0.25`.',
        skillCategory: 'np.linspace'
      },
      {
        id: 'pyds-m1-q5',
        trackId: 'python-ds',
        type: 'conceptual',
        prompt: 'Why does iterating or summing across columns (`axis=1`) on a large C-contiguous (`order="C"`) 2D array exhibit better CPU cache locality than summing down rows (`axis=0`)?',
        codeLanguage: 'python',
        options: [
          'C-order stores each column in a separate GPU buffer',
          'C-order disables dtype checks during axis=1 operations',
          'C-order is row-major, so elements along each row sit contiguously in RAM and load into cache lines together',
          'C-order automatically sorts rows in ascending order'
        ],
        correctOptionIndex: 2,
        explanation: 'In C-order (row-major), adjacent columns within the same row occupy contiguous memory addresses, maximizing spatial cache locality during row traversals.',
        skillCategory: 'Memory Layout (C vs F)'
      }
    ]
  },

  // MODULE 2: Vectorization, Indexing & Slicing
  {
    id: 'pyds-mod-2-quiz',
    trackId: 'python-ds',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 2: Vectorization, Indexing & Slicing',
    title: 'Module 2 Assessment: Vectorization, Indexing & Slicing',
    subtitle: 'Check slice views vs copies, broadcasting rules, axis reductions, np.where, and fancy indexing',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'pyds-m2-q1',
        trackId: 'python-ds',
        type: 'output_prediction',
        prompt: 'What does this NumPy slicing snippet print?',
        codeSnippet: 'import numpy as np\na = np.array([10, 20, 30, 40])\ns = a[1:3]\ns[0] = 99\nprint(a)',
        codeLanguage: 'python',
        options: [
          '[10 99 30 40]',
          '[10 20 30 40]',
          '[99 20 30 40]',
          'Raises ValueError: slice is read-only'
        ],
        correctOptionIndex: 0,
        explanation: 'Basic NumPy slicing (`a[1:3]`) returns a **view** over the original buffer rather than a copy, so mutating `s[0]` updates `a[1]` to `99`.',
        skillCategory: 'Slice Views vs Copies'
      },
      {
        id: 'pyds-m2-q2',
        trackId: 'python-ds',
        type: 'spot_the_bug',
        prompt: 'Why does `a + b` raise a `ValueError` in this broadcasting snippet?',
        codeSnippet: 'import numpy as np\na = np.ones((3, 4))\nb = np.ones((3,))\nresult = a + b',
        codeLanguage: 'python',
        options: [
          'NumPy cannot add a 2D array and a 1D array under any circumstances',
          'Both arrays contain only ones, which triggers division-by-zero',
          'Comparing trailing dimensions gives 4 vs 3; neither is 1, so `b` must be reshaped to `(3, 1)` to broadcast across columns',
          'Broadcasting requires using `np.dot(a, b)` instead of `+`'
        ],
        correctOptionIndex: 2,
        explanation: 'Broadcasting aligns shapes from the right: `(3, 4)` and `(3,)` align `4` with `3` (incompatible). Reshaping `b` to `(3, 1)` lets dimension `1` stretch across `4`.',
        skillCategory: 'Broadcasting Rules'
      },
      {
        id: 'pyds-m2-q3',
        trackId: 'python-ds',
        type: 'output_prediction',
        prompt: 'What does `m.sum(axis=0)` output for this 2D matrix?',
        codeSnippet: 'import numpy as np\nm = np.array([[1, 2, 3], [4, 5, 6]])\nprint(m.sum(axis=0))',
        codeLanguage: 'python',
        options: [
          '[ 6 15]',
          '21',
          '[1 2 3 4 5 6]',
          '[5 7 9]'
        ],
        correctOptionIndex: 3,
        explanation: '`axis=0` collapses along the row dimension, summing each column independently: `[1+4, 2+5, 3+6] == [5, 7, 9]`.',
        skillCategory: 'Axis Reductions'
      },
      {
        id: 'pyds-m2-q4',
        trackId: 'python-ds',
        type: 'fill_in_blank',
        prompt: 'Which NumPy function completes this vectorized ternary conditional without Python `for` loops?',
        codeSnippet: "import numpy as np\nscores = np.array([0.82, 0.41, 0.50])\nlabels = np.___(scores >= 0.5, 'pass', 'fail')",
        codeLanguage: 'python',
        options: ['select_if', 'where', 'mask', 'filter'],
        correctOptionIndex: 1,
        explanation: '`np.where(condition, x, y)` evaluates the boolean mask element-wise in C, picking from `x` where `True` and `y` where `False`.',
        skillCategory: 'np.where Vectorization'
      },
      {
        id: 'pyds-m2-q5',
        trackId: 'python-ds',
        type: 'conceptual',
        prompt: 'What is true about fancy indexing (`arr[[0, 2, 4]]`) compared to basic slicing (`arr[1:4]`) in NumPy?',
        codeLanguage: 'python',
        options: [
          'Fancy indexing returns a view, while basic slicing returns a copy',
          'Both fancy indexing and basic slicing always return deep copies',
          'Fancy indexing only works on 1D arrays',
          'Fancy indexing always returns a new copy, whereas basic slicing returns a view sharing memory with `arr`'
        ],
        correctOptionIndex: 3,
        explanation: 'Passing an integer array or boolean mask (fancy/boolean indexing) creates a new copy in memory because selected elements may not be regularly strided.',
        skillCategory: 'Fancy Indexing'
      }
    ]
  },

  // MODULE 3: Pandas Series & DataFrame Mechanics
  {
    id: 'pyds-mod-3-quiz',
    trackId: 'python-ds',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 3: Pandas Series & DataFrame Mechanics',
    title: 'Module 3 Assessment: Pandas Series & DataFrame Mechanics',
    subtitle: 'Check .loc vs .iloc bounds, boolean filter precedence, SettingWithCopyWarning, drop(), and column access',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'pyds-m3-q1',
        trackId: 'python-ds',
        type: 'output_prediction',
        prompt: 'What does comparing `.loc[1:3]` and `.iloc[1:3]` on this Series print?',
        codeSnippet: 'import pandas as pd\ns = pd.Series([10, 20, 30, 40], index=[1, 2, 3, 4])\nprint(s.loc[1:3].tolist(), s.iloc[1:3].tolist())',
        codeLanguage: 'python',
        options: [
          '[10, 20] [20, 30]',
          '[20, 30] [20, 30]',
          '[10, 20, 30] [20, 30]',
          '[10, 20, 30] [10, 20, 30]'
        ],
        correctOptionIndex: 2,
        explanation: '`.loc[1:3]` slices by **index labels** and includes both endpoints (`1, 2, 3` -> `[10, 20, 30]`), whereas `.iloc[1:3]` slices by 0-based **integer position** with an exclusive stop (`[20, 30]`).',
        skillCategory: '.loc vs .iloc'
      },
      {
        id: 'pyds-m3-q2',
        trackId: 'python-ds',
        type: 'spot_the_bug',
        prompt: 'Why does this Pandas boolean filtering expression fail?',
        codeSnippet: "filtered = df[df['age'] > 25 & df['active'] == True]",
        codeLanguage: 'python',
        options: [
          'Bitwise `&` has higher operator precedence than `>` and `==`, so each comparison must be wrapped in parentheses: `(df[\'age\'] > 25) & (df[\'active\'] == True)`',
          'Pandas requires Python `and` instead of `&` inside `df[...]`',
          'Boolean columns cannot be compared inside DataFrame brackets',
          'Filtering requires calling `.iloc` before `&`'
        ],
        correctOptionIndex: 0,
        explanation: 'In Python, `&` binds tighter than comparison operators (`>`, `==`). Without parentheses around each condition, `25 & df[\'active\']` evaluates first and breaks the filter.',
        skillCategory: 'Boolean Filtering & Precedence'
      },
      {
        id: 'pyds-m3-q3',
        trackId: 'python-ds',
        type: 'conceptual',
        prompt: 'Why does Pandas emit `SettingWithCopyWarning` on `df[df["score"] > 80]["grade"] = "A"`, and how should you write it instead?',
        codeLanguage: 'python',
        options: [
          'Because strings cannot be assigned to DataFrame cells; use `df.replace()`',
          'Because `>` is deprecated in Pandas 2; use `df.gt()`',
          'Because `.copy()` is only valid on Series, not DataFrames',
          'Because chained indexing may mutate a temporary copy rather than `df`; use single-step `df.loc[df["score"] > 80, "grade"] = "A"` (or `.copy()` when slicing intentionally)'
        ],
        correctOptionIndex: 3,
        explanation: 'Chained indexing performs two separate `__getitem__`/`__setitem__` calls where the intermediate frame may be a copy. Using `.loc[mask, col] = val` guarantees in-place assignment on `df`.',
        skillCategory: 'SettingWithCopyWarning'
      },
      {
        id: 'pyds-m3-q4',
        trackId: 'python-ds',
        type: 'fill_in_blank',
        prompt: 'Which argument completes `df.drop()` to remove the `"temp"` column and return a new DataFrame?',
        codeSnippet: "clean_df = df.drop('temp', ___)",
        codeLanguage: 'python',
        options: ['axis=0', 'axis=1', 'inplace=True', 'index=1'],
        correctOptionIndex: 1,
        explanation: '`axis=1` targets columns (default `axis=0` searches row index labels and would raise a `KeyError`). Using `inplace=True` would return `None`.',
        skillCategory: 'drop() & Axes'
      },
      {
        id: 'pyds-m3-q5',
        trackId: 'python-ds',
        type: 'conceptual',
        prompt: 'Why is bracket notation (`df["count"]`) strongly preferred over dot notation (`df.count`) in production Pandas code?',
        codeLanguage: 'python',
        options: [
          'Dot notation is 10x slower than bracket notation',
          'Dot notation only returns Python lists instead of Series',
          'Dot notation collides with built-in DataFrame methods like `.count()` and cannot access columns with spaces or create new columns',
          'Bracket notation automatically converts strings to integers'
        ],
        correctOptionIndex: 2,
        explanation: '`df.count` resolves to the bound `DataFrame.count()` method rather than a column named `"count"`, and `df.new_col = ...` creates an attribute instead of a column.',
        skillCategory: 'Column Selection Mechanics'
      }
    ]
  },

  // MODULE 4: Data Cleaning & Missing Value Imputation
  {
    id: 'pyds-mod-4-quiz',
    trackId: 'python-ds',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 4: Data Cleaning & Missing Value Imputation',
    title: 'Module 4 Assessment: Data Cleaning & Missing Value Imputation',
    subtitle: 'Check NaN equality traps, ffill/bfill, to_numeric coercion, duplicated(), and cut vs qcut',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'pyds-m4-q1',
        trackId: 'python-ds',
        type: 'spot_the_bug',
        prompt: 'Why does `missing = df[df["price"] == np.nan]` always return zero rows even when `"price"` contains `NaN` values?',
        codeSnippet: 'import numpy as np\nmissing = df[df["price"] == np.nan]',
        codeLanguage: 'python',
        options: [
          '`np.nan` is only valid in NumPy arrays, not Pandas DataFrames',
          'In IEEE 754 floating-point semantics, `np.nan == np.nan` always evaluates to `False`; use `df["price"].isna()` instead',
          'Pandas stores missing floats as `None`, not `np.nan`',
          'You must use `is np.nan` inside DataFrame brackets'
        ],
        correctOptionIndex: 1,
        explanation: 'By IEEE 754 definition, `NaN` is never equal to anything, including itself. Always detect missing values with `.isna()` or `.notna()`.',
        skillCategory: 'Detecting Missing Values'
      },
      {
        id: 'pyds-m4-q2',
        trackId: 'python-ds',
        type: 'output_prediction',
        prompt: 'What does `s.ffill().tolist()` return for this Series?',
        codeSnippet: 'import numpy as np\nimport pandas as pd\ns = pd.Series([np.nan, 10.0, np.nan, 30.0])\nprint(s.ffill().tolist())',
        codeLanguage: 'python',
        options: [
          '[10.0, 10.0, 10.0, 30.0]',
          '[0.0, 10.0, 10.0, 30.0]',
          '[nan, 10.0, 30.0, 30.0]',
          '[nan, 10.0, 10.0, 30.0]'
        ],
        correctOptionIndex: 3,
        explanation: '`ffill()` propagates the last valid observation forward: index 2 becomes `10.0`, while index 0 remains `nan` because no prior value exists.',
        skillCategory: 'Forward & Backward Fill'
      },
      {
        id: 'pyds-m4-q3',
        trackId: 'python-ds',
        type: 'conceptual',
        prompt: 'How does `pd.qcut(s, q=4)` differ from `pd.cut(s, bins=4)` when discretizing a skewed numeric feature?',
        codeLanguage: 'python',
        options: [
          '`pd.qcut()` creates quantile bins with roughly equal observation counts per bin, whereas `pd.cut()` creates equal-width numeric intervals',
          '`pd.cut()` removes outliers automatically, whereas `pd.qcut()` replaces NaNs with the median',
          '`pd.qcut()` only accepts categorical strings, whereas `pd.cut()` requires integers',
          '`pd.cut()` always produces 4 equal-count quartiles'
        ],
        correctOptionIndex: 0,
        explanation: '`pd.cut()` partitions the value range into equal-width bins (leaving sparse bins on skewed data), while `pd.qcut()` partitions by sample quantiles for balanced counts.',
        skillCategory: 'Binning: cut vs qcut'
      },
      {
        id: 'pyds-m4-q4',
        trackId: 'python-ds',
        type: 'fill_in_blank',
        prompt: 'Which argument converts unparseable strings (like `"N/A"`) to `NaN` instead of raising a `ValueError`?',
        codeSnippet: "raw = pd.Series(['12', 'N/A', '45'])\nclean = pd.to_numeric(raw, errors='___')",
        codeLanguage: 'python',
        options: ['ignore', 'nan', 'coerce', 'skip'],
        correctOptionIndex: 2,
        explanation: '`errors="coerce"` turns invalid parsing values into `NaN` (`errors="ignore"` was deprecated and leaves the input untouched as object dtype).',
        skillCategory: 'to_numeric Coercion'
      },
      {
        id: 'pyds-m4-q5',
        trackId: 'python-ds',
        type: 'output_prediction',
        prompt: 'What integer does this duplicate-counting expression print?',
        codeSnippet: "import pandas as pd\ndf = pd.DataFrame({'id': [1, 2, 2, 3, 2]})\nprint(df['id'].duplicated(keep='first').sum())",
        codeLanguage: 'python',
        options: ['1', '2', '3', '5'],
        correctOptionIndex: 1,
        explanation: '`keep="first"` marks the first `2` as `False` and both subsequent occurrences of `2` as `True`, so `.sum()` equals `2`.',
        skillCategory: 'Duplicate Detection'
      }
    ]
  },

  // MODULE 5: GroupBy, Aggregations & Pivot Tables
  {
    id: 'pyds-mod-5-quiz',
    trackId: 'python-ds',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 5: GroupBy, Aggregations & Pivot Tables',
    title: 'Module 5 Assessment: GroupBy, Aggregations & Pivot Tables',
    subtitle: 'Check transform vs agg, groupby().filter(), pivot vs pivot_table, value_counts, and MultiIndex resets',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'pyds-m5-q1',
        trackId: 'python-ds',
        type: 'conceptual',
        prompt: 'When computing a group mean to normalize each row (`df["val"] - group_mean`), why use `df.groupby("dept")["val"].transform("mean")` instead of `.agg("mean")`?',
        codeLanguage: 'python',
        options: [
          '`agg("mean")` ignores NaN values while `transform("mean")` includes them',
          '`agg("mean")` only works on integer columns',
          '`transform("mean")` broadcasts each group’s aggregate back to the original DataFrame’s index and length, whereas `agg("mean")` collapses to one row per group',
          '`transform("mean")` automatically sorts the DataFrame by `"dept"`'
        ],
        correctOptionIndex: 2,
        explanation: '`transform()` returns an index-aligned Series of the exact same length as `df`, making row-level group normalization (`df["val"] - df.groupby(...).transform("mean")`) direct.',
        skillCategory: 'GroupBy transform vs agg'
      },
      {
        id: 'pyds-m5-q2',
        trackId: 'python-ds',
        type: 'output_prediction',
        prompt: 'What is the length of `res` after calling `groupby().filter()`?',
        codeSnippet: "import pandas as pd\ndf = pd.DataFrame({'dept': ['A', 'A', 'B'], 'sal': [100, 200, 50]})\nres = df.groupby('dept').filter(lambda g: g['sal'].mean() > 100)\nprint(len(res))",
        codeLanguage: 'python',
        options: ['2', '1', '3', '0'],
        correctOptionIndex: 0,
        explanation: 'Group `"A"` has mean `(100 + 200) / 2 = 150 > 100`, so all 2 rows of `"A"` are kept; group `"B"` (mean `50`) is dropped.',
        skillCategory: 'GroupBy filter()'
      },
      {
        id: 'pyds-m5-q3',
        trackId: 'python-ds',
        type: 'conceptual',
        prompt: 'Why does `df.pivot(index="date", columns="store", values="sales")` fail on transactional data where `pd.pivot_table(...)` succeeds?',
        codeLanguage: 'python',
        options: [
          '`df.pivot()` only accepts numeric column names',
          '`df.pivot()` cannot reshape more than 1,000 rows',
          '`df.pivot()` requires `values` to be a list of functions',
          '`df.pivot()` raises a `ValueError` if duplicate `(index, columns)` pairs exist, whereas `pd.pivot_table()` aggregates duplicates using `aggfunc`'
        ],
        correctOptionIndex: 3,
        explanation: '`pivot()` is a pure reshape requiring unique index/column combinations; `pivot_table()` aggregates duplicate pairs (defaulting to `aggfunc="mean"`).',
        skillCategory: 'pivot vs pivot_table'
      },
      {
        id: 'pyds-m5-q4',
        trackId: 'python-ds',
        type: 'output_prediction',
        prompt: 'What does `value_counts(normalize=True)` output for `"a"`?',
        codeSnippet: "import pandas as pd\ns = pd.Series(['a', 'a', 'b', 'c'])\nprint(s.value_counts(normalize=True)['a'])",
        codeLanguage: 'python',
        options: ['2', '0.5', '0.25', '50.0'],
        correctOptionIndex: 1,
        explanation: '`normalize=True` returns relative proportions summing to `1.0` instead of raw counts (`2 / 4 == 0.5`).',
        skillCategory: 'value_counts(normalize=True)'
      },
      {
        id: 'pyds-m5-q5',
        trackId: 'python-ds',
        type: 'spot_the_bug',
        prompt: 'Why does `summary["region"]` raise `KeyError: "region"` in this multi-column GroupBy snippet?',
        codeSnippet: "summary = df.groupby(['region', 'category'])['sales'].sum()\nprint(summary['region'])",
        codeLanguage: 'python',
        options: [
          'Grouping by multiple columns puts `region` and `category` into a `MultiIndex` rather than regular columns; call `.reset_index()` or pass `as_index=False`',
          '`groupby` deletes the first grouping key automatically',
          '`sum()` can only aggregate one column at a time',
          'Multi-column `groupby` returns a Python dictionary instead of a Series/DataFrame'
        ],
        correctOptionIndex: 0,
        explanation: 'By default (`as_index=True`), grouping keys become the index (`MultiIndex` for 2+ keys). Use `.reset_index()` (or `as_index=False` on DataFrame aggregations) to restore them as columns.',
        skillCategory: 'MultiIndex & reset_index'
      }
    ]
  },

  // MODULE 6: Joining, Merging & Time Series Analysis
  {
    id: 'pyds-mod-6-quiz',
    trackId: 'python-ds',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 6: Joining, Merging & Time Series Analysis',
    title: 'Module 6 Assessment: Joining, Merging & Time Series Analysis',
    subtitle: 'Check merge cardinality, merge vs join vs concat, DatetimeIndex resampling, rolling windows, and Parquet I/O',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'pyds-m6-q1',
        trackId: 'python-ds',
        type: 'output_prediction',
        prompt: 'How many rows result from this `pd.merge()` when both DataFrames have duplicate join keys?',
        codeSnippet: "import pandas as pd\nleft = pd.DataFrame({'k': [1, 1], 'v1': ['a', 'b']})\nright = pd.DataFrame({'k': [1, 1], 'v2': [10, 20]})\nprint(len(pd.merge(left, right, on='k', how='inner')))",
        codeLanguage: 'python',
        options: ['1', '2', '3', '4'],
        correctOptionIndex: 3,
        explanation: 'Many-to-many joins produce the Cartesian product of matching keys (`2 * 2 = 4` rows). Use `validate="one_to_one"` or `"many_to_one"` in production to catch unexpected key duplication.',
        skillCategory: 'pd.merge Cardinality'
      },
      {
        id: 'pyds-m6-q2',
        trackId: 'python-ds',
        type: 'conceptual',
        prompt: 'How does `df1.join(df2)` differ by default from `pd.merge(df1, df2)`?',
        codeLanguage: 'python',
        options: [
          '`df1.join(df2)` joins on the **index** using a **left** join by default, whereas `pd.merge()` joins on overlapping **columns** using an **inner** join by default',
          '`df1.join(df2)` performs an outer join while `pd.merge()` stacks rows vertically',
          '`df1.join()` only works on time series DataFrames',
          '`pd.merge()` mutates `df1` in place while `join()` returns a copy'
        ],
        correctOptionIndex: 0,
        explanation: '`DataFrame.join()` is a convenience wrapper optimized for index-to-index (or column-to-index via `on=`) left joins, while `pd.merge()` defaults to `how="inner"` on common columns.',
        skillCategory: 'merge vs join'
      },
      {
        id: 'pyds-m6-q3',
        trackId: 'python-ds',
        type: 'spot_the_bug',
        prompt: 'Why does `df.resample("D")["revenue"].sum()` raise a `TypeError`?',
        codeSnippet: "df = pd.DataFrame({'ts': ['2026-01-01', '2026-01-02'], 'revenue': [100, 150]})\ndaily = df.resample('D')['revenue'].sum()",
        codeLanguage: 'python',
        options: [
          '`resample("D")` only works with `mean()`, not `sum()`',
          '`df` has a `RangeIndex` instead of a `DatetimeIndex`; you must parse `"ts"` with `pd.to_datetime()` and set it as the index (or pass `on="ts"`)',
          'String dates must be formatted as `DD/MM/YYYY` before resampling',
          'You must call `df.sort_values("revenue")` before resampling'
        ],
        correctOptionIndex: 1,
        explanation: '`resample()` requires a `DatetimeIndex`, `TimedeltaIndex`, or `PeriodIndex` (or a parsed datetime column specified via `on=`).',
        skillCategory: 'DatetimeIndex & Resampling'
      },
      {
        id: 'pyds-m6-q4',
        trackId: 'python-ds',
        type: 'output_prediction',
        prompt: 'What does `s.rolling(2).mean().tolist()` return?',
        codeSnippet: 'import pandas as pd\ns = pd.Series([10, 20, 30, 40])\nprint(s.rolling(2).mean().tolist())',
        codeLanguage: 'python',
        options: [
          '[10.0, 15.0, 25.0, 35.0]',
          '[15.0, 25.0, 35.0]',
          '[nan, 15.0, 25.0, 35.0]',
          '[nan, nan, 20.0, 30.0]'
        ],
        correctOptionIndex: 2,
        explanation: 'By default, `min_periods` equals the window size (`2`). Index 0 has only 1 observation so it outputs `nan`, followed by `15.0`, `25.0`, and `35.0`.',
        skillCategory: 'Rolling Windows'
      },
      {
        id: 'pyds-m6-q5',
        trackId: 'python-ds',
        type: 'conceptual',
        prompt: 'Why do production data pipelines prefer `to_parquet()` / `read_parquet()` over CSV for intermediate datasets?',
        codeLanguage: 'python',
        options: [
          'Parquet files are plain-text human-readable logs',
          'Parquet is a compressed columnar format that preserves exact Pandas dtypes (datetimes, categories, ints) and supports reading only selected columns',
          'CSV cannot store floating-point numbers',
          'Parquet automatically trains Scikit-Learn models on load'
        ],
        correctOptionIndex: 1,
        explanation: 'Parquet stores embedded schema metadata and column chunks, eliminating expensive text parsing and dtype inference bugs while cutting disk I/O.',
        skillCategory: 'Parquet vs CSV'
      }
    ]
  },

  // MODULE 7: Data Visualization with Matplotlib & Seaborn
  {
    id: 'pyds-mod-7-quiz',
    trackId: 'python-ds',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 7: Data Visualization with Matplotlib & Seaborn',
    title: 'Module 7 Assessment: Data Visualization with Matplotlib & Seaborn',
    subtitle: 'Check Figure vs Axes OOP API, axis setter methods, heatmaps, violin vs box plots, and savefig ordering',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'pyds-m7-q1',
        trackId: 'python-ds',
        type: 'conceptual',
        prompt: 'In Matplotlib’s object-oriented API (`fig, ax = plt.subplots()`), what is the relationship between `Figure` and `Axes`?',
        codeLanguage: 'python',
        options: [
          '`Figure` draws only the x-axis while `Axes` draws only the y-axis',
          '`Axes` is deprecated in favor of `plt.figure()`',
          '`Figure` is the outer canvas container holding one or more `Axes` objects, while each `Axes` is an individual plot area with its own coordinates, ticks, and artists',
          '`Figure` represents the legend and `Axes` represents the PNG file'
        ],
        correctOptionIndex: 2,
        explanation: 'Understanding `Figure` (overall canvas) vs `Axes` (individual subplot region) is essential for multi-panel layouts and clean customization.',
        skillCategory: 'Figure & Axes Architecture'
      },
      {
        id: 'pyds-m7-q2',
        trackId: 'python-ds',
        type: 'spot_the_bug',
        prompt: 'Why does calling `ax.xlabel("Month")` fail on an `Axes` object?',
        codeSnippet: "import matplotlib.pyplot as plt\nfig, ax = plt.subplots()\nax.plot([1, 2, 3], [10, 20, 15])\nax.xlabel('Month')",
        codeLanguage: 'python',
        options: [
          '`Axes` uses `ax.set_xlabel("Month")` (and `ax.set_title(...)`), whereas `xlabel()` is a `plt` state-machine function',
          '`ax.plot()` must be called after `ax.xlabel()`',
          'Matplotlib requires passing `x` as strings before setting an x-axis label',
          '`plt.subplots()` returns `(ax, fig)` in reverse order'
        ],
        correctOptionIndex: 0,
        explanation: 'On `Axes` instances, setter methods are prefixed with `set_` (`ax.set_xlabel`, `ax.set_ylabel`, `ax.set_title`), unlike `pyplot` functions (`plt.xlabel`).',
        skillCategory: 'Axes Customization'
      },
      {
        id: 'pyds-m7-q3',
        trackId: 'python-ds',
        type: 'fill_in_blank',
        prompt: 'Which parameter displays numeric values inside each cell of a Seaborn correlation heatmap?',
        codeSnippet: "import seaborn as sns\nsns.heatmap(df.corr(numeric_only=True), ___=True, cmap='coolwarm')",
        codeLanguage: 'python',
        options: ['labels', 'values', 'text', 'annot'],
        correctOptionIndex: 3,
        explanation: 'Passing `annot=True` writes the data value inside each cell of `sns.heatmap()`.',
        skillCategory: 'Seaborn Heatmaps'
      },
      {
        id: 'pyds-m7-q4',
        trackId: 'python-ds',
        type: 'conceptual',
        prompt: 'What insight can `sns.violinplot()` reveal that a standard `sns.boxplot()` hides?',
        codeLanguage: 'python',
        options: [
          'Exact sample IDs of every data point',
          'The full kernel density distribution shape (such as bimodal peaks) across the value range',
          'Linear regression slopes between two continuous variables',
          'Time-series autocorrelation lags'
        ],
        correctOptionIndex: 1,
        explanation: 'A boxplot only shows quartiles/whiskers/outliers, so two datasets with identical quartiles—one unimodal and one bimodal—look identical in a boxplot but distinct in a violinplot.',
        skillCategory: 'Boxplot vs Violinplot'
      },
      {
        id: 'pyds-m7-q5',
        trackId: 'python-ds',
        type: 'conceptual',
        prompt: 'Why can calling `plt.show()` immediately before `plt.savefig("plot.png", dpi=300)` produce a blank white PNG?',
        codeLanguage: 'python',
        options: [
          '`dpi=300` exceeds PNG color depth limits',
          '`plt.savefig()` only works with Seaborn, not Matplotlib',
          '`plt.show()` flushes and clears the current active figure in interactive backends, so `plt.savefig()` must be called **before** `plt.show()`',
          '`plt.savefig()` overwrites the file with transparent pixels unless `alpha=0` is set'
        ],
        correctOptionIndex: 2,
        explanation: 'Always export with `fig.savefig("plot.png", dpi=300, bbox_inches="tight")` prior to `plt.show()` (or call `fig.savefig()` directly on the `Figure` reference).',
        skillCategory: 'Exporting Figures'
      }
    ]
  },

  // MODULE 8: Feature Engineering & Preprocessing
  {
    id: 'pyds-mod-8-quiz',
    trackId: 'python-ds',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 8: Feature Engineering & Preprocessing',
    title: 'Module 8 Assessment: Feature Engineering & Preprocessing',
    subtitle: 'Check train-test leakage, LabelEncoder vs OneHotEncoder, MinMaxScaler, PCA scaling, and TF-IDF',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'pyds-m8-q1',
        trackId: 'python-ds',
        type: 'spot_the_bug',
        prompt: 'What methodological bug is present in this preprocessing workflow?',
        codeSnippet: 'scaler = StandardScaler()\nX_scaled = scaler.fit_transform(X)\nX_train, X_test, y_train, y_test = train_test_split(X_scaled, y, test_size=0.2)',
        codeLanguage: 'python',
        options: [
          '`StandardScaler` only works on target vector `y`, not `X`',
          'Data leakage: `scaler.fit_transform(X)` computes mean and std using test samples before splitting; split first, then `fit_transform(X_train)` and `transform(X_test)`',
          '`test_size=0.2` must be passed as `20` instead of `0.2`',
          '`train_test_split` cannot accept NumPy arrays'
        ],
        correctOptionIndex: 1,
        explanation: 'Fitting any transformer (scaler, imputer, PCA, encoder) on the full dataset leaks test-set distribution statistics into training and inflates evaluation metrics.',
        skillCategory: 'Preventing Data Leakage'
      },
      {
        id: 'pyds-m8-q2',
        trackId: 'python-ds',
        type: 'conceptual',
        prompt: 'Why is `LabelEncoder` inappropriate for encoding nominal input features like `["NYC", "LA", "Chicago"]` for Logistic Regression or K-Means?',
        codeLanguage: 'python',
        options: [
          '`LabelEncoder` raises an error if given strings',
          '`LabelEncoder` drops missing values silently',
          '`LabelEncoder` normalizes integers to `[0, 1]` floats',
          'It assigns arbitrary integers (`0, 1, 2`) that induce a false ordinal relationship and meaningless arithmetic distances; use `OneHotEncoder` instead'
        ],
        correctOptionIndex: 3,
        explanation: '`LabelEncoder` is intended for target labels `y`. Using it on nominal input features tricks linear/distance models into treating `Chicago (0) < LA (1) < NYC (2)`.',
        skillCategory: 'Categorical Encoding'
      },
      {
        id: 'pyds-m8-q3',
        trackId: 'python-ds',
        type: 'output_prediction',
        prompt: 'What values does `MinMaxScaler` produce for `[[10.0], [20.0], [50.0]]`?',
        codeSnippet: 'from sklearn.preprocessing import MinMaxScaler\nimport numpy as np\nX = np.array([[10.0], [20.0], [50.0]])\nprint(MinMaxScaler().fit_transform(X).ravel().tolist())',
        codeLanguage: 'python',
        options: [
          '[0.0, 0.25, 1.0]',
          '[0.0, 0.5, 1.0]',
          '[-1.0, 0.0, 1.0]',
          '[0.2, 0.4, 1.0]'
        ],
        correctOptionIndex: 0,
        explanation: '`MinMaxScaler` applies `(x - min) / (max - min)`: `(10-10)/40 = 0.0`, `(20-10)/40 = 0.25`, `(50-10)/40 = 1.0`.',
        skillCategory: 'MinMaxScaler'
      },
      {
        id: 'pyds-m8-q4',
        trackId: 'python-ds',
        type: 'conceptual',
        prompt: 'Why is feature standardization (`StandardScaler`) normally required before running `PCA`?',
        codeLanguage: 'python',
        options: [
          '`PCA` refuses to run unless all values are strictly positive',
          '`PCA` converts categorical strings using z-scores',
          '`PCA` maximizes captured variance, so unscaled features with huge numeric units (e.g., income in dollars vs age in years) dominate principal components',
          '`StandardScaler` guarantees 100% explained variance in 2 components'
        ],
        correctOptionIndex: 2,
        explanation: 'Variance depends on measurement units. Standardizing to unit variance ensures principal components reflect correlation structure rather than arbitrary unit scales.',
        skillCategory: 'PCA & Feature Scaling'
      },
      {
        id: 'pyds-m8-q5',
        trackId: 'python-ds',
        type: 'conceptual',
        prompt: 'What advantage does `TfidfVectorizer` offer over `CountVectorizer` for document classification?',
        codeLanguage: 'python',
        options: [
          'It outputs dense word embeddings like Word2Vec',
          'It translates non-English tokens automatically',
          'It removes all numbers and punctuation by training a neural net',
          'It weights word frequency by inverse document frequency, down-weighting ubiquitous terms and highlighting discriminative words'
        ],
        correctOptionIndex: 3,
        explanation: 'TF-IDF penalizes words that appear in nearly every document while boosting terms concentrated in specific documents, improving signal-to-noise ratio.',
        skillCategory: 'TF-IDF Vectorization'
      }
    ]
  },

  // MODULE 9: Supervised Learning with Scikit-Learn
  {
    id: 'pyds-mod-9-quiz',
    trackId: 'python-ds',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 9: Supervised Learning with Scikit-Learn',
    title: 'Module 9 Assessment: Supervised Learning with Scikit-Learn',
    subtitle: 'Check L1 vs L2 regularization, confusion matrix metrics, imbalanced data, scaling for distance models, and ensembles',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'pyds-m9-q1',
        trackId: 'python-ds',
        type: 'conceptual',
        prompt: 'How does `Lasso` (L1 regularization) behave differently from `Ridge` (L2 regularization) when fitting correlated or noisy features?',
        codeLanguage: 'python',
        options: [
          'Lasso shrinks all coefficients equally and never produces zeros',
          'Ridge drops features to exact zero while Lasso increases model variance',
          'Lasso only works for classification while Ridge only works for regression',
          'Lasso can drive uninformative feature weights to **exact zero** (producing sparse models), whereas Ridge shrinks weights smoothly toward zero without eliminating them'
        ],
        correctOptionIndex: 3,
        explanation: 'The L1 penalty diamond constraint geometry causes optimization solutions to hit coordinate axes, zeroing out redundant coefficients for built-in feature selection.',
        skillCategory: 'Ridge vs Lasso'
      },
      {
        id: 'pyds-m9-q2',
        trackId: 'python-ds',
        type: 'output_prediction',
        prompt: 'Given this binary confusion matrix (`TN=85, FP=5, FN=10, TP=20`), what is the model’s **Precision** for the positive class?',
        codeSnippet: 'from sklearn.metrics import confusion_matrix\n# Layout: [[TN, FP], [FN, TP]]\ncm = [[85, 5], [10, 20]]',
        codeLanguage: 'python',
        options: ['0.80', '0.67', '0.875', '0.94'],
        correctOptionIndex: 0,
        explanation: 'Precision = `TP / (TP + FP) = 20 / (20 + 5) = 20 / 25 = 0.80`. (Recall would be `20 / (20 + 10) ≈ 0.67`.)',
        skillCategory: 'Confusion Matrix Metrics'
      },
      {
        id: 'pyds-m9-q3',
        trackId: 'python-ds',
        type: 'conceptual',
        prompt: 'Why is raw `accuracy_score` misleading on a fraud dataset where 99.5% of transactions are legitimate?',
        codeLanguage: 'python',
        options: [
          '`accuracy_score` cannot handle binary `[0, 1]` labels',
          'Accuracy penalizes false positives twice as heavily as false negatives',
          'A trivial classifier predicting `0` for every row scores 99.5% accuracy while catching 0% of fraud; metrics like F1, Recall, or PR/ROC-AUC are required',
          '`accuracy_score` automatically balances classes before computing the score'
        ],
        correctOptionIndex: 2,
        explanation: 'Under severe class imbalance, majority-class predictions yield deceptively high accuracy despite zero minority-class recall.',
        skillCategory: 'Imbalanced Classification Metrics'
      },
      {
        id: 'pyds-m9-q4',
        trackId: 'python-ds',
        type: 'spot_the_bug',
        prompt: 'Why does `KNeighborsClassifier` perform poorly when trained directly on unscaled `income` (`20,000–200,000`) and `years_tenure` (`0–15`)?',
        codeSnippet: "knn = KNeighborsClassifier(n_neighbors=5)\nknn.fit(X_train[['income', 'years_tenure']], y_train)",
        codeLanguage: 'python',
        options: [
          '`KNeighborsClassifier` does not support more than 1 feature',
          'Euclidean distance is dominated by `income`’s huge numerical range, effectively ignoring `years_tenure` until features are scaled (e.g., via `StandardScaler`)',
          '`n_neighbors=5` must be an even number for 2 features',
          'KNN cannot fit Pandas DataFrames directly'
        ],
        correctOptionIndex: 1,
        explanation: 'Distance-based models (`KNN`, `SVC` with RBF kernel) treat a 1-unit change in `income` identically to a 1-unit change in `years_tenure` unless features are standardized.',
        skillCategory: 'Distance Models & Scaling'
      },
      {
        id: 'pyds-m9-q5',
        trackId: 'python-ds',
        type: 'conceptual',
        prompt: 'How do `RandomForestClassifier` and `GradientBoostingClassifier` differ in how they build tree ensembles?',
        codeLanguage: 'python',
        options: [
          'Random Forest trains one deep linear model while Gradient Boosting uses K-Means',
          'Gradient Boosting trains trees independently in parallel while Random Forest trains sequentially',
          'Random Forest trains independent trees in parallel on bootstrap samples (reducing variance), whereas Gradient Boosting trains shallow trees sequentially on prior residual errors (reducing bias)',
          'Random Forest requires feature scaling while Gradient Boosting forbids numeric features'
        ],
        correctOptionIndex: 2,
        explanation: 'Bagging (`RandomForest`) averages decorrelated parallel trees to reduce variance; boosting (`GradientBoosting`) iteratively corrects mistakes of earlier trees to reduce bias.',
        skillCategory: 'Bagging vs Boosting'
      }
    ]
  },

  // MODULE 10: Model Validation, Pipelines & Capstones
  {
    id: 'pyds-mod-10-quiz',
    trackId: 'python-ds',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 10: Model Validation, Pipelines & Capstones',
    title: 'Module 10 Assessment: Model Validation, Pipelines & Capstones',
    subtitle: 'Check StratifiedKFold, Pipeline parameter naming in GridSearchCV, ColumnTransformer, Silhouette Score, and joblib serving',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'pyds-m10-q1',
        trackId: 'python-ds',
        type: 'conceptual',
        prompt: 'Why does `cross_val_score` use `StratifiedKFold` by default for classifiers instead of plain `KFold`?',
        codeLanguage: 'python',
        options: [
          '`StratifiedKFold` runs 5x faster by skipping validation splits',
          '`StratifiedKFold` preserves the exact class distribution across every fold, preventing imbalanced or empty minority-class folds',
          '`KFold` only works on unsupervised clustering models',
          '`StratifiedKFold` automatically tunes `C` and `max_depth`'
        ],
        correctOptionIndex: 1,
        explanation: 'Stratification guarantees each fold reflects the overall dataset class proportions, stabilizing cross-validation scores on imbalanced targets.',
        skillCategory: 'Stratified Cross-Validation'
      },
      {
        id: 'pyds-m10-q2',
        trackId: 'python-ds',
        type: 'spot_the_bug',
        prompt: 'Why does `GridSearchCV` raise `ValueError: Invalid parameter "C" for estimator Pipeline` here?',
        codeSnippet: "pipe = Pipeline([('scaler', StandardScaler()), ('clf', LogisticRegression())])\ngs = GridSearchCV(pipe, param_grid={'C': [0.1, 1.0, 10.0]}, cv=5)",
        codeLanguage: 'python',
        options: [
          'Pipeline hyperparameters must use double-underscore `<step>__<param>` syntax, i.e., `{"clf__C": [0.1, 1.0, 10.0]}`',
          '`GridSearchCV` cannot wrap a `Pipeline` object',
          '`LogisticRegression` has no `C` hyperparameter',
          '`cv=5` must be passed inside `Pipeline()` instead of `GridSearchCV()`'
        ],
        correctOptionIndex: 0,
        explanation: 'Scikit-Learn routes nested estimator parameters via `<step_name>__<parameter_name>`, so `clf__C` targets the `C` parameter of the `clf` step.',
        skillCategory: 'Pipeline & GridSearchCV'
      },
      {
        id: 'pyds-m10-q3',
        trackId: 'python-ds',
        type: 'fill_in_blank',
        prompt: 'Which Scikit-Learn utility applies `StandardScaler` to numeric columns and `OneHotEncoder` to categorical columns within a single `Pipeline`?',
        codeSnippet: "preprocess = ___([\n    ('num', StandardScaler(), num_cols),\n    ('cat', OneHotEncoder(handle_unknown='ignore'), cat_cols)\n])",
        codeLanguage: 'python',
        options: ['FeatureUnion', 'SimpleImputer', 'LabelBinarizer', 'ColumnTransformer'],
        correctOptionIndex: 3,
        explanation: '`ColumnTransformer` routes distinct column subsets to separate preprocessing pipelines in parallel and concatenates their outputs cleanly without leakage.',
        skillCategory: 'ColumnTransformer'
      },
      {
        id: 'pyds-m10-q4',
        trackId: 'python-ds',
        type: 'conceptual',
        prompt: 'When evaluating `KMeans` clustering with `silhouette_score(X, labels)`, what does a score close to `+1.0` indicate?',
        codeLanguage: 'python',
        options: [
          'The clusters overlap heavily and `k` should be reduced to 1',
          'All samples were classified as anomalies by `IsolationForest`',
          'Points are tightly cohesive within their own cluster and well separated from neighboring clusters',
          'K-Means converged in a single iteration'
        ],
        correctOptionIndex: 2,
        explanation: 'Silhouette scores range from `-1` to `+1`: values near `+1` indicate dense, well-separated clusters; `0` indicates overlapping boundaries; negative values indicate likely misassignment.',
        skillCategory: 'Clustering Evaluation'
      },
      {
        id: 'pyds-m10-q5',
        trackId: 'python-ds',
        type: 'conceptual',
        prompt: 'When deploying a Scikit-Learn model to a FastAPI inference service with `joblib.dump()`, why serialize the entire fitted `Pipeline` rather than just the final classifier?',
        codeLanguage: 'python',
        options: [
          '`joblib.dump()` refuses to serialize standalone classifiers',
          'Serializing the full `Pipeline` automatically retrains the model on every API request',
          'FastAPI requires `.joblib` files to contain at least 3 transformers',
          'The `Pipeline` bundles all fitted imputers, scalers, and encoders so inference payloads undergo identical transformations without training-serving skew'
        ],
        correctOptionIndex: 3,
        explanation: 'Saving the end-to-end `Pipeline` guarantees production requests use the exact training statistics (`mean`, `std`, category vocabularies) learned during `fit()`.',
        skillCategory: 'Model Persistence & Serving'
      }
    ]
  },

  // -------------------------------------------------------------
  // PYTHON DATA SCIENCE FINAL CERTIFICATION EXAM
  // -------------------------------------------------------------
  {
    id: 'python-ds-final-exam',
    trackId: 'python-ds',
    kind: 'final_exam',
    title: 'Python for Data Science & AI: Final Certification Exam',
    subtitle: 'Comprehensive proctored evaluation of NumPy, Pandas, visualization, feature engineering, and Scikit-Learn pipelines',
    passingScorePercent: 70,
    xpReward: 350,
    timeLimitSeconds: 720,
    questions: []
  }
];

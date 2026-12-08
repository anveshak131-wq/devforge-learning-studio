import { CourseQuiz } from '../../types/quiz';

export const SQL_QUIZZES: CourseQuiz[] = [
  // -------------------------------------------------------------
  // MODULE 1 CHECKPOINT: DATABASE FOUNDATIONS (Lessons 1-12 ONLY)
  // -------------------------------------------------------------
  {
    id: 'sql-mod-1-quiz',
    trackId: 'sql',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 1: Database Foundations',
    moduleIndex: 0,
    title: 'Checkpoint 1: Database Foundations',
    subtitle: 'Covers SELECT, column selection, AS aliases, DISTINCT, LIMIT, OFFSET, math in SELECT, and comments',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'sql-q1-1',
        type: 'output_prediction',
        prompt: 'How many rows will this LIMIT and OFFSET query return from a 10-row table?',
        codeLanguage: 'sql',
        codeSnippet: 'SELECT * FROM products LIMIT 3 OFFSET 8;',
        options: ['3 rows', '2 rows', '8 rows', '0 rows'],
        correctOptionIndex: 1,
        explanation:
          'OFFSET 8 skips the first 8 rows. Only 2 rows remain in a 10-row table, so LIMIT 3 returns those 2 remaining rows.',
        skillCategory: 'LIMIT & OFFSET',
      },
      {
        id: 'sql-q1-2',
        type: 'conceptual',
        prompt: 'What does the DISTINCT keyword do inside SELECT DISTINCT country FROM users?',
        codeLanguage: 'sql',
        options: [
          'Deletes duplicate rows permanently from the table',
          'Removes duplicate country values from the returned query result set',
          'Counts the number of characters in country',
          'Sorts countries alphabetically automatically',
        ],
        correctOptionIndex: 1,
        explanation:
          'DISTINCT filters duplicate combinations out of the SELECT result set without modifying stored table data.',
        skillCategory: 'DISTINCT',
      },
      {
        id: 'sql-q1-3',
        type: 'output_prediction',
        prompt: 'What column header name appears in the output of this query?',
        codeLanguage: 'sql',
        codeSnippet: 'SELECT price * 2 AS double_price FROM products;',
        options: ['price * 2', 'double_price', 'AS', 'products'],
        correctOptionIndex: 1,
        explanation:
          'The AS keyword gives the calculated column an explicit output alias named double_price.',
        skillCategory: 'Aliasing & SELECT Math',
      },
      {
        id: 'sql-q1-4',
        type: 'conceptual',
        prompt: 'Which SQL syntax writes a single-line comment that the database engine ignores?',
        codeLanguage: 'sql',
        options: [
          '// Load catalog',
          '# Load catalog',
          '-- Load catalog',
          '<!-- Load catalog -->',
        ],
        correctOptionIndex: 2,
        explanation:
          'Standard SQL uses a double hyphen (--) for single-line comments.',
        skillCategory: 'SQL Comments',
      },
      {
        id: 'sql-q1-5',
        type: 'conceptual',
        prompt: 'Why is SELECT id, name preferred over SELECT * in production queries?',
        codeLanguage: 'sql',
        options: [
          'SELECT * only works on empty tables',
          'Selecting specific columns avoids transferring unnecessary columns and protects against table schema additions',
          'SELECT * is deprecated in SQL',
          'Column names must always be capitalized',
        ],
        correctOptionIndex: 1,
        explanation:
          'Explicit column selection transfers less data over the network and keeps query output predictable when new columns are added.',
        skillCategory: 'SELECT Projection',
      },
    ],
  },

  // -------------------------------------------------------------
  // MODULE 2 CHECKPOINT: WHERE & LOGICAL FILTERS (Lessons 1-24 ONLY)
  // -------------------------------------------------------------
  {
    id: 'sql-mod-2-quiz',
    trackId: 'sql',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 2: WHERE & Logical Filters',
    moduleIndex: 1,
    title: 'Checkpoint 2: WHERE & Logical Filters',
    subtitle: 'Covers WHERE, =, <>, >, <=, AND/OR precedence, BETWEEN, IN, and NOT IN',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'sql-q2-1',
        type: 'spot_the_bug',
        prompt: 'How does operator precedence affect this WHERE condition?',
        codeLanguage: 'sql',
        codeSnippet: "SELECT name FROM employees\nWHERE department = 'Sales' OR department = 'HR' AND salary > 50000;",
        options: [
          'AND binds tighter than OR, so it evaluates (HR AND salary > 50000) OR any Sales employee',
          'OR binds tighter than AND',
          'SQL always evaluates strictly left-to-right regardless of operators',
          'Raises a syntax error without parentheses',
        ],
        correctOptionIndex: 0,
        explanation:
          'In SQL, AND has higher precedence than OR. Without parentheses around (department = \'Sales\' OR department = \'HR\'), all Sales employees match regardless of salary.',
        skillCategory: 'AND / OR Precedence',
      },
      {
        id: 'sql-q2-2',
        type: 'conceptual',
        prompt: 'Are the boundary values included when using WHERE price BETWEEN 10 AND 50?',
        codeLanguage: 'sql',
        options: [
          'Neither 10 nor 50 is included',
          'Yes — BETWEEN is inclusive of both 10 and 50 (price >= 10 AND price <= 50)',
          'Only 10 is included',
          'Only 50 is included',
        ],
        correctOptionIndex: 1,
        explanation:
          'SQL BETWEEN low AND high is inclusive on both ends.',
        skillCategory: 'BETWEEN Ranges',
      },
      {
        id: 'sql-q2-3',
        type: 'conceptual',
        prompt: 'Which filter is equivalent to WHERE status = \'paid\' OR status = \'shipped\'?',
        codeLanguage: 'sql',
        options: [
          "WHERE status IN ('paid', 'shipped')",
          "WHERE status BETWEEN 'paid' AND 'shipped'",
          "WHERE status NOT IN ('paid', 'shipped')",
          "WHERE status <> 'paid'",
        ],
        correctOptionIndex: 0,
        explanation:
          'IN (...) tests whether a column matches any item in a list, keeping multi-value OR filters concise.',
        skillCategory: 'IN & NOT IN',
      },
      {
        id: 'sql-q2-4',
        type: 'conceptual',
        prompt: 'What does WHERE status <> \'cancelled\' check?',
        codeLanguage: 'sql',
        options: [
          'Rows where status is equal to cancelled',
          'Rows where status is not equal to cancelled',
          'Rows where status starts with c',
          'Raises an invalid operator error',
        ],
        correctOptionIndex: 1,
        explanation:
          '<> (alongside !=) is the standard SQL not-equal comparison operator.',
        skillCategory: 'Comparison Operators',
      },
      {
        id: 'sql-q2-5',
        type: 'output_prediction',
        prompt: 'Which orders match WHERE amount > 100 AND status != \'refunded\'?',
        codeLanguage: 'sql',
        options: [
          'Orders that have amount > 100 OR are not refunded',
          'Only orders whose amount is strictly greater than 100 AND whose status is not refunded',
          'Orders equal to 100 that are refunded',
          'All rows in the orders table',
        ],
        correctOptionIndex: 1,
        explanation:
          'AND requires both predicates to be true, and > excludes 100 itself.',
        skillCategory: 'Compound Filtering',
      },
    ],
  },

  // -------------------------------------------------------------
  // MODULE 3 CHECKPOINT: PATTERN MATCHING & NULL HANDLING (Lessons 1-34 ONLY)
  // -------------------------------------------------------------
  {
    id: 'sql-mod-3-quiz',
    trackId: 'sql',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 3: Pattern Matching & NULL Handling',
    moduleIndex: 2,
    title: 'Checkpoint 3: Pattern Matching & NULL Handling',
    subtitle: 'Covers LIKE (%, _), NOT LIKE, IS NULL, COALESCE, and CASE WHEN',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'sql-q3-1',
        type: 'output_prediction',
        prompt: 'Which rows are returned by WHERE age = NULL?',
        codeLanguage: 'sql',
        codeSnippet: 'SELECT * FROM users WHERE age = NULL;',
        options: [
          'All users whose age is NULL',
          'Zero rows (empty result) because = NULL evaluates to UNKNOWN',
          'All users whose age is 0',
          'Raises a syntax error',
        ],
        correctOptionIndex: 1,
        explanation:
          'Comparing anything with NULL using = yields UNKNOWN, not TRUE. Always use WHERE age IS NULL or IS NOT NULL.',
        skillCategory: 'IS NULL',
      },
      {
        id: 'sql-q3-2',
        type: 'output_prediction',
        prompt: 'Which emails match the SQL LIKE pattern below?',
        codeLanguage: 'sql',
        codeSnippet: "SELECT * FROM clients WHERE email LIKE '_a%@gmail.com';",
        options: [
          'Any email ending in @gmail.com',
          'An email whose second character is "a" followed by anything before @gmail.com',
          'Emails starting with "a"',
          'Emails containing an underscore character',
        ],
        correctOptionIndex: 1,
        explanation:
          'In SQL LIKE, _ matches exactly 1 character and % matches 0 or more characters. _a% requires any 1 first char followed by "a".',
        skillCategory: 'LIKE Wildcards',
      },
      {
        id: 'sql-q3-3',
        type: 'output_prediction',
        prompt: 'What does COALESCE(discount, 0) return when discount is NULL vs 15?',
        codeLanguage: 'sql',
        codeSnippet: 'SELECT COALESCE(discount, 0) AS effective_discount FROM orders;',
        options: [
          '0 when discount is NULL, and 15 when discount is 15',
          'Always 0',
          'NULL when discount is NULL',
          '15 for all rows',
        ],
        correctOptionIndex: 0,
        explanation:
          'COALESCE returns its first non-NULL argument, making it ideal for substituting a default value for missing NULL cells.',
        skillCategory: 'COALESCE',
      },
      {
        id: 'sql-q3-4',
        type: 'output_prediction',
        prompt: 'What does this CASE expression output when stock is 0?',
        codeLanguage: 'sql',
        codeSnippet: "SELECT CASE WHEN stock > 0 THEN 'In Stock' ELSE 'Sold Out' END FROM products;",
        options: ['In Stock', 'Sold Out', 'NULL', '0'],
        correctOptionIndex: 1,
        explanation:
          'stock > 0 is false when stock is 0, so SQL falls into the ELSE branch and outputs Sold Out.',
        skillCategory: 'CASE WHEN',
      },
      {
        id: 'sql-q3-5',
        type: 'conceptual',
        prompt: 'How do you find products whose name does NOT contain the word "Pro"?',
        codeLanguage: 'sql',
        options: [
          "WHERE name NOT LIKE '%Pro%'",
          "WHERE name != '%Pro%'",
          "WHERE name LIKE 'Pro'",
          "WHERE name IS NOT 'Pro'",
        ],
        correctOptionIndex: 0,
        explanation:
          "NOT LIKE '%Pro%' negates substring wildcard matching, excluding any name containing 'Pro'.",
        skillCategory: 'NOT LIKE',
      },
    ],
  },

  // -------------------------------------------------------------
  // MODULE 4 CHECKPOINT: SORTING & PAGINATION (Lessons 1-44 ONLY)
  // -------------------------------------------------------------
  {
    id: 'sql-mod-4-quiz',
    trackId: 'sql',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 4: Sorting & Pagination',
    moduleIndex: 3,
    title: 'Checkpoint 4: Sorting & Pagination',
    subtitle: 'Covers ORDER BY ASC/DESC, multi-column sort, alias sort, and paging with LIMIT/OFFSET',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'sql-q4-1',
        type: 'conceptual',
        prompt: 'What is the logical SQL execution order across FROM, WHERE, SELECT, ORDER BY, and LIMIT?',
        codeLanguage: 'sql',
        options: [
          'FROM -> WHERE -> SELECT -> ORDER BY -> LIMIT',
          'SELECT -> FROM -> WHERE -> LIMIT -> ORDER BY',
          'ORDER BY -> FROM -> WHERE -> SELECT -> LIMIT',
          'WHERE -> FROM -> SELECT -> ORDER BY -> LIMIT',
        ],
        correctOptionIndex: 0,
        explanation:
          'SQL logically identifies source tables (FROM), filters rows (WHERE), projects columns (SELECT), sorts (ORDER BY), and finally truncates (LIMIT/OFFSET).',
        skillCategory: 'Execution Order',
      },
      {
        id: 'sql-q4-2',
        type: 'output_prediction',
        prompt: 'How does ORDER BY category ASC, price DESC sort rows?',
        codeLanguage: 'sql',
        codeSnippet: 'SELECT name, category, price FROM products ORDER BY category ASC, price DESC;',
        options: [
          'Sorts globally by price descending only',
          'Sorts alphabetically by category first, then breaks ties within each category from highest price to lowest',
          'Sorts category descending and price ascending',
          'Raises an ambiguity error',
        ],
        correctOptionIndex: 1,
        explanation:
          'Multi-column ORDER BY sorts by the primary expression first and uses subsequent expressions to break ties.',
        skillCategory: 'Multi-Column ORDER BY',
      },
      {
        id: 'sql-q4-3',
        type: 'output_prediction',
        prompt: 'With 10 items per page, which clause fetches Page 2 (items 11-20)?',
        codeLanguage: 'sql',
        options: [
          'LIMIT 10 OFFSET 0',
          'LIMIT 10 OFFSET 10',
          'LIMIT 20 OFFSET 10',
          'LIMIT 10 OFFSET 20',
        ],
        correctOptionIndex: 1,
        explanation:
          'Page 1 uses OFFSET 0, so Page 2 skips the first 10 rows (OFFSET 10) and takes the next 10 (LIMIT 10).',
        skillCategory: 'Pagination',
      },
      {
        id: 'sql-q4-4',
        type: 'conceptual',
        prompt: 'What is the default sort direction if you write ORDER BY created_at without ASC or DESC?',
        codeLanguage: 'sql',
        options: ['DESC (descending)', 'ASC (ascending)', 'Random order', 'SyntaxError'],
        correctOptionIndex: 1,
        explanation:
          'SQL defaults to ascending (ASC) order whenever direction is omitted.',
        skillCategory: 'ORDER BY Direction',
      },
      {
        id: 'sql-q4-5',
        type: 'conceptual',
        prompt: 'Why is ORDER BY price ASC LIMIT 3 better than LIMIT 3 alone for finding the 3 cheapest items?',
        codeLanguage: 'sql',
        options: [
          'Without ORDER BY, database row order is not guaranteed to be sorted by price',
          'LIMIT 3 without ORDER BY fails syntax validation',
          'ORDER BY increases price values by 3',
          'LIMIT only works with DESC',
        ],
        correctOptionIndex: 0,
        explanation:
          'Tables have no guaranteed intrinsic order; ORDER BY ensures you deterministically pick the lowest 3 prices before LIMIT 3 cuts the output.',
        skillCategory: 'Top-N Queries',
      },
    ],
  },

  // -------------------------------------------------------------
  // MODULE 5 CHECKPOINT: AGGREGATES & GROUP BY (Lessons 1-56 ONLY)
  // -------------------------------------------------------------
  {
    id: 'sql-mod-5-quiz',
    trackId: 'sql',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 5: Aggregates & GROUP BY',
    moduleIndex: 4,
    title: 'Checkpoint 5: Aggregates & GROUP BY',
    subtitle: 'Covers COUNT(*)/COUNT(col), SUM, AVG, MIN/MAX, ROUND, GROUP BY, and HAVING',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'sql-q5-1',
        type: 'conceptual',
        prompt: 'What is the crucial difference between COUNT(*) and COUNT(bonus)?',
        codeLanguage: 'sql',
        options: [
          'COUNT(*) counts all rows including NULLs; COUNT(bonus) ignores NULL values in bonus',
          'COUNT(bonus) counts NULLs; COUNT(*) skips NULLs',
          'COUNT(*) only works on integer keys',
          'They always return identical counts',
        ],
        correctOptionIndex: 0,
        explanation:
          'COUNT(*) counts every row regardless of NULL cells; COUNT(column) counts only rows where that column is NOT NULL.',
        skillCategory: 'COUNT(*) vs COUNT(col)',
      },
      {
        id: 'sql-q5-2',
        type: 'spot_the_bug',
        prompt: 'Why is this query invalid SQL?',
        codeLanguage: 'sql',
        codeSnippet: 'SELECT department, AVG(salary)\nFROM employees\nWHERE AVG(salary) > 60000\nGROUP BY department;',
        options: [
          'Aggregates cannot be used inside WHERE; group-level filters belong in HAVING after GROUP BY',
          'AVG() cannot be used with GROUP BY',
          'department cannot appear in SELECT',
          'GROUP BY must precede WHERE',
        ],
        correctOptionIndex: 0,
        explanation:
          'WHERE filters individual rows before grouping. Group aggregate conditions like AVG(salary) > 60000 must go in HAVING.',
        skillCategory: 'HAVING vs WHERE',
      },
      {
        id: 'sql-q5-3',
        type: 'output_prediction',
        prompt: 'A salaries column contains values: 100, 200, NULL. What does AVG(salary) return?',
        codeLanguage: 'sql',
        codeSnippet: 'SELECT AVG(salary) FROM employees;',
        options: ['100', '150', 'NULL', 'Error'],
        correctOptionIndex: 1,
        explanation:
          'AVG(), SUM(), MIN(), and MAX() ignore NULL rows, computing (100 + 200) / 2 = 150.',
        skillCategory: 'Aggregates & NULLs',
      },
      {
        id: 'sql-q5-4',
        type: 'output_prediction',
        prompt: 'What does this GROUP BY + HAVING query return?',
        codeLanguage: 'sql',
        codeSnippet: 'SELECT customer_id, COUNT(*)\nFROM orders\nGROUP BY customer_id\nHAVING COUNT(*) >= 2;',
        options: [
          'Only customers who placed 2 or more orders, with their order count',
          'Every individual order row',
          'Only the single customer with the most orders',
          'Total number of customers',
        ],
        correctOptionIndex: 0,
        explanation:
          'GROUP BY aggregates orders per customer_id, and HAVING COUNT(*) >= 2 keeps only customers with at least 2 orders.',
        skillCategory: 'GROUP BY & HAVING',
      },
      {
        id: 'sql-q5-5',
        type: 'conceptual',
        prompt: 'Which non-aggregated columns may legally appear in SELECT when GROUP BY is present?',
        codeLanguage: 'sql',
        options: [
          'Only columns listed in GROUP BY (or wrapped in aggregate functions)',
          'Any column in the table',
          'Only primary key columns',
          'No columns can appear alongside aggregates',
        ],
        correctOptionIndex: 0,
        explanation:
          'Standard SQL requires non-aggregated SELECT columns to match the GROUP BY columns so each group row is deterministic.',
        skillCategory: 'GROUP BY Rules',
      },
    ],
  },

  // -------------------------------------------------------------
  // MODULE 6 CHECKPOINT: MULTI-TABLE RELATIONAL JOINS (Lessons 1-70 ONLY)
  // -------------------------------------------------------------
  {
    id: 'sql-mod-6-quiz',
    trackId: 'sql',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 6: Multi-Table Relational JOINs',
    moduleIndex: 5,
    title: 'Checkpoint 6: Multi-Table JOINs',
    subtitle: 'Covers INNER JOIN, LEFT JOIN, IS NULL anti-joins, aliases, self-joins, CROSS JOIN, and ON vs WHERE',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'sql-q6-1',
        type: 'conceptual',
        prompt: 'What happens to unmatched left-table rows in a LEFT JOIN?',
        codeLanguage: 'sql',
        codeSnippet: 'SELECT * FROM users u LEFT JOIN orders o ON u.id = o.user_id;',
        options: [
          'They are excluded from the output',
          'They remain in the result set with NULL filled in for all right-table (orders) columns',
          'They raise a foreign key error',
          'They duplicate the first matched row',
        ],
        correctOptionIndex: 1,
        explanation:
          'LEFT JOIN preserves every row from the left table and fills unmatched right-table columns with NULL.',
        skillCategory: 'LEFT JOIN',
      },
      {
        id: 'sql-q6-2',
        type: 'output_prediction',
        prompt: 'If table_a has 4 rows and table_b has 5 rows, how many rows does CROSS JOIN return?',
        codeLanguage: 'sql',
        codeSnippet: 'SELECT * FROM table_a CROSS JOIN table_b;',
        options: ['9 rows', '20 rows', '5 rows', '1 row'],
        correctOptionIndex: 1,
        explanation:
          'CROSS JOIN computes the Cartesian product combining every row of table_a with every row of table_b: 4 * 5 = 20 rows.',
        skillCategory: 'CROSS JOIN',
      },
      {
        id: 'sql-q6-3',
        type: 'spot_the_bug',
        prompt: 'How does moving o.status = "shipped" from ON to WHERE affect a LEFT JOIN?',
        codeLanguage: 'sql',
        codeSnippet: "SELECT * FROM users u\nLEFT JOIN orders o ON u.id = o.user_id\nWHERE o.status = 'shipped';",
        options: [
          'Putting o.status in WHERE discards unmatched users (whose o.status is NULL), turning the LEFT JOIN into an INNER JOIN',
          'Both queries always return identical rows',
          'Filtering in ON is a syntax error',
          'WHERE runs before the join',
        ],
        correctOptionIndex: 0,
        explanation:
          'WHERE evaluates after the join, and NULL = "shipped" is UNKNOWN, eliminating users with zero orders. Put right-table optional filters in the ON clause.',
        skillCategory: 'Join Predicate Placement',
      },
      {
        id: 'sql-q6-4',
        type: 'conceptual',
        prompt: 'How do you list every user who has NEVER placed an order using LEFT JOIN?',
        codeLanguage: 'sql',
        options: [
          'LEFT JOIN orders o ON u.id = o.user_id WHERE o.id IS NULL',
          'INNER JOIN orders o ON u.id = o.user_id WHERE o.id IS NULL',
          'CROSS JOIN orders o',
          'LEFT JOIN orders o ON u.id <> o.user_id',
        ],
        correctOptionIndex: 0,
        explanation:
          'Unmatched rows from a LEFT JOIN have NULL in right-table columns, so WHERE o.id IS NULL isolates users without orders.',
        skillCategory: 'LEFT JOIN Anti-Pattern',
      },
      {
        id: 'sql-q6-5',
        type: 'conceptual',
        prompt: 'Which technique lets an employees table match each employee row to their manager row in the same table?',
        codeLanguage: 'sql',
        options: [
          'Self-join using two distinct table aliases (e.g., employees e LEFT JOIN employees m ON e.manager_id = m.id)',
          'DISTINCT without a JOIN',
          'CROSS JOIN without aliases',
          'ORDER BY manager_id',
        ],
        correctOptionIndex: 0,
        explanation:
          'A self-join joins a table to itself by assigning two separate aliases (e and m) to disambiguate columns.',
        skillCategory: 'Self Joins',
      },
    ],
  },

  // -------------------------------------------------------------
  // MODULE 7 CHECKPOINT: SUBQUERIES & NESTED QUERIES (Lessons 1-82 ONLY)
  // -------------------------------------------------------------
  {
    id: 'sql-mod-7-quiz',
    trackId: 'sql',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 7: Subqueries & Nested Queries',
    moduleIndex: 6,
    title: 'Checkpoint 7: Subqueries & Nested Queries',
    subtitle: 'Covers scalar subqueries, IN/NOT IN, derived tables, EXISTS/NOT EXISTS, and correlated subqueries',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'sql-q7-1',
        type: 'conceptual',
        prompt: 'What must be true of a scalar subquery used inside SELECT or WHERE price > (...)?',
        codeLanguage: 'sql',
        options: [
          'It must return at most a single value (1 column and at most 1 row)',
          'It must return at least 10 rows',
          'It cannot reference aggregate functions',
          'It must always use CROSS JOIN',
        ],
        correctOptionIndex: 0,
        explanation:
          'Scalar comparison operators like > expect a single value; returning multiple rows or columns from a scalar subquery causes an error.',
        skillCategory: 'Scalar Subqueries',
      },
      {
        id: 'sql-q7-2',
        type: 'spot_the_bug',
        prompt: 'What happens if a subquery inside WHERE id NOT IN (...) returns even one NULL value?',
        codeLanguage: 'sql',
        codeSnippet: 'SELECT * FROM users WHERE id NOT IN (SELECT user_id FROM banned_users);',
        options: [
          'NOT IN ignores NULLs automatically',
          'The NOT IN filter evaluates to UNKNOWN/FALSE for every row, returning zero rows',
          'SQL converts NULL to 0',
          'Only NULL rows are returned',
        ],
        correctOptionIndex: 1,
        explanation:
          'id NOT IN (1, NULL) expands to id != 1 AND id != NULL (UNKNOWN), collapsing the whole AND expression to UNKNOWN. Use NOT EXISTS or filter WHERE user_id IS NOT NULL.',
        skillCategory: 'NOT IN vs NULL Trap',
      },
      {
        id: 'sql-q7-3',
        type: 'conceptual',
        prompt: 'How does a correlated subquery differ from a regular uncorrelated subquery?',
        codeLanguage: 'sql',
        options: [
          'A correlated subquery references a column from the outer query and runs conceptually once per outer candidate row',
          'A correlated subquery cannot appear in WHERE',
          'A correlated subquery only works with CROSS JOIN',
          'Uncorrelated subqueries run slower on purpose',
        ],
        correctOptionIndex: 0,
        explanation:
          'Correlated subqueries refer to outer query aliases (e.g. WHERE o.user_id = u.id) and evaluate per outer row.',
        skillCategory: 'Correlated Subqueries',
      },
      {
        id: 'sql-q7-4',
        type: 'conceptual',
        prompt: 'What does EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.id) test?',
        codeLanguage: 'sql',
        options: [
          'Counts all columns inside orders',
          'Returns TRUE as soon as at least one matching row exists in the subquery, without returning its columns',
          'Requires the inner SELECT to list all table columns',
          'Replaces FROM users',
        ],
        correctOptionIndex: 1,
        explanation:
          'EXISTS is a fast boolean check that stops as soon as the subquery finds a single matching row.',
        skillCategory: 'EXISTS / NOT EXISTS',
      },
      {
        id: 'sql-q7-5',
        type: 'conceptual',
        prompt: 'What is a "derived table" in SQL?',
        codeLanguage: 'sql',
        codeSnippet: 'SELECT sub.category, sub.avg_p FROM (SELECT category, AVG(price) AS avg_p FROM products GROUP BY category) sub;',
        options: [
          'A permanent physical table created on disk',
          'A subquery placed inside the FROM clause and treated like an inline temporary result table',
          'A comment block',
          'A table with no columns',
        ],
        correctOptionIndex: 1,
        explanation:
          'Subqueries in FROM are derived tables (inline views) that let an outer query filter or aggregate pre-grouped results.',
        skillCategory: 'Derived Tables',
      },
    ],
  },

  // -------------------------------------------------------------
  // MODULE 8 CHECKPOINT: CTEs (WITH) (Lessons 1-92 ONLY)
  // -------------------------------------------------------------
  {
    id: 'sql-mod-8-quiz',
    trackId: 'sql',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 8: Common Table Expressions (WITH)',
    moduleIndex: 7,
    title: 'Checkpoint 8: Common Table Expressions (WITH)',
    subtitle: 'Covers WITH CTEs, column aliases, multiple CTEs, joining CTEs, and recursive CTEs',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'sql-q8-1',
        type: 'conceptual',
        prompt: 'What keyword introduces a Common Table Expression (CTE) before the main SELECT?',
        codeLanguage: 'sql',
        options: ['DEFINE', 'TEMP', 'WITH', 'ALIAS'],
        correctOptionIndex: 2,
        explanation:
          'CTEs start with the WITH keyword: WITH cte_name AS (SELECT ...) SELECT ... FROM cte_name;',
        skillCategory: 'WITH Syntax',
      },
      {
        id: 'sql-q8-2',
        type: 'conceptual',
        prompt: 'How do you define two CTEs (a and b) in a single query?',
        codeLanguage: 'sql',
        options: [
          'WITH a AS (...), b AS (...) SELECT ...',
          'WITH a AS (...) WITH b AS (...) SELECT ...',
          'WITH a AS (...) AND b AS (...) SELECT ...',
          'Two CTEs cannot exist in one SQL statement',
        ],
        correctOptionIndex: 0,
        explanation:
          'Multiple CTEs use a single WITH keyword followed by comma-separated definitions, and later CTEs can even query earlier ones.',
        skillCategory: 'Multiple CTEs',
      },
      {
        id: 'sql-q8-3',
        type: 'conceptual',
        prompt: 'Can a CTE defined at the top of a query be joined with a regular physical table?',
        codeLanguage: 'sql',
        options: [
          'Yes — a CTE behaves like a named temporary view for the duration of that query and can be JOINed freely',
          'No — CTEs can only appear alone in FROM',
          'Only if you use CROSS JOIN',
          'Only when WITH RECURSIVE is set',
        ],
        correctOptionIndex: 0,
        explanation:
          'You can INNER JOIN or LEFT JOIN CTEs with physical tables or other CTEs using table aliases.',
        skillCategory: 'Joining CTEs',
      },
      {
        id: 'sql-q8-4',
        type: 'conceptual',
        prompt: 'What are the two parts inside a recursive CTE (WITH RECURSIVE)?',
        codeLanguage: 'sql',
        options: [
          'An anchor (base) SELECT combined via UNION ALL with a recursive member that stops via a WHERE condition',
          'Two DELETE statements',
          'A HAVING clause and a LIMIT clause',
          'An INNER JOIN and a GROUP BY',
        ],
        correctOptionIndex: 0,
        explanation:
          'A recursive CTE seeds initial rows in an anchor query and iteratively expands them with UNION ALL until the termination condition stops yielding rows.',
        skillCategory: 'Recursive CTEs',
      },
      {
        id: 'sql-q8-5',
        type: 'conceptual',
        prompt: 'How long does a CTE exist in the database?',
        codeLanguage: 'sql',
        options: [
          'Permanently until manually dropped',
          'Only for the execution scope of the single SQL statement that defines it',
          'For 24 hours in disk cache',
          'Across all user sessions',
        ],
        correctOptionIndex: 1,
        explanation:
          'Unlike permanent tables or views, a CTE only lives for that single statement.',
        skillCategory: 'CTE Lifetime',
      },
    ],
  },

  // -------------------------------------------------------------
  // MODULE 9 CHECKPOINT: TEXT & STRING MANIPULATION (Lessons 1-102 ONLY)
  // -------------------------------------------------------------
  {
    id: 'sql-mod-9-quiz',
    trackId: 'sql',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 9: Text & String Manipulation',
    moduleIndex: 8,
    title: 'Checkpoint 9: Text & String Manipulation',
    subtitle: 'Covers UPPER/LOWER, LENGTH, || concatenation, SUBSTR, TRIM, REPLACE, and INSTR',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'sql-q9-1',
        type: 'output_prediction',
        prompt: 'What does this SQL string expression return?',
        codeLanguage: 'sql',
        codeSnippet: "SELECT UPPER(TRIM('  ada  '));",
        options: ["'  ADA  '", "'ADA'", "'ada'", "'  ada  '"],
        correctOptionIndex: 1,
        explanation:
          "TRIM() strips outer spaces to produce 'ada', and UPPER() converts it to 'ADA'.",
        skillCategory: 'TRIM & UPPER',
      },
      {
        id: 'sql-q9-2',
        type: 'output_prediction',
        prompt: 'What does SQLite/ANSI concatenation return here?',
        codeLanguage: 'sql',
        codeSnippet: "SELECT 'Dev' || '-' || 'Forge';",
        options: ['0', "'Dev-Forge'", "'Dev - Forge'", 'SyntaxError'],
        correctOptionIndex: 1,
        explanation:
          'The || operator concatenates string expressions in SQLite and standard SQL (whereas + is numeric addition).',
        skillCategory: 'String Concatenation (||)',
      },
      {
        id: 'sql-q9-3',
        type: 'output_prediction',
        prompt: 'Remembering SQL SUBSTR is 1-based, what does SUBSTR(\'DevForge\', 4, 5) return?',
        codeLanguage: 'sql',
        codeSnippet: "SELECT SUBSTR('DevForge', 4, 5);",
        options: ["'DevFo'", "'Forge'", "'evFor'", "'orge'"],
        correctOptionIndex: 1,
        explanation:
          "SQL string positions start at 1: position 4 of 'DevForge' is 'F', and length 5 extracts 'Forge'.",
        skillCategory: 'SUBSTR()',
      },
      {
        id: 'sql-q9-4',
        type: 'output_prediction',
        prompt: 'What value does INSTR return when looking up "@" inside "ada@dev.io"?',
        codeLanguage: 'sql',
        codeSnippet: "SELECT INSTR('ada@dev.io', '@');",
        options: ['3', '4', '0', '1'],
        correctOptionIndex: 1,
        explanation:
          "INSTR returns the 1-based index of the first occurrence ('a'=1, 'd'=2, 'a'=3, '@'=4), or 0 if not found.",
        skillCategory: 'INSTR()',
      },
      {
        id: 'sql-q9-5',
        type: 'output_prediction',
        prompt: 'What does REPLACE(\'2026-12-08\', \'-\', \'/\') return?',
        codeLanguage: 'sql',
        options: ["'2026/12-08'", "'2026/12/08'", "'20261208'", "'12/08/2026'"],
        correctOptionIndex: 1,
        explanation:
          "REPLACE(str, old, new) replaces every matching occurrence of '-' with '/', giving '2026/12/08'.",
        skillCategory: 'REPLACE()',
      },
    ],
  },

  // -------------------------------------------------------------
  // MODULE 10 CHECKPOINT: DATE & TIME CALCULATIONS (Lessons 1-112 ONLY)
  // -------------------------------------------------------------
  {
    id: 'sql-mod-10-quiz',
    trackId: 'sql',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 10: Date & Time Calculations',
    moduleIndex: 9,
    title: 'Checkpoint 10: Date & Time Calculations',
    subtitle: 'Covers DATE(), strftime(), +N days/-N months modifiers, date ranges, and JULIANDAY()',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'sql-q10-1',
        type: 'output_prediction',
        prompt: 'What does strftime(\'%Y-%m\', \'2026-12-08\') extract?',
        codeLanguage: 'sql',
        codeSnippet: "SELECT strftime('%Y-%m', '2026-12-08');",
        options: ["'2026'", "'12-08'", "'2026-12'", "'2026-12-08'"],
        correctOptionIndex: 2,
        explanation:
          "%Y extracts the 4-digit year and %m extracts the 2-digit month, producing '2026-12' for monthly grouping.",
        skillCategory: 'strftime()',
      },
      {
        id: 'sql-q10-2',
        type: 'output_prediction',
        prompt: 'What date does DATE(\'2026-12-01\', \'+7 days\') compute?',
        codeLanguage: 'sql',
        codeSnippet: "SELECT DATE('2026-12-01', '+7 days');",
        options: ["'2026-12-07'", "'2026-12-08'", "'2026-12-01'", "'2027-01-01'"],
        correctOptionIndex: 1,
        explanation:
          "Adding the '+7 days' modifier to 2026-12-01 returns '2026-12-08'.",
        skillCategory: 'Date Modifiers',
      },
      {
        id: 'sql-q10-3',
        type: 'output_prediction',
        prompt: 'How do you calculate the exact number of days between two ISO date strings in SQLite?',
        codeLanguage: 'sql',
        options: [
          'JULIANDAY(end_date) - JULIANDAY(start_date)',
          'SUBSTR(end_date) - SUBSTR(start_date)',
          'LENGTH(end_date) - LENGTH(start_date)',
          'end_date + start_date',
        ],
        correctOptionIndex: 0,
        explanation:
          'JULIANDAY() converts dates into continuous fractional days, so subtracting two JULIANDAY values gives the day difference.',
        skillCategory: 'JULIANDAY()',
      },
      {
        id: 'sql-q10-4',
        type: 'conceptual',
        prompt: 'Why is filtering ISO dates with BETWEEN \'2026-01-01\' AND \'2026-01-31\' reliable for DATE values?',
        codeLanguage: 'sql',
        options: [
          'ISO YYYY-MM-DD strings sort in the exact same order lexicographically as chronologically',
          'BETWEEN ignores months completely',
          'SQL converts dates to random integers',
          'ISO dates are always 4 characters long',
        ],
        correctOptionIndex: 0,
        explanation:
          'Zero-padded YYYY-MM-DD strings align lexicographical string sorting directly with chronological calendar order.',
        skillCategory: 'Date Range Filtering',
      },
      {
        id: 'sql-q10-5',
        type: 'output_prediction',
        prompt: 'What does DATE(\'now\', \'-1 month\') return relative to today?',
        codeLanguage: 'sql',
        options: [
          'The date one month in the future',
          'The date one calendar month before today',
          'Yesterday only',
          'NULL',
        ],
        correctOptionIndex: 1,
        explanation:
          "DATE('now', '-1 month') subtracts one calendar month from the current UTC date.",
        skillCategory: "DATE('now')",
      },
    ],
  },

  // -------------------------------------------------------------
  // MODULE 11 CHECKPOINT: DATA MODIFICATION (Lessons 1-122 ONLY)
  // -------------------------------------------------------------
  {
    id: 'sql-mod-11-quiz',
    trackId: 'sql',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 11: Data Modification (INSERT, UPDATE, DELETE)',
    moduleIndex: 10,
    title: 'Checkpoint 11: Data Modification (DML)',
    subtitle: 'Covers INSERT INTO, multi-row inserts, UPDATE ... SET, safe WHERE clauses, DELETE FROM, and upsert',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'sql-q11-1',
        type: 'spot_the_bug',
        prompt: 'What happens if you run UPDATE users SET role = \'vip\'; without a WHERE clause?',
        codeLanguage: 'sql',
        codeSnippet: "UPDATE users SET role = 'vip';",
        options: [
          'Only the first row is updated',
          'Every single row in the users table is updated to vip',
          'SQL rejects the statement automatically',
          'Only NULL roles are updated',
        ],
        correctOptionIndex: 1,
        explanation:
          'Omitting WHERE on UPDATE or DELETE applies the change to ALL rows in the table — always test your WHERE condition with SELECT first.',
        skillCategory: 'Safe UPDATE / DELETE',
      },
      {
        id: 'sql-q11-2',
        type: 'output_prediction',
        prompt: 'What does this UPDATE statement compute for rows where category = \'books\'?',
        codeLanguage: 'sql',
        codeSnippet: "UPDATE products SET price = price * 1.10 WHERE category = 'books';",
        options: [
          'Sets price to 1.10',
          'Increases price by 10% for books only',
          'Deletes all books',
          'Raises a syntax error because price appears on both sides',
        ],
        correctOptionIndex: 1,
        explanation:
          'UPDATE reads the current row’s price on the right-hand side and multiplies it by 1.10 for matching rows.',
        skillCategory: 'Bulk Price Updates',
      },
      {
        id: 'sql-q11-3',
        type: 'conceptual',
        prompt: 'What is the syntax to insert two new rows in a single INSERT statement?',
        codeLanguage: 'sql',
        options: [
          "INSERT INTO tags (name) VALUES ('py'), ('sql');",
          "INSERT INTO tags (name) VALUES ('py') AND ('sql');",
          "INSERT 2 INTO tags (name) VALUES ('py', 'sql');",
          "UPDATE tags ADD ('py'), ('sql');",
        ],
        correctOptionIndex: 0,
        explanation:
          'Multiple row tuples separated by commas after VALUES insert multiple records in one statement.',
        skillCategory: 'Multi-Row INSERT',
      },
      {
        id: 'sql-q11-4',
        type: 'conceptual',
        prompt: 'How do you delete orders belonging to inactive users using a subquery?',
        codeLanguage: 'sql',
        options: [
          'DELETE FROM orders WHERE user_id IN (SELECT id FROM users WHERE active = 0);',
          'REMOVE FROM orders WHERE active = 0;',
          'DROP orders WHERE user_id = 0;',
          'DELETE * FROM orders GROUP BY user_id;',
        ],
        correctOptionIndex: 0,
        explanation:
          'DELETE FROM table WHERE col IN (SELECT ...) removes only rows matching the subquery result set.',
        skillCategory: 'Subquery DELETE',
      },
      {
        id: 'sql-q11-5',
        type: 'conceptual',
        prompt: 'What does INSERT OR REPLACE do in SQLite when a primary/unique key conflict occurs?',
        codeLanguage: 'sql',
        options: [
          'Ignores the new row silently',
          'Deletes the conflicting existing row and inserts the new row in its place',
          'Crashes the database',
          'Duplicates the primary key',
        ],
        correctOptionIndex: 1,
        explanation:
          'INSERT OR REPLACE resolves key conflicts by replacing the conflicting record with the new row.',
        skillCategory: 'Upsert Behavior',
      },
    ],
  },

  // -------------------------------------------------------------
  // MODULE 12 CHECKPOINT: SCHEMA ARCHITECTURE (Lessons 1-132 ONLY)
  // -------------------------------------------------------------
  {
    id: 'sql-mod-12-quiz',
    trackId: 'sql',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 12: Schema Architecture (CREATE, ALTER, DROP)',
    moduleIndex: 11,
    title: 'Checkpoint 12: Schema Architecture (DDL)',
    subtitle: 'Covers CREATE TABLE, NOT NULL, DEFAULT, UNIQUE, REFERENCES, ALTER TABLE, DROP TABLE, CREATE INDEX',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'sql-q12-1',
        type: 'conceptual',
        prompt: 'What is the difference between a UNIQUE constraint and a PRIMARY KEY?',
        codeLanguage: 'sql',
        options: [
          'A table can have only one PRIMARY KEY, whereas it can have multiple UNIQUE columns (e.g. email and slug)',
          'UNIQUE only allows integer numbers',
          'PRIMARY KEY allows duplicate values',
          'There is no difference at all',
        ],
        correctOptionIndex: 0,
        explanation:
          'Every table has at most one PRIMARY KEY identifying rows, while UNIQUE constraints can enforce uniqueness on additional columns like email.',
        skillCategory: 'UNIQUE vs PRIMARY KEY',
      },
      {
        id: 'sql-q12-2',
        type: 'conceptual',
        prompt: 'What does REFERENCES users(id) enforce on an orders.user_id column?',
        codeLanguage: 'sql',
        options: [
          'Foreign key referential integrity ensuring orders.user_id corresponds to an existing users.id',
          'Automatic sorting by user_id',
          'Encrypts the user_id column',
          'Drops the users table when orders is empty',
        ],
        correctOptionIndex: 0,
        explanation:
          'REFERENCES declares a foreign key linking child rows cleanly to valid parent primary keys.',
        skillCategory: 'Foreign Keys',
      },
      {
        id: 'sql-q12-3',
        type: 'conceptual',
        prompt: 'What is the difference between DELETE FROM logs; and DROP TABLE logs;?',
        codeLanguage: 'sql',
        options: [
          'DELETE removes all rows while keeping the empty table schema; DROP TABLE permanently deletes both rows and the table definition',
          'DROP TABLE only deletes NULL rows',
          'DELETE removes the table schema permanently',
          'Both do the exact same thing',
        ],
        correctOptionIndex: 0,
        explanation:
          'DELETE is DML on row data; DROP TABLE is DDL that removes the entire table structure and indexes.',
        skillCategory: 'DELETE vs DROP TABLE',
      },
      {
        id: 'sql-q12-4',
        type: 'conceptual',
        prompt: 'How do you add a new status column to an existing orders table?',
        codeLanguage: 'sql',
        options: [
          "ALTER TABLE orders ADD COLUMN status TEXT DEFAULT 'pending';",
          "UPDATE TABLE orders ADD status TEXT;",
          "INSERT COLUMN status INTO orders;",
          "CREATE COLUMN orders.status;",
        ],
        correctOptionIndex: 0,
        explanation:
          'ALTER TABLE ... ADD COLUMN appends a new column to an existing table definition.',
        skillCategory: 'ALTER TABLE',
      },
      {
        id: 'sql-q12-5',
        type: 'conceptual',
        prompt: 'What is the trade-off of creating indexes with CREATE INDEX on a table?',
        codeLanguage: 'sql',
        options: [
          'Reads and WHERE/JOIN lookups become much faster, while INSERT/UPDATE/DELETE pay a small write overhead to maintain the index',
          'Indexes speed up writes and slow down reads',
          'Indexes compress row values to 0 bytes',
          'Indexes can only be added to empty databases',
        ],
        correctOptionIndex: 0,
        explanation:
          'B-tree indexes turn full table scans into fast lookups at the cost of extra disk space and slightly slower writes.',
        skillCategory: 'CREATE INDEX',
      },
    ],
  },

  // -------------------------------------------------------------
  // MODULE 13 CHECKPOINT: WINDOW FUNCTIONS (Lessons 1-144 ONLY)
  // -------------------------------------------------------------
  {
    id: 'sql-mod-13-quiz',
    trackId: 'sql',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 13: Window Functions (OVER, RANK, LAG)',
    moduleIndex: 12,
    title: 'Checkpoint 13: Window Functions',
    subtitle: 'Covers OVER(), ROW_NUMBER, RANK vs DENSE_RANK, PARTITION BY, running SUM, LAG/LEAD, FIRST_VALUE, NTILE',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'sql-q13-1',
        type: 'conceptual',
        prompt: 'How do window functions like SUM(amount) OVER(...) differ from GROUP BY?',
        codeLanguage: 'sql',
        options: [
          'GROUP BY collapses rows into one row per group; window functions keep all detail rows intact while adding an analytical column',
          'Window functions always return only 1 row total',
          'OVER() deletes duplicate rows',
          'GROUP BY cannot use SUM()',
        ],
        correctOptionIndex: 0,
        explanation:
          'Window functions compute aggregates across a sliding or partitioned window without collapsing the individual rows.',
        skillCategory: 'OVER() Semantics',
      },
      {
        id: 'sql-q13-2',
        type: 'output_prediction',
        prompt: 'Given scores [100, 100, 90] sorted descending, what values do RANK() vs DENSE_RANK() assign?',
        codeLanguage: 'sql',
        codeSnippet: 'SELECT score,\n  RANK() OVER (ORDER BY score DESC) AS r,\n  DENSE_RANK() OVER (ORDER BY score DESC) AS dr\nFROM results;',
        options: [
          'RANK gives 1, 1, 3; DENSE_RANK gives 1, 1, 2',
          'RANK gives 1, 1, 2; DENSE_RANK gives 1, 1, 3',
          'Both give 1, 2, 3',
          'Both give 1, 1, 2',
        ],
        correctOptionIndex: 0,
        explanation:
          'RANK() leaves gaps after ties (1, 1, 3), whereas DENSE_RANK() produces consecutive integers without gaps (1, 1, 2).',
        skillCategory: 'RANK vs DENSE_RANK',
      },
      {
        id: 'sql-q13-3',
        type: 'conceptual',
        prompt: 'What does PARTITION BY category inside OVER(...) do?',
        codeLanguage: 'sql',
        options: [
          'Resets the window calculation separately for each distinct category group',
          'Drops rows where category is NULL',
          'Creates physical partitions on disk',
          'Converts categories into numbers',
        ],
        correctOptionIndex: 0,
        explanation:
          'PARTITION BY splits the rows into independent partitions (like GROUP BY for windows) before ranking or summing.',
        skillCategory: 'PARTITION BY',
      },
      {
        id: 'sql-q13-4',
        type: 'conceptual',
        prompt: 'Which window function inspects the previous row’s value (e.g., yesterday’s revenue) to compute growth delta?',
        codeLanguage: 'sql',
        options: ['LEAD()', 'LAG()', 'NTILE()', 'ROW_NUMBER()'],
        correctOptionIndex: 1,
        explanation:
          'LAG(col) looks backward to the preceding row in the window, whereas LEAD(col) looks forward to the next row.',
        skillCategory: 'LAG() & LEAD()',
      },
      {
        id: 'sql-q13-5',
        type: 'output_prediction',
        prompt: 'What does NTILE(4) OVER (ORDER BY spend DESC) assign to every row?',
        codeLanguage: 'sql',
        options: [
          'Only rows in the top 4',
          'A quartile bucket number from 1 to 4 dividing the sorted rows into 4 roughly equal groups',
          'The 4th highest spend amount',
          'Multiplies spend by 4',
        ],
        correctOptionIndex: 1,
        explanation:
          'NTILE(n) divides ordered rows into n approximately equal buckets numbered 1 through n.',
        skillCategory: 'NTILE(4)',
      },
    ],
  },

  // -------------------------------------------------------------
  // MODULE 14 CHECKPOINT: BI CAPSTONES (Lessons 1-144 + Capstones)
  // -------------------------------------------------------------
  {
    id: 'sql-mod-14-quiz',
    trackId: 'sql',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 14: Real-World Business Intelligence Capstones',
    moduleIndex: 13,
    title: 'Checkpoint 14: Business Intelligence Capstones',
    subtitle: 'Covers multi-step BI revenue dashboards, VIP retention, inventory risk, cohorts, and fraud anomalies',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'sql-q14-1',
        type: 'conceptual',
        prompt: 'Why does an Executive Revenue Dashboard exclude orders with status IN (\'cancelled\', \'refunded\') before summing?',
        codeLanguage: 'sql',
        options: [
          'To report net realized revenue instead of inflating gross sales with cancelled/refunded orders',
          'Because SQL SUM() cannot process cancelled strings',
          'Because WHERE must always follow HAVING',
          'To force a CROSS JOIN',
        ],
        correctOptionIndex: 0,
        explanation:
          'Accurate BI dashboards filter out cancelled or refunded transactions before computing realized revenue KPIs.',
        skillCategory: 'Revenue Analytics',
      },
      {
        id: 'sql-q14-2',
        type: 'conceptual',
        prompt: 'In an Inventory Reorder Risk query, which condition flags items dangerously low on stock?',
        codeLanguage: 'sql',
        options: [
          'stock_qty <= reorder_threshold',
          'stock_qty > price',
          'category IS NULL',
          'LIMIT 1',
        ],
        correctOptionIndex: 0,
        explanation:
          'Comparing remaining stock_qty against each SKU’s reorder_threshold catches items needing immediate restocking.',
        skillCategory: 'Inventory Risk Matrix',
      },
      {
        id: 'sql-q14-3',
        type: 'conceptual',
        prompt: 'How do you identify repeat customers in a single CTE or GROUP BY query?',
        codeLanguage: 'sql',
        options: [
          'GROUP BY user_id HAVING COUNT(DISTINCT order_id) >= 2',
          'SELECT DISTINCT user_id FROM orders LIMIT 2',
          'ORDER BY user_id DESC',
          'CROSS JOIN users',
        ],
        correctOptionIndex: 0,
        explanation:
          'Grouping by user_id and keeping HAVING COUNT(*) >= 2 (or COUNT(DISTINCT order_id) >= 2) selects repeat purchasers.',
        skillCategory: 'Cohort Retention',
      },
      {
        id: 'sql-q14-4',
        type: 'conceptual',
        prompt: 'How can a window query detect transaction anomalies where an order is 3x larger than a user’s historical average?',
        codeLanguage: 'sql',
        options: [
          'Compare amount against 3 * AVG(amount) OVER (PARTITION BY user_id)',
          'Use DROP TABLE orders',
          'Use UPPER(amount)',
          'Use OFFSET 3',
        ],
        correctOptionIndex: 0,
        explanation:
          'AVG(amount) OVER (PARTITION BY user_id) keeps each order alongside that customer’s baseline average so outliers stand out cleanly.',
        skillCategory: 'Anomaly Detection',
      },
      {
        id: 'sql-q14-5',
        type: 'conceptual',
        prompt: 'Why are CTEs paired with window functions in financial ledger audits?',
        codeLanguage: 'sql',
        options: [
          'CTEs stage clean per-period totals first so the outer query can run LAG() / running SUM() OVER() cleanly',
          'Window functions cannot read CTEs',
          'CTEs disable ACID rules',
          'CTEs automatically email reports',
        ],
        correctOptionIndex: 0,
        explanation:
          'Staging aggregated monthly rows in a CTE makes running balances and period-over-period LAG deltas readable and bug-free.',
        skillCategory: 'Financial Ledgers',
      },
    ],
  },

  // -------------------------------------------------------------
  // MODULE 15 CHECKPOINT: DATABASE OPTIMIZATION & SECURITY
  // -------------------------------------------------------------
  {
    id: 'sql-mod-15-quiz',
    trackId: 'sql',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 15: Database Optimization & Security',
    moduleIndex: 14,
    title: 'Checkpoint 15: Database Optimization & Security',
    subtitle: 'Covers EXPLAIN QUERY PLAN, covering indexes, triggers, SQL injection defense, and transactions',
    passingScorePercent: 70,
    xpReward: 150,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'sql-q15-1',
        type: 'conceptual',
        prompt: 'In EXPLAIN QUERY PLAN output, what is the performance difference between SCAN TABLE and SEARCH TABLE USING INDEX?',
        codeLanguage: 'sql',
        options: [
          'SCAN TABLE reads every row in the table; SEARCH TABLE USING INDEX jumps directly via an index',
          'SCAN TABLE is always faster on million-row tables',
          'SEARCH TABLE deletes rows automatically',
          'They have identical performance',
        ],
        correctOptionIndex: 0,
        explanation:
          'A full SCAN checks every row (O(N)), while SEARCH USING INDEX uses a B-tree index (O(log N)).',
        skillCategory: 'EXPLAIN QUERY PLAN',
      },
      {
        id: 'sql-q15-2',
        type: 'conceptual',
        prompt: 'What makes a "covering index" faster than a standard index on a single column?',
        codeLanguage: 'sql',
        options: [
          'It includes all columns needed by the SELECT and WHERE clauses, so the engine answers the query from the index without reading the main table',
          'It deletes old columns automatically',
          'It disables WHERE filtering',
          'It forces a full table scan',
        ],
        correctOptionIndex: 0,
        explanation:
          'When every requested column lives inside the index itself, SQLite/SQL avoids extra table-row lookups (USING COVERING INDEX).',
        skillCategory: 'Covering Indexes',
      },
      {
        id: 'sql-q15-3',
        type: 'spot_the_bug',
        prompt: 'Why is building SQL via string concatenation vulnerable to SQL injection, and how do you fix it?',
        codeLanguage: 'sql',
        codeSnippet: 'query = "SELECT * FROM users WHERE email = \'" + userInput + "\'"',
        options: [
          'Attackers can inject SQL syntax like \' OR \'1\'=\'1; always use parameterized queries (? / $1 placeholders) instead',
          'String concatenation is always safe as long as you use UPPER()',
          'SQLite does not support single quotes',
          'Adding a comment fixes SQL injection',
        ],
        correctOptionIndex: 0,
        explanation:
          'Parameterized queries bind untrusted user input strictly as data literals, never as executable SQL syntax.',
        skillCategory: 'SQL Injection Defense',
      },
      {
        id: 'sql-q15-4',
        type: 'conceptual',
        prompt: 'What happens if an error occurs halfway through a BEGIN TRANSACTION block and you execute ROLLBACK?',
        codeLanguage: 'sql',
        options: [
          'Only the last statement is kept',
          'Every change made since BEGIN TRANSACTION is undone atomically, leaving the database consistent',
          'The whole table is dropped',
          'COMMIT is run automatically',
        ],
        correctOptionIndex: 1,
        explanation:
          'Transactions provide atomicity: either all operations commit together (COMMIT) or none take effect (ROLLBACK).',
        skillCategory: 'Transactions & ACID',
      },
      {
        id: 'sql-q15-5',
        type: 'conceptual',
        prompt: 'What does PRAGMA table_info(users); return in SQLite?',
        codeLanguage: 'sql',
        options: [
          'All user passwords',
          'Column metadata for users (cid, name, type, notnull, dflt_value, pk)',
          'Deletes all rows from users',
          'Rebuilds all indexes on disk',
        ],
        correctOptionIndex: 1,
        explanation:
          'PRAGMA table_info(table) introspects schema column names, types, NOT NULL flags, defaults, and primary key status.',
        skillCategory: 'Schema Introspection',
      },
    ],
  },

  // -------------------------------------------------------------
  // SQL FINAL CERTIFICATION EXAM (20 QUESTIONS SERVED BY SERVER)
  // -------------------------------------------------------------
  {
    id: 'sql-final-exam',
    trackId: 'sql',
    kind: 'final_exam',
    title: 'SQL Database Mastery: Final Certification Exam',
    subtitle: 'Comprehensive 20-question evaluation of SQL querying, schema, and performance',
    passingScorePercent: 70,
    xpReward: 300,
    timeLimitSeconds: 1200,
    questions: [],
  },
];

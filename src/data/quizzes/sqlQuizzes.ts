import { CourseQuiz } from '../../types/quiz';

export const SQL_QUIZZES: CourseQuiz[] = [
  // -------------------------------------------------------------
  // MODULE CHECKPOINT 1: FOUNDATIONS & FILTERING
  // -------------------------------------------------------------
  {
    id: 'sql-mod-1-quiz',
    trackId: 'sql',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 1: Database Foundations',
    moduleIndex: 0,
    title: 'Checkpoint 1: Database Foundations & WHERE Clauses',
    subtitle: 'SELECT, WHERE, column aliases, NULL handling, and basic operators',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'sql-q1-1',
        type: 'output_prediction',
        prompt: 'Which records are returned by this query involving NULL values?',
        codeLanguage: 'sql',
        codeSnippet: 'SELECT * FROM users WHERE age = NULL;',
        options: [
          'All users whose age is NULL',
          'Zero rows (always empty)',
          'All users whose age is 0',
          'Raises a syntax error'
        ],
        correctOptionIndex: 1,
        explanation: 'In SQL three-valued logic, comparing anything with NULL using "=" evaluates to UNKNOWN, not TRUE. To find null values, you must use "WHERE age IS NULL".',
        skillCategory: 'Three-Valued Logic & NULL'
      },
      {
        id: 'sql-q1-2',
        type: 'conceptual',
        prompt: 'What is the logical order of query execution for SELECT, FROM, WHERE, and ORDER BY?',
        codeLanguage: 'sql',
        options: [
          'FROM -> WHERE -> SELECT -> ORDER BY',
          'SELECT -> FROM -> WHERE -> ORDER BY',
          'WHERE -> FROM -> SELECT -> ORDER BY',
          'FROM -> SELECT -> WHERE -> ORDER BY'
        ],
        correctOptionIndex: 0,
        explanation: 'SQL executes queries conceptually in this order: FROM (gather source tables), WHERE (filter rows), SELECT (project desired columns), and finally ORDER BY (sort output).',
        skillCategory: 'Query Execution Order'
      },
      {
        id: 'sql-q1-3',
        type: 'output_prediction',
        prompt: 'How many rows will this LIMIT and OFFSET query return from a 10-row table?',
        codeLanguage: 'sql',
        codeSnippet: 'SELECT * FROM products LIMIT 3 OFFSET 8;',
        options: [
          '3 rows',
          '2 rows',
          '8 rows',
          '0 rows'
        ],
        correctOptionIndex: 1,
        explanation: 'OFFSET 8 skips the first 8 rows (rows 1-8). Only 2 rows remain in the 10-row table (rows 9 and 10), so despite LIMIT 3, only the remaining 2 rows are returned.',
        skillCategory: 'Pagination & LIMIT'
      },
      {
        id: 'sql-q1-4',
        type: 'spot_the_bug',
        prompt: 'How does operator precedence affect this WHERE condition?',
        codeLanguage: 'sql',
        codeSnippet: 'SELECT name FROM employees\nWHERE department = "Sales" OR department = "HR" AND salary > 50000;',
        options: [
          'AND has higher precedence than OR, so it evaluates: (HR AND salary > 50000) OR Sales',
          'OR has higher precedence than AND, so it evaluates (Sales OR HR) AND salary > 50000',
          'SQL evaluates strictly left-to-right regardless of operators',
          'Raises an operator ambiguity syntax error'
        ],
        correctOptionIndex: 0,
        explanation: 'In SQL, AND takes precedence over OR. Without explicit parentheses, all Sales employees will be returned regardless of salary, plus only HR employees earning > 50000.',
        skillCategory: 'Operator Precedence'
      },
      {
        id: 'sql-q1-5',
        type: 'output_prediction',
        prompt: 'What pattern matches the LIKE clause below?',
        codeLanguage: 'sql',
        codeSnippet: 'SELECT * FROM clients WHERE email LIKE "_a%@gmail.com";',
        options: [
          'Any email ending in @gmail.com',
          'An email whose second character is "a", followed by anything before @gmail.com',
          'An email starting with "a" exactly',
          'An email with an underscore at the start'
        ],
        correctOptionIndex: 1,
        explanation: 'In SQL LIKE patterns, "_" matches exactly one single character, while "%" matches zero or more characters. "_a%" requires exactly one character followed by "a", then any characters.',
        skillCategory: 'Pattern Matching'
      }
    ]
  },

  // -------------------------------------------------------------
  // MODULE CHECKPOINT 2: AGGREGATES & GROUP BY
  // -------------------------------------------------------------
  {
    id: 'sql-mod-2-quiz',
    trackId: 'sql',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 5: Aggregates & Grouping',
    moduleIndex: 4,
    title: 'Checkpoint 2: Aggregations & GROUP BY',
    subtitle: 'COUNT, SUM, AVG, GROUP BY, and HAVING filtering',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'sql-q2-1',
        type: 'conceptual',
        prompt: 'What is the crucial difference between COUNT(*) and COUNT(column_name)?',
        codeLanguage: 'sql',
        codeSnippet: 'COUNT(*)  vs  COUNT(bonus)',
        options: [
          'COUNT(*) counts all rows including NULLs; COUNT(column_name) ignores NULL values',
          'COUNT(column_name) counts all rows including NULLs; COUNT(*) ignores NULL values',
          'COUNT(*) only works on numeric primary keys',
          'There is no difference; they always return the same number'
        ],
        correctOptionIndex: 0,
        explanation: 'COUNT(*) counts every row returned by the query regardless of contents. COUNT(column_name) counts only rows where that specific column is NOT NULL.',
        skillCategory: 'Aggregates & NULLs'
      },
      {
        id: 'sql-q2-2',
        type: 'spot_the_bug',
        prompt: 'Why does this query raise a syntax error?',
        codeLanguage: 'sql',
        codeSnippet: 'SELECT department, AVG(salary)\nFROM employees\nWHERE AVG(salary) > 60000\nGROUP BY department;',
        options: [
          'Aggregate functions cannot appear in the WHERE clause; use HAVING instead',
          'department cannot be selected alongside an aggregate',
          'AVG() only works on integer values',
          'GROUP BY must precede the WHERE clause'
        ],
        correctOptionIndex: 0,
        explanation: 'The WHERE clause filters individual rows before grouping occurs. To filter aggregated group statistics (like AVG(salary) > 60000), you must use the HAVING clause after GROUP BY.',
        skillCategory: 'HAVING vs WHERE'
      },
      {
        id: 'sql-q2-3',
        type: 'output_prediction',
        prompt: 'If a table has salaries: 100, 200, NULL. What does AVG(salary) return?',
        codeLanguage: 'sql',
        codeSnippet: 'SELECT AVG(salary) FROM employees;',
        options: [
          '100 (divided by 3)',
          '150 (divided by 2)',
          'NULL',
          'Raises an ArithmeticError'
        ],
        correctOptionIndex: 1,
        explanation: 'SQL aggregate functions like AVG(), SUM(), MIN(), and MAX() completely ignore NULL values when calculating averages. (100 + 200) / 2 = 150.',
        skillCategory: 'Aggregates'
      },
      {
        id: 'sql-q2-4',
        type: 'output_prediction',
        prompt: 'What does this query return from an orders table with multiple customers?',
        codeLanguage: 'sql',
        codeSnippet: 'SELECT customer_id, COUNT(*)\nFROM orders\nGROUP BY customer_id\nHAVING COUNT(*) >= 2;',
        options: [
          'All orders with 2 or more items',
          'Only customers who have placed 2 or more orders, along with their order counts',
          'The total number of customers in the database',
          'All customers sorted by order date'
        ],
        correctOptionIndex: 1,
        explanation: 'GROUP BY customer_id groups rows by each customer, and HAVING COUNT(*) >= 2 filters the resulting groups to only keep customers with at least 2 order rows.',
        skillCategory: 'GROUP BY & HAVING'
      },
      {
        id: 'sql-q2-5',
        type: 'conceptual',
        prompt: 'Which columns can be included in the SELECT clause when GROUP BY is used?',
        codeLanguage: 'sql',
        options: [
          'Only columns in the GROUP BY clause or columns wrapped in aggregate functions (SUM, AVG, etc.)',
          'Any column from the table arbitrarily',
          'Only primary key columns',
          'Only aggregate functions; no plain column names are permitted'
        ],
        correctOptionIndex: 0,
        explanation: 'Standard SQL requires that every non-aggregated column in the SELECT list must be explicitly listed in the GROUP BY clause to prevent non-deterministic values.',
        skillCategory: 'Group By Rules'
      }
    ]
  },

  // -------------------------------------------------------------
  // MODULE CHECKPOINT 3: JOINS & RELATIONSHIPS
  // -------------------------------------------------------------
  {
    id: 'sql-mod-3-quiz',
    trackId: 'sql',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 6: Multi-table JOINs',
    moduleIndex: 5,
    title: 'Checkpoint 3: Multi-Table JOINs',
    subtitle: 'INNER JOIN, LEFT JOIN, self-joins, and join filter placement',
    passingScorePercent: 70,
    xpReward: 100,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'sql-q3-1',
        type: 'conceptual',
        prompt: 'What happens to unmatched left-table rows in a LEFT OUTER JOIN?',
        codeLanguage: 'sql',
        codeSnippet: 'SELECT * FROM users u LEFT JOIN orders o ON u.id = o.user_id;',
        options: [
          'They are discarded completely',
          'They appear in the result set with NULL values for all orders columns',
          'They duplicate the first matched row',
          'Raises an integrity error'
        ],
        correctOptionIndex: 1,
        explanation: 'A LEFT JOIN guarantees that every row from the left table is included in the output. If a left-table row has no matching rows in the right table, right-table columns are filled with NULL.',
        skillCategory: 'Outer Joins'
      },
      {
        id: 'sql-q3-2',
        type: 'output_prediction',
        prompt: 'If table A has 4 rows and table B has 5 rows, how many rows does CROSS JOIN return?',
        codeLanguage: 'sql',
        codeSnippet: 'SELECT * FROM table_a CROSS JOIN table_b;',
        options: [
          '9 rows',
          '20 rows',
          '5 rows',
          '1 row'
        ],
        correctOptionIndex: 1,
        explanation: 'A CROSS JOIN produces the Cartesian product of the two tables, combining every row in table A with every row in table B. 4 * 5 = 20 rows.',
        skillCategory: 'Cross Joins'
      },
      {
        id: 'sql-q3-3',
        type: 'spot_the_bug',
        prompt: 'How does placing a filter in the ON clause differ from the WHERE clause in a LEFT JOIN?',
        codeLanguage: 'sql',
        codeSnippet: '-- Query 1:\nSELECT * FROM users u LEFT JOIN orders o ON u.id = o.user_id AND o.status = "shipped";\n-- Query 2:\nSELECT * FROM users u LEFT JOIN orders o ON u.id = o.user_id WHERE o.status = "shipped";',
        options: [
          'Query 2 effectively turns the LEFT JOIN into an INNER JOIN because it filters out NULLs',
          'They produce identical results in all SQL dialects',
          'Query 1 raises a syntax error',
          'Query 2 runs faster but returns identical rows'
        ],
        correctOptionIndex: 0,
        explanation: 'In Query 2, the WHERE clause evaluates after the join. Users with no shipped orders have NULL for o.status; since NULL = "shipped" is UNKNOWN, they are eliminated, turning it into an INNER JOIN!',
        skillCategory: 'Join Predicates'
      },
      {
        id: 'sql-q3-4',
        type: 'conceptual',
        prompt: 'What technique is used to find employees and their managers from the same table?',
        codeLanguage: 'sql',
        codeSnippet: 'SELECT e.name, m.name FROM employees e ... employees m ...',
        options: [
          'Self-Join with table aliases',
          'UNION ALL with subquery',
          'FULL OUTER JOIN without aliases',
          'Recursive INTERSECT'
        ],
        correctOptionIndex: 0,
        explanation: 'A self-join joins a table to itself using two distinct aliases (e.g. e for employee and m for manager) via ON e.manager_id = m.id.',
        skillCategory: 'Self Joins'
      },
      {
        id: 'sql-q3-5',
        type: 'output_prediction',
        prompt: 'What is the result of using FULL OUTER JOIN?',
        codeLanguage: 'sql',
        options: [
          'Includes all matching rows, plus unmatched rows from both the left and right tables with NULLs',
          'Only rows that match in both tables',
          'Only unmatched rows from both tables',
          'A cross product of all rows'
        ],
        correctOptionIndex: 0,
        explanation: 'A FULL OUTER JOIN combines the results of both LEFT and RIGHT joins, containing all records from both tables and filling in NULLs where matches are absent.',
        skillCategory: 'Full Outer Joins'
      }
    ]
  },

  // -------------------------------------------------------------
  // SQL FINAL CERTIFICATION EXAM (20 QUESTIONS)
  // -------------------------------------------------------------
  {
    id: 'sql-final-exam',
    trackId: 'sql',
    kind: 'final_exam',
    title: 'SQL Database Mastery: Final Certification Exam',
    subtitle: 'Comprehensive 20-question evaluation of SQL querying, schema, and performance',
    passingScorePercent: 70,
    xpReward: 300,
    timeLimitSeconds: 1200, // 20 minutes
    questions: []
  }
];
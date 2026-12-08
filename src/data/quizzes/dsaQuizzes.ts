import { CourseQuiz } from '../../types/quiz';

export const DSA_QUIZZES: CourseQuiz[] = [
  // MODULE 1: Complexity Analysis & Big-O Notation
  {
    id: 'dsa-mod-1-quiz',
    trackId: 'dsa',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 1: Complexity Analysis & Big-O Notation',
    title: 'Module 1 Assessment: Complexity Analysis & Big-O',
    subtitle: 'Check asymptotic growth rankings, Big-O simplification rules, and amortized/space tradeoffs',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'dsa-m1-q1',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'Which Big-O ranking is ordered strictly from FASTEST (smallest growth) to SLOWEST?',
        codeLanguage: 'javascript',
        options: [
          'O(1) < O(log n) < O(n) < O(n log n) < O(n^2) < O(2^n)',
          'O(1) < O(n) < O(log n) < O(n log n) < O(2^n) < O(n^2)',
          'O(log n) < O(1) < O(n) < O(n^2) < O(n log n)',
          'O(1) < O(n log n) < O(n) < O(n^2)'
        ],
        correctOptionIndex: 0,
        explanation: 'Constant O(1) beats logarithmic O(log n), then linear O(n), linearithmic O(n log n), quadratic O(n^2), and exponential O(2^n).',
        skillCategory: 'Big-O Hierarchy'
      },
      {
        id: 'dsa-m1-q2',
        trackId: 'dsa',
        type: 'output_prediction',
        prompt: 'What is the simplified Big-O time complexity of `3n^2 + 50n + 200`?',
        codeLanguage: 'javascript',
        options: ['O(3n^2)', 'O(n^2 + n)', 'O(n^2)', 'O(n^3)'],
        correctOptionIndex: 2,
        explanation: 'Drop constant coefficients (3) and lower-order terms (50n + 200), leaving the dominant term O(n^2).',
        skillCategory: 'Simplification Rules'
      },
      {
        id: 'dsa-m1-q3',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'Why is appending to a dynamic array that doubles capacity on overflow still O(1) **amortized** time?',
        codeLanguage: 'javascript',
        options: [
          'Doubling skips copying existing elements',
          'Expensive O(n) resizes happen so rarely (powers of 2) that the total work across n appends averages to O(1) per append',
          'Dynamic arrays never allocate contiguous memory',
          'Garbage collection runs in parallel'
        ],
        correctOptionIndex: 1,
        explanation: 'Across n appends, copies sum to roughly 1 + 2 + 4 + ... + n ≈ 2n, dividing to O(1) average cost per operation.',
        skillCategory: 'Amortized Analysis'
      },
      {
        id: 'dsa-m1-q4',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'An algorithm allocates only three scalar variables (`left`, `right`, `mid`) regardless of input array size `n`. What is its auxiliary space complexity?',
        codeLanguage: 'javascript',
        options: ['O(n)', 'O(log n)', 'O(1)', 'O(n^2)'],
        correctOptionIndex: 2,
        explanation: 'Constant extra memory independent of input size `n` is O(1) auxiliary space.',
        skillCategory: 'Space Complexity'
      },
      {
        id: 'dsa-m1-q5',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'What does caching / memoization usually trade in order to reduce time complexity?',
        codeLanguage: 'javascript',
        options: [
          'Correctness for speed',
          'Extra memory (space) in exchange for avoiding repeated recomputation (time)',
          'Linear search for quadratic loops',
          'Recursion for syntax errors'
        ],
        correctOptionIndex: 1,
        explanation: 'Memoization exemplifies the space-time tradeoff: storing computed results uses extra memory to speed up future lookups.',
        skillCategory: 'Space-Time Tradeoffs'
      }
    ]
  },

  // MODULE 2: Arrays & Two-Pointer Patterns
  {
    id: 'dsa-mod-2-quiz',
    trackId: 'dsa',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 2: Arrays & Two-Pointer Patterns',
    title: 'Module 2 Assessment: Arrays & Two-Pointer Patterns',
    subtitle: 'Check opposite-end pointers, Kadane’s algorithm, prefix sums, and partitioning',
    passingScorePercent: 70,
    xpReward: 50,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'dsa-m2-q1',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'In a **sorted** array, how can opposite-end two pointers find a pair summing to `target` in O(n) time?',
        codeLanguage: 'javascript',
        options: [
          'Try every i, j pair with nested loops',
          'Start left=0, right=n-1; increment left if sum < target, decrement right if sum > target',
          'Sort the array again on every iteration',
          'Always move both pointers together'
        ],
        correctOptionIndex: 1,
        explanation: 'Because the array is sorted, moving `left++` strictly increases the sum and `right--` strictly decreases it in one linear pass.',
        skillCategory: 'Two Pointers'
      },
      {
        id: 'dsa-m2-q2',
        trackId: 'dsa',
        type: 'output_prediction',
        prompt: 'What does Kadane’s algorithm return for the maximum subarray sum of `[-2, 1, -3, 4, -1, 2, 1, -5, 4]`?',
        codeLanguage: 'javascript',
        options: ['5', '6', '7', '4'],
        correctOptionIndex: 1,
        explanation: 'The subarray `[4, -1, 2, 1]` yields the maximum sum of `6`.',
        skillCategory: 'Kadane’s Algorithm'
      },
      {
        id: 'dsa-m2-q3',
        trackId: 'dsa',
        type: 'output_prediction',
        prompt: 'Given prefix sums `P` where `P[i]` is the sum of elements `[0..i-1]`, how is the sum of slice `[L..R]` computed in O(1)?',
        codeLanguage: 'javascript',
        options: ['P[R] + P[L]', 'P[R + 1] - P[L]', 'P[R] - P[L]', 'P[L] - P[R]'],
        correctOptionIndex: 1,
        explanation: 'Using a 0-padded prefix array of length n+1, sum(L..R) is simply `P[R + 1] - P[L]`.',
        skillCategory: 'Prefix Sum'
      },
      {
        id: 'dsa-m2-q4',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'Which algorithm partitions an array containing three distinct categories (`0`, `1`, `2`) in-place in O(n) time and O(1) space?',
        codeLanguage: 'javascript',
        options: ['Bubble Sort', 'Dutch National Flag (low, mid, high three-way partitioning)', 'Merge Sort', 'Binary Search'],
        correctOptionIndex: 1,
        explanation: 'Dijkstra’s Dutch National Flag algorithm sweeps a `mid` pointer with `low` and `high` boundaries in one pass.',
        skillCategory: 'Three-Way Partitioning'
      },
      {
        id: 'dsa-m2-q5',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'Why is accessing `arr[i]` an O(1) operation in contiguous arrays?',
        codeLanguage: 'javascript',
        options: [
          'The runtime traverses from index 0 to i',
          'Address = baseAddress + (index * elementSize) computes directly in constant arithmetic',
          'Arrays automatically cache the last lookup in a tree',
          'Index size is limited to 256'
        ],
        correctOptionIndex: 1,
        explanation: 'Contiguous memory layout allows direct pointer offset arithmetic in O(1).',
        skillCategory: 'Array Memory Layout'
      }
    ]
  },

  // MODULE 3: Sliding Window & Hash Tables
  {
    id: 'dsa-mod-3-quiz',
    trackId: 'dsa',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 3: Sliding Window & Hash Tables',
    title: 'Module 3 Assessment: Sliding Window & Hash Tables',
    subtitle: 'Check fixed/dynamic sliding windows, O(1) hash maps, Two Sum, and LRU Cache design',
    passingScorePercent: 70,
    xpReward: 60,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'dsa-m3-q1',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'When finding the longest substring without repeating characters using a dynamic sliding window, what does the left pointer do when a duplicate char enters at `right`?',
        codeLanguage: 'javascript',
        options: [
          'Resets to 0',
          'Advances past the previous occurrence inside the window to restore uniqueness',
          'Moves to the end of the string',
          'Swaps with right'
        ],
        correctOptionIndex: 1,
        explanation: 'Jumping/shrinking `left` past the repeated character keeps every window valid in amortized O(n) time.',
        skillCategory: 'Dynamic Sliding Window'
      },
      {
        id: 'dsa-m3-q2',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'Which two data structures combine to build an LRU Cache supporting O(1) `get` and O(1) `put`?',
        codeLanguage: 'javascript',
        options: [
          'Array + Binary Search Tree',
          'Hash Map (for O(1) key lookup) + Doubly Linked List (for O(1) eviction/promotion)',
          'Stack + Min-Heap',
          'Matrix + Queue'
        ],
        correctOptionIndex: 1,
        explanation: 'The hash map points directly to doubly linked list nodes so moving to most-recent or removing the LRU tail takes O(1).',
        skillCategory: 'LRU Cache'
      },
      {
        id: 'dsa-m3-q3',
        trackId: 'dsa',
        type: 'output_prediction',
        prompt: 'What is the time and space complexity of solving Two Sum on an unsorted array using a Hash Map?',
        codeLanguage: 'javascript',
        options: ['O(n^2) time, O(1) space', 'O(n) average time, O(n) space', 'O(n log n) time, O(1) space', 'O(1) time, O(n) space'],
        correctOptionIndex: 1,
        explanation: 'Checking `map.has(target - num)` in one pass runs in O(n) average time using O(n) hash map space.',
        skillCategory: 'Hash Map Two Sum'
      },
      {
        id: 'dsa-m3-q4',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'Why does the Boyer-Moore Majority Voting algorithm use only O(1) extra space?',
        codeLanguage: 'javascript',
        options: [
          'It sorts the input array',
          'It cancels out pairs of distinct elements using only one `candidate` and one `count` variable',
          'It stores frequencies in a hash map',
          'It copies half the array'
        ],
        correctOptionIndex: 1,
        explanation: 'Tracking a running candidate and counter eliminates non-majority pairs while keeping any > n/2 element alive.',
        skillCategory: 'Boyer-Moore Voting'
      },
      {
        id: 'dsa-m3-q5',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'What can degrade hash table lookup from O(1) average to O(n) worst-case?',
        codeLanguage: 'javascript',
        options: [
          'Using integer keys',
          'Excessive hash collisions mapping many keys into the same bucket without resizing/treeifying',
          'Storing booleans as values',
          'Keeping load factor low'
        ],
        correctOptionIndex: 1,
        explanation: 'If all keys collide into one chain/probe sequence, lookups degrade to linear O(n).',
        skillCategory: 'Hash Collisions'
      }
    ]
  },

  // MODULE 4: Linked Lists Mastery
  {
    id: 'dsa-mod-4-quiz',
    trackId: 'dsa',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 4: Linked Lists Mastery',
    title: 'Module 4 Assessment: Linked Lists Mastery',
    subtitle: 'Check reversal, Floyd’s cycle detection, fast/slow pointers, and sentinel dummy nodes',
    passingScorePercent: 70,
    xpReward: 60,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'dsa-m4-q1',
        trackId: 'dsa',
        type: 'output_prediction',
        prompt: 'In iterative singly-linked-list reversal (`prev = null; curr = head`), what must you save BEFORE overwriting `curr.next = prev`?',
        codeLanguage: 'javascript',
        options: ['prev.next', 'const nextTemp = curr.next', 'head.val', 'tail'],
        correctOptionIndex: 1,
        explanation: 'Storing `curr.next` before reversing the link prevents losing access to the remainder of the list.',
        skillCategory: 'Reverse Linked List'
      },
      {
        id: 'dsa-m4-q2',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'How does Floyd’s Tortoise & Hare algorithm detect a cycle in O(1) space?',
        codeLanguage: 'javascript',
        options: [
          'Marks visited nodes in a Set',
          'Advances `slow` by 1 step and `fast` by 2 steps; if a cycle exists, `fast` eventually meets `slow`',
          'Counts nodes up to 1000',
          'Reverses every second pointer'
        ],
        correctOptionIndex: 1,
        explanation: 'Inside a loop, the faster pointer closes the gap by 1 node per iteration and must collide with the slow pointer.',
        skillCategory: 'Floyd Cycle Detection'
      },
      {
        id: 'dsa-m4-q3',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'Why is a sentinel / dummy head node helpful when merging two sorted lists or removing the Nth node from the end?',
        codeLanguage: 'javascript',
        options: [
          'It doubles list traversal speed',
          'It eliminates special-case null checks when the real `head` itself is modified or replaced',
          'It converts singly lists into arrays',
          'It prevents cycles automatically'
        ],
        correctOptionIndex: 1,
        explanation: 'Treating `dummy.next` as the head means head insertions/deletions follow the exact same pointer logic as interior nodes.',
        skillCategory: 'Dummy Head Pattern'
      },
      {
        id: 'dsa-m4-q4',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'Once `slow` and `fast` collide inside a cycle, how do you find the **cycle entry node**?',
        codeLanguage: 'javascript',
        options: [
          'Return `fast.next`',
          'Reset one pointer to `head` and move BOTH 1 step at a time until they meet again',
          'Count the list length and divide by 3',
          'Move `fast` 3 steps at a time'
        ],
        correctOptionIndex: 1,
        explanation: 'Distance from `head` to cycle start equals distance from meeting point to cycle start (modulo cycle length).',
        skillCategory: 'Cycle Entry Point'
      },
      {
        id: 'dsa-m4-q5',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'What is the time complexity of prepending a new node at the head of a singly linked list?',
        codeLanguage: 'javascript',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        correctOptionIndex: 0,
        explanation: 'Creating a node, pointing `node.next = head`, and updating `head = node` takes constant O(1) steps.',
        skillCategory: 'Singly Linked List'
      }
    ]
  },

  // MODULE 5: Stacks, Queues & Monotonic Patterns
  {
    id: 'dsa-mod-5-quiz',
    trackId: 'dsa',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 5: Stacks, Queues & Monotonic Patterns',
    title: 'Module 5 Assessment: Stacks, Queues & Monotonic Patterns',
    subtitle: 'Check LIFO/FIFO structures, Min Stack, monotonic stacks, RPN, and queue-via-stacks',
    passingScorePercent: 70,
    xpReward: 60,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'dsa-m5-q1',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'How can `MinStack` support `push`, `pop`, `top`, and `getMin` ALL in O(1) time?',
        codeLanguage: 'javascript',
        options: [
          'Scan the whole stack inside getMin()',
          'Store alongside each stack frame (or in an auxiliary stack) the minimum value seen up to that depth',
          'Sort the stack on every push',
          'Use a queue instead of a stack'
        ],
        correctOptionIndex: 1,
        explanation: 'Each pushed state remembers the running minimum at that level, so popping restores the prior minimum in O(1).',
        skillCategory: 'Min Stack'
      },
      {
        id: 'dsa-m5-q2',
        trackId: 'dsa',
        type: 'output_prediction',
        prompt: 'What does evaluating the Reverse Polish Notation expression `["2", "1", "+", "3", "*"]` produce?',
        codeLanguage: 'javascript',
        options: ['5', '9', '7', '6'],
        correctOptionIndex: 1,
        explanation: '`2 + 1 = 3`, then `3 * 3 = 9`.',
        skillCategory: 'RPN Evaluation'
      },
      {
        id: 'dsa-m5-q3',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'What problem pattern is a **monotonic decreasing stack** ideal for?',
        codeLanguage: 'javascript',
        options: [
          'Reversing a linked list',
          'Finding the next greater element (e.g. Daily Temperatures: days until a warmer day) in O(n)',
          'Checking palindrome strings',
          'Computing prefix sums'
        ],
        correctOptionIndex: 1,
        explanation: 'Each index is pushed and popped at most once when a warmer/greater element arrives, giving O(n) total time.',
        skillCategory: 'Monotonic Stack'
      },
      {
        id: 'dsa-m5-q4',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'When implementing a FIFO Queue using two LIFO Stacks (`inStack`, `outStack`), when do you transfer elements from `inStack` to `outStack`?',
        codeLanguage: 'javascript',
        options: [
          'On every single enqueue',
          'Only when `outStack` is empty during a dequeue/peek (yielding amortized O(1) per op)',
          'Never',
          'After every 2 operations'
        ],
        correctOptionIndex: 1,
        explanation: 'Lazy transfer when `outStack` drains ensures every item moves across stacks at most once.',
        skillCategory: 'Queue Using Two Stacks'
      },
      {
        id: 'dsa-m5-q5',
        trackId: 'dsa',
        type: 'output_prediction',
        prompt: 'Using a bracket-matching stack, is `"([)]"` valid?',
        codeLanguage: 'javascript',
        options: ['Valid', 'Invalid — `[` is still unclosed when `)` arrives', 'Valid only if reversed', 'Depends on length'],
        correctOptionIndex: 1,
        explanation: 'The top of the stack expects `]` before `(`, so encountering `)` fails LIFO matching.',
        skillCategory: 'Valid Parentheses'
      }
    ]
  },

  // MODULE 6: Recursion & Backtracking
  {
    id: 'dsa-mod-6-quiz',
    trackId: 'dsa',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 6: Recursion & Backtracking',
    title: 'Module 6 Assessment: Recursion & Backtracking',
    subtitle: 'Check base cases, choose-explore-unchoose, subsets, permutations, and pruning',
    passingScorePercent: 70,
    xpReward: 70,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'dsa-m6-q1',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'What are the three repeating steps inside a backtracking recursion frame?',
        codeLanguage: 'javascript',
        options: [
          'Sort, Hash, Return',
          'Choose (append/mark), Explore (recurse), Unchoose (pop/unmark)',
          'Split, Merge, Partition',
          'Enqueue, Peek, Dequeue'
        ],
        correctOptionIndex: 1,
        explanation: 'Backtracking mutates partial state to explore a branch and restores it before trying the next candidate.',
        skillCategory: 'Backtracking Pattern'
      },
      {
        id: 'dsa-m6-q2',
        trackId: 'dsa',
        type: 'output_prediction',
        prompt: 'How many total subsets (power set) exist for an array of `n = 4` distinct elements?',
        codeLanguage: 'javascript',
        options: ['4', '8', '16', '24'],
        correctOptionIndex: 2,
        explanation: 'Each element has 2 independent choices (include or exclude): 2^4 = 16 subsets.',
        skillCategory: 'Subsets'
      },
      {
        id: 'dsa-m6-q3',
        trackId: 'dsa',
        type: 'output_prediction',
        prompt: 'How many permutations exist for `n = 4` distinct elements?',
        codeLanguage: 'javascript',
        options: ['16', '24', '12', '8'],
        correctOptionIndex: 1,
        explanation: 'Permutations order all n items: 4! = 4 × 3 × 2 × 1 = 24.',
        skillCategory: 'Permutations'
      },
      {
        id: 'dsa-m6-q4',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'When generating valid parentheses strings of length `2n` via backtracking, when is adding `")"` allowed?',
        codeLanguage: 'javascript',
        options: [
          'At any position',
          'Only when `closeCount < openCount` (and adding `"("` only when `openCount < n`)',
          'Only after all `"("` are placed',
          'Only when `openCount === n`'
        ],
        correctOptionIndex: 1,
        explanation: 'Pruning invalid states immediately avoids building unmatched suffix combinations.',
        skillCategory: 'Pruning & Constraints'
      },
      {
        id: 'dsa-m6-q5',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'What happens if a recursive function lacks a reachable base case?',
        codeLanguage: 'javascript',
        options: [
          'It returns undefined cleanly',
          'Infinite recursion fills the call stack until a Stack Overflow / RangeError occurs',
          'It turns into a while loop automatically',
          'Big-O becomes O(1)'
        ],
        correctOptionIndex: 1,
        explanation: 'Without a base case terminating recursion, stack frames accumulate until the call stack overflows.',
        skillCategory: 'Recursion Base Case'
      }
    ]
  },

  // MODULE 7: Trees & Binary Search Trees
  {
    id: 'dsa-mod-7-quiz',
    trackId: 'dsa',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 7: Trees & Binary Search Trees',
    title: 'Module 7 Assessment: Trees & Binary Search Trees',
    subtitle: 'Check DFS traversals (pre/in/post), BFS level-order, BST invariants, and LCA',
    passingScorePercent: 70,
    xpReward: 70,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'dsa-m7-q1',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'Which traversal visits all nodes of a valid Binary Search Tree (BST) in **sorted ascending order**?',
        codeLanguage: 'javascript',
        options: ['Pre-order (Root, Left, Right)', 'In-order (Left, Root, Right)', 'Post-order (Left, Right, Root)', 'Level-order (BFS)'],
        correctOptionIndex: 1,
        explanation: 'Because every left subtree < root < right subtree, In-order visits keys in ascending order.',
        skillCategory: 'BST In-Order Traversal'
      },
      {
        id: 'dsa-m7-q2',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'When validating whether a binary tree is a strict BST, why is checking `node.left.val < node.val < node.right.val` insufficient?',
        codeLanguage: 'javascript',
        options: [
          'Trees cannot store duplicates',
          'An entire left subtree must stay strictly below ancestor upper bounds (e.g. a deep right child inside left subtree could exceed root)',
          'BSTs only have 2 levels',
          'Null leaves break comparisons'
        ],
        correctOptionIndex: 1,
        explanation: 'Each recursive call must pass down `(minBound, maxBound)` range constraints from all ancestors.',
        skillCategory: 'Validate BST'
      },
      {
        id: 'dsa-m7-q3',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'Which data structure drives **Level-Order Traversal (BFS)** of a binary tree?',
        codeLanguage: 'javascript',
        options: ['Stack', 'Queue (FIFO)', 'Hash Set', 'Priority Heap'],
        correctOptionIndex: 1,
        explanation: 'Dequeuing nodes level by level and enqueuing their children processes the tree breadth-first.',
        skillCategory: 'BFS Level-Order'
      },
      {
        id: 'dsa-m7-q4',
        trackId: 'dsa',
        type: 'output_prediction',
        prompt: 'In a BST, how do you find the Lowest Common Ancestor (LCA) of nodes `p` and `q`?',
        codeLanguage: 'javascript',
        options: [
          'Always return the root',
          'Step left if both p, q < node.val; step right if both > node.val; otherwise the current node IS the split point (LCA)',
          'Use post-order only',
          'Sort all node values first'
        ],
        correctOptionIndex: 1,
        explanation: 'The first BST node whose value lies between `p` and `q` (inclusive) is their Lowest Common Ancestor in O(h) time.',
        skillCategory: 'LCA in BST'
      },
      {
        id: 'dsa-m7-q5',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'What is the worst-case search time in an unbalanced (skewed) BST of `n` nodes?',
        codeLanguage: 'javascript',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        correctOptionIndex: 2,
        explanation: 'A skewed BST degenerates into a linked list of height `n`, making search O(n) unless balanced.',
        skillCategory: 'BST Height Complexity'
      }
    ]
  },

  // MODULE 8: Heaps & Priority Queues
  {
    id: 'dsa-mod-8-quiz',
    trackId: 'dsa',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 8: Heaps & Priority Queues',
    title: 'Module 8 Assessment: Heaps & Priority Queues',
    subtitle: 'Check array index math, heapify, Kth-largest selection, and Two-Heaps median pattern',
    passingScorePercent: 70,
    xpReward: 70,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'dsa-m8-q1',
        trackId: 'dsa',
        type: 'output_prediction',
        prompt: 'In a 0-indexed binary heap array, what are the left child, right child, and parent indices of node `i`?',
        codeLanguage: 'javascript',
        options: [
          'left: 2*i, right: 2*i + 1, parent: i / 2',
          'left: 2*i + 1, right: 2*i + 2, parent: Math.floor((i - 1) / 2)',
          'left: i + 1, right: i + 2, parent: i - 1',
          'left: 2*i - 1, right: 2*i, parent: i * 2'
        ],
        correctOptionIndex: 1,
        explanation: '0-indexed complete binary trees store children at `2i + 1` and `2i + 2`, with parent `Math.floor((i - 1) / 2)`.',
        skillCategory: 'Heap Array Indices'
      },
      {
        id: 'dsa-m8-q2',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'Why use a **Min-Heap of size K** (instead of Max-Heap) to find the **Kth Largest** element in a stream of `n` numbers?',
        codeLanguage: 'javascript',
        options: [
          'Min-Heap cannot store negatives',
          'Keeping the K largest items in a Min-Heap puts the Kth largest right at the root (`heap[0]`), evicting smaller items in O(n log K) total time',
          'Min-Heap runs in O(1) push time',
          'Max-Heap uses O(n^2) memory'
        ],
        correctOptionIndex: 1,
        explanation: 'Capping the Min-Heap size to K retains the top K elements while exposing the smallest of those K (the Kth largest) at index 0.',
        skillCategory: 'Kth Largest with Min-Heap'
      },
      {
        id: 'dsa-m8-q3',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'How do two heaps compute the running median of a data stream in O(log n) per insert and O(1) median lookup?',
        codeLanguage: 'javascript',
        options: [
          'Sort an array on every median query',
          'Maintain a Max-Heap for the lower half and a Min-Heap for the upper half, balanced within size difference ≤ 1',
          'Use two queues',
          'Store only min and max values'
        ],
        correctOptionIndex: 1,
        explanation: 'The top(s) of the two balanced half-heaps directly expose the middle value(s) in O(1).',
        skillCategory: 'Two Heaps Median'
      },
      {
        id: 'dsa-m8-q4',
        trackId: 'dsa',
        type: 'output_prediction',
        prompt: 'What is the time complexity of building a binary heap bottom-up (`buildHeap`) from an unsorted array of `n` elements?',
        codeLanguage: 'javascript',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        correctOptionIndex: 2,
        explanation: 'Most nodes are near the leaves and sift down very few levels, summing mathematically to O(n) total work.',
        skillCategory: 'Build Heap Complexity'
      },
      {
        id: 'dsa-m8-q5',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'What does `extractMin()` / `pop()` do after returning the root element of a Min-Heap?',
        codeLanguage: 'javascript',
        options: [
          'Shifts every array element left by 1',
          'Moves the last array element to index 0 and calls heapifyDown (siftDown) in O(log n)',
          'Rebuilds the whole heap in O(n log n)',
          'Leaves index 0 undefined'
        ],
        correctOptionIndex: 1,
        explanation: 'Swapping the last element into root keeps the tree complete, then sifting down restores the heap invariant.',
        skillCategory: 'Heapify Down'
      }
    ]
  },

  // MODULE 9: Graphs & Graph Traversal
  {
    id: 'dsa-mod-9-quiz',
    trackId: 'dsa',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 9: Graphs & Graph Traversal',
    title: 'Module 9 Assessment: Graphs & Graph Traversal',
    subtitle: 'Check BFS/DFS, Kahn’s topological sort, Dijkstra vs Bellman-Ford, and Union-Find',
    passingScorePercent: 70,
    xpReward: 75,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'dsa-m9-q1',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'Why does Dijkstra’s shortest-path algorithm fail with **negative edge weights**?',
        codeLanguage: 'javascript',
        options: [
          'Priority queues cannot sort negative integers',
          'Dijkstra greedily finalizes the closest unvisited node assuming future edges only add non-negative cost',
          'Adjacency lists disallow negative weights',
          'BFS already handles negative weights'
        ],
        correctOptionIndex: 1,
        explanation: 'A later negative edge could create a shorter path to a node Dijkstra already marked finalized; use Bellman-Ford when negative weights exist.',
        skillCategory: 'Dijkstra vs Bellman-Ford'
      },
      {
        id: 'dsa-m9-q2',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'In Kahn’s Algorithm for Topological Sort (Course Schedule), which nodes enter the initial queue?',
        codeLanguage: 'javascript',
        options: [
          'All nodes with out-degree 0',
          'All nodes with in-degree 0 (zero remaining prerequisites)',
          'Only node 0',
          'All nodes with self-loops'
        ],
        correctOptionIndex: 1,
        explanation: 'Nodes with in-degree 0 have no unmet dependencies; popping them decrements neighbors’ in-degrees, and fewer than V processed nodes proves a cycle.',
        skillCategory: 'Topological Sort'
      },
      {
        id: 'dsa-m9-q3',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'Which graph algorithm finds the shortest path (minimum edge count) in an **unweighted** graph?',
        codeLanguage: 'javascript',
        options: ['DFS', 'BFS', 'Kruskal’s MST', 'Union-Find'],
        correctOptionIndex: 1,
        explanation: 'BFS explores edges in non-decreasing hop distance from the source, guaranteeing shortest unweighted paths.',
        skillCategory: 'BFS Shortest Path'
      },
      {
        id: 'dsa-m9-q4',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'Which two optimizations make Disjoint Set Union (Union-Find) achieve nearly O(1) (`α(n)`) amortized time per operation?',
        codeLanguage: 'javascript',
        options: [
          'Adjacency Matrix + Sorting',
          'Path Compression (in `find`) and Union by Rank / Size (in `union`)',
          'Binary Search + Recursion',
          'Memoization + Hash Map'
        ],
        correctOptionIndex: 1,
        explanation: 'Flattening parent chains via path compression and attaching shorter trees under taller roots yields inverse-Ackermann amortized cost.',
        skillCategory: 'Union-Find'
      },
      {
        id: 'dsa-m9-q5',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'Why is an Adjacency List preferred over an Adjacency Matrix for a sparse graph (`V = 10,000`, `E = 20,000`)?',
        codeLanguage: 'javascript',
        options: [
          'List takes O(V + E) space vs O(V^2) (100M cells) for a Matrix',
          'Matrix cannot represent directed edges',
          'Lists support O(1) edge existence checks without scanning',
          'Lists automatically avoid cycles'
        ],
        correctOptionIndex: 0,
        explanation: 'An adjacency matrix allocates V² entries regardless of edge sparsity, whereas an adjacency list scales with O(V + E).',
        skillCategory: 'Graph Representations'
      }
    ]
  },

  // MODULE 10: Dynamic Programming & Capstones
  {
    id: 'dsa-mod-10-quiz',
    trackId: 'dsa',
    kind: 'module_checkpoint',
    moduleCategory: 'Module 10: Dynamic Programming & Capstones',
    title: 'Module 10 Assessment: Dynamic Programming & Binary Search',
    subtitle: 'Check memoization vs tabulation, Knapsack/Coin Change, LCS/LIS, and binary search templates',
    passingScorePercent: 70,
    xpReward: 80,
    timeLimitSeconds: 300,
    questions: [
      {
        id: 'dsa-m10-q1',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'In the **0/1 Knapsack** problem, why must a 1D space-optimized `dp[w]` array iterate `w` **backwards** (`capacity` down to `weight[i]`)?',
        codeLanguage: 'javascript',
        options: [
          'Iterating forwards skips weight 0',
          'Backwards iteration ensures each item is used at most ONCE (reading previous item row values before overwriting); forward iteration allows unbounded reuse (Coin Change)',
          'Backwards iteration runs faster in CPU caches',
          'JavaScript arrays forbid forward iteration'
        ],
        correctOptionIndex: 1,
        explanation: 'Updating `dp[w]` from high to low reads `dp[w - wt]` from the prior item generation rather than re-picking the same item.',
        skillCategory: '0/1 Knapsack vs Unbounded'
      },
      {
        id: 'dsa-m10-q2',
        trackId: 'dsa',
        type: 'output_prediction',
        prompt: 'What is the length of the Longest Common Subsequence (LCS) of `"abcde"` and `"ace"`?',
        codeLanguage: 'javascript',
        options: ['2', '3', '4', '5'],
        correctOptionIndex: 1,
        explanation: 'Characters `a`, `c`, `e` appear in order in both strings -> LCS length is 3.',
        skillCategory: 'LCS'
      },
      {
        id: 'dsa-m10-q3',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'In House Robber (`dp[i]` = max loot up to house `i` without adjacent picks), what is the recurrence relation?',
        codeLanguage: 'javascript',
        options: [
          'dp[i] = dp[i - 1] + nums[i]',
          'dp[i] = Math.max(dp[i - 1], dp[i - 2] + nums[i])',
          'dp[i] = Math.min(dp[i - 1], nums[i])',
          'dp[i] = nums[i] * 2'
        ],
        correctOptionIndex: 1,
        explanation: 'Either skip house i (`dp[i - 1]`) or rob house i plus best up to i - 2 (`dp[i - 2] + nums[i]`).',
        skillCategory: '1D Dynamic Programming'
      },
      {
        id: 'dsa-m10-q4',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'When searching in a **rotated sorted array** (distinct elements) in O(log n), how do you decide which half to discard?',
        codeLanguage: 'javascript',
        options: [
          'Check `nums[0] < target`',
          'Identify which side (`[left..mid]` or `[mid..right]`) is strictly sorted, check if `target` falls in its range, and keep/discard accordingly',
          'Linearly scan both halves',
          'Sort the array first'
        ],
        correctOptionIndex: 1,
        explanation: 'At least one half around `mid` is always normally sorted, letting binary search test membership in O(1) per step.',
        skillCategory: 'Rotated Binary Search'
      },
      {
        id: 'dsa-m10-q5',
        trackId: 'dsa',
        type: 'conceptual',
        prompt: 'What two properties make a problem solvable with Dynamic Programming?',
        codeLanguage: 'javascript',
        options: [
          'Sorting & Linked Lists',
          'Overlapping Subproblems & Optimal Substructure',
          'Randomized inputs & Unweighted edges',
          'Only exponential time solutions exist'
        ],
        correctOptionIndex: 1,
        explanation: 'DP eliminates redundant recomputation of overlapping subproblems while composing optimal sub-solutions.',
        skillCategory: 'DP Principles'
      }
    ]
  },

  // -------------------------------------------------------------
  // DSA FINAL CERTIFICATION EXAM (20 QUESTIONS SERVED BY SERVER)
  // -------------------------------------------------------------
  {
    id: 'dsa-final-exam',
    trackId: 'dsa',
    kind: 'final_exam',
    title: 'Data Structures & Algorithms: Final Certification Exam',
    subtitle: 'Comprehensive 20-question proctored evaluation of complexity, structures, graphs, and dynamic programming',
    passingScorePercent: 70,
    xpReward: 350,
    timeLimitSeconds: 1500,
    questions: []
  }
];

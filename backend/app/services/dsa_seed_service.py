# backend/app/services/dsa_seed_service.py
# ==============================================================
# Problem Seeder — Canonical Interview Problems
# Seeds 5 high-quality problems on first startup
# ==============================================================

import logging
from sqlalchemy.orm import Session

logger = logging.getLogger("neurahire.dsa_seed")

SEED_PROBLEMS = [
    {
        "slug": "two-sum",
        "title": "Two Sum",
        "difficulty": "Easy",
        "category": "Arrays",
        "description": """## Problem Statement

Given an array of integers `nums` and an integer `target`, return **indices** of the two numbers such that they add up to `target`.

You may assume that each input would have **exactly one solution**, and you may not use the same element twice.

You can return the answer in any order.

---

## Function Signature

```python
def twoSum(nums: List[int], target: int) -> List[int]:
```""",
        "constraints": [
            "2 ≤ nums.length ≤ 10⁴",
            "-10⁹ ≤ nums[i] ≤ 10⁹",
            "-10⁹ ≤ target ≤ 10⁹",
            "Only one valid answer exists."
        ],
        "examples": [
            {"input": "nums = [2,7,11,15], target = 9", "output": "[0,1]", "explanation": "Because nums[0] + nums[1] == 9, we return [0, 1]."},
            {"input": "nums = [3,2,4], target = 6", "output": "[1,2]", "explanation": ""},
            {"input": "nums = [3,3], target = 6", "output": "[0,1]", "explanation": ""},
        ],
        "hints": [
            "A brute-force approach iterates through every pair — O(n²). Can you do better?",
            "Think about what complement you need for each element: complement = target - nums[i]",
            "What data structure gives you O(1) lookup? Store elements you've seen in a hash map."
        ],
        "tags": ["hash-map", "arrays"],
        "company_tags": ["Google", "Amazon", "Meta", "Apple", "Microsoft"],
        "starter_code": {
            "python": "from typing import List\n\nclass Solution:\n    def twoSum(self, nums: List[int], target: int) -> List[int]:\n        # Write your solution here\n        pass\n\n# --- Test harness ---\nimport json, sys\ndata = json.loads(input())\nnums = data['nums']\ntarget = data['target']\nprint(json.dumps(Solution().twoSum(nums, target)))\n",
            "javascript": "/**\n * @param {number[]} nums\n * @param {number} target\n * @return {number[]}\n */\nfunction twoSum(nums, target) {\n    // Write your solution here\n};\n\nconst data = JSON.parse(require('fs').readFileSync('/dev/stdin', 'utf8'));\nconsole.log(JSON.stringify(twoSum(data.nums, data.target)));\n",
            "java": "import java.util.*;\nimport com.google.gson.*;\n\nclass Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Write your solution here\n        return new int[]{};\n    }\n    \n    public static void main(String[] args) throws Exception {\n        Scanner sc = new Scanner(System.in);\n        // Parse and run\n    }\n}\n",
            "cpp": "#include <bits/stdc++.h>\nusing namespace std;\n\nclass Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // Write your solution here\n        return {};\n    }\n};\n\nint main() {\n    // Test harness\n    return 0;\n}\n"
        },
        "public_tests": [
            {"input": '{"nums":[2,7,11,15],"target":9}', "expected_output": "[0,1]"},
            {"input": '{"nums":[3,2,4],"target":6}', "expected_output": "[1,2]"},
            {"input": '{"nums":[3,3],"target":6}', "expected_output": "[0,1]"},
        ],
        "hidden_tests": [
            {"input": '{"nums":[1,5,9,3],"target":14}', "expected_output": "[1,2]"},
            {"input": '{"nums":[-1,-2,-3,-4,-5],"target":-8}', "expected_output": "[2,4]"},
            {"input": '{"nums":[0,4,3,0],"target":0}', "expected_output": "[0,3]"},
        ],
        "editorial": """## Editorial

### Approach 1: Brute Force — O(n²)
Iterate through every pair. Works but too slow for large inputs.

### Approach 2: Hash Map — O(n) ⭐ Optimal

For each element, calculate its **complement** (`target - nums[i]`) and check if we've seen it before.

```python
def twoSum(nums, target):
    seen = {}  # value -> index
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
```

**Why it works:** We store each element in a hash map as we go. When we encounter an element whose complement is already in the map, we immediately return the answer. Single pass, O(1) lookup."""
    },
    {
        "slug": "valid-parentheses",
        "title": "Valid Parentheses",
        "difficulty": "Easy",
        "category": "Stack",
        "description": """## Problem Statement

Given a string `s` containing just the characters `'('`, `')'`, `'{'`, `'}'`, `'['` and `']'`, determine if the input string is **valid**.

An input string is valid if:
1. Open brackets must be closed by the **same type** of brackets.
2. Open brackets must be closed in the **correct order**.
3. Every close bracket has a corresponding open bracket of the same type.

---

## Function Signature

```python
def isValid(s: str) -> bool:
```""",
        "constraints": [
            "1 ≤ s.length ≤ 10⁴",
            "s consists of parentheses only '()[]{}'."
        ],
        "examples": [
            {"input": 's = "()"', "output": "true", "explanation": ""},
            {"input": 's = "()[]{}"', "output": "true", "explanation": ""},
            {"input": 's = "(]"', "output": "false", "explanation": ""},
        ],
        "hints": [
            "Think about which data structure naturally handles 'last in, first out' matching.",
            "A stack is perfect here. Push opening brackets; when you see a closing bracket, check if it matches the top of the stack.",
            "What should happen if the stack is empty when you encounter a closing bracket?"
        ],
        "tags": ["stack", "strings"],
        "company_tags": ["Google", "Amazon", "Meta", "Bloomberg"],
        "starter_code": {
            "python": "class Solution:\n    def isValid(self, s: str) -> bool:\n        # Write your solution here\n        pass\n\nimport sys\ndata = input().strip()\nprint(str(Solution().isValid(data)).lower())\n",
            "javascript": "/**\n * @param {string} s\n * @return {boolean}\n */\nfunction isValid(s) {\n    // Write your solution here\n};\n\nconst s = require('fs').readFileSync('/dev/stdin', 'utf8').trim();\nconsole.log(isValid(s).toString());\n",
            "java": "class Solution {\n    public boolean isValid(String s) {\n        // Write your solution here\n        return false;\n    }\n}\n",
            "cpp": "#include <bits/stdc++.h>\nusing namespace std;\n\nclass Solution {\npublic:\n    bool isValid(string s) {\n        // Write your solution here\n        return false;\n    }\n};\n"
        },
        "public_tests": [
            {"input": "()", "expected_output": "true"},
            {"input": "()[]{}", "expected_output": "true"},
            {"input": "(]", "expected_output": "false"},
        ],
        "hidden_tests": [
            {"input": "([)]", "expected_output": "false"},
            {"input": "{[]}", "expected_output": "true"},
            {"input": "", "expected_output": "true"},
            {"input": "((((", "expected_output": "false"},
        ],
        "editorial": """## Editorial

### Stack Approach — O(n)

Use a stack to track unmatched opening brackets.

```python
def isValid(s: str) -> bool:
    stack = []
    mapping = {')': '(', '}': '{', ']': '['}
    
    for char in s:
        if char in mapping:
            top = stack.pop() if stack else '#'
            if mapping[char] != top:
                return False
        else:
            stack.append(char)
    
    return not stack
```"""
    },
    {
        "slug": "maximum-subarray",
        "title": "Maximum Subarray",
        "difficulty": "Medium",
        "category": "Dynamic Programming",
        "description": """## Problem Statement

Given an integer array `nums`, find the **subarray** which has the **largest sum**, and return its sum.

A **subarray** is a contiguous non-empty sequence of elements within an array.

---

## Function Signature

```python
def maxSubArray(nums: List[int]) -> int:
```""",
        "constraints": [
            "1 ≤ nums.length ≤ 10⁵",
            "-10⁴ ≤ nums[i] ≤ 10⁴"
        ],
        "examples": [
            {"input": "nums = [-2,1,-3,4,-1,2,1,-5,4]", "output": "6", "explanation": "The subarray [4,-1,2,1] has the largest sum = 6."},
            {"input": "nums = [1]", "output": "1", "explanation": ""},
            {"input": "nums = [5,4,-1,7,8]", "output": "23", "explanation": ""},
        ],
        "hints": [
            "Try a brute-force O(n²) approach first to build intuition. What are you really tracking?",
            "Kadane's Algorithm: At each element, decide — does adding this element to the current subarray improve it, or should I start fresh?",
            "The key insight: if the running sum becomes negative, reset it to 0 (start a new subarray)."
        ],
        "tags": ["dynamic-programming", "arrays", "divide-and-conquer"],
        "company_tags": ["Google", "Amazon", "Microsoft", "LinkedIn"],
        "starter_code": {
            "python": "from typing import List\n\nclass Solution:\n    def maxSubArray(self, nums: List[int]) -> int:\n        # Write your solution here\n        pass\n\nimport json\ndata = json.loads(input())\nprint(Solution().maxSubArray(data['nums']))\n",
            "javascript": "/**\n * @param {number[]} nums\n * @return {number}\n */\nfunction maxSubArray(nums) {\n    // Write your solution here\n};\n\nconst data = JSON.parse(require('fs').readFileSync('/dev/stdin', 'utf8'));\nconsole.log(maxSubArray(data.nums));\n",
            "java": "class Solution {\n    public int maxSubArray(int[] nums) {\n        // Write your solution here\n        return 0;\n    }\n}\n",
            "cpp": "#include <bits/stdc++.h>\nusing namespace std;\n\nclass Solution {\npublic:\n    int maxSubArray(vector<int>& nums) {\n        // Write your solution here\n        return 0;\n    }\n};\n"
        },
        "public_tests": [
            {"input": '{"nums":[-2,1,-3,4,-1,2,1,-5,4]}', "expected_output": "6"},
            {"input": '{"nums":[1]}', "expected_output": "1"},
            {"input": '{"nums":[5,4,-1,7,8]}', "expected_output": "23"},
        ],
        "hidden_tests": [
            {"input": '{"nums":[-1]}', "expected_output": "-1"},
            {"input": '{"nums":[-2,-1]}', "expected_output": "-1"},
            {"input": '{"nums":[1,2,3,4,5]}', "expected_output": "15"},
        ],
        "editorial": """## Editorial

### Kadane's Algorithm — O(n) ⭐ Classic

```python
def maxSubArray(nums):
    max_sum = nums[0]
    current_sum = nums[0]
    
    for num in nums[1:]:
        current_sum = max(num, current_sum + num)
        max_sum = max(max_sum, current_sum)
    
    return max_sum
```

At each step: "Is it better to extend the current subarray or start fresh with just this element?" """
    },
    {
        "slug": "merge-intervals",
        "title": "Merge Intervals",
        "difficulty": "Medium",
        "category": "Arrays",
        "description": """## Problem Statement

Given an array of `intervals` where `intervals[i] = [start_i, end_i]`, merge all **overlapping intervals**, and return an array of the **non-overlapping intervals** that cover all the intervals in the input.

---

## Function Signature

```python
def merge(intervals: List[List[int]]) -> List[List[int]]:
```""",
        "constraints": [
            "1 ≤ intervals.length ≤ 10⁴",
            "intervals[i].length == 2",
            "0 ≤ start_i ≤ end_i ≤ 10⁴"
        ],
        "examples": [
            {"input": "intervals = [[1,3],[2,6],[8,10],[15,18]]", "output": "[[1,6],[8,10],[15,18]]", "explanation": "Intervals [1,3] and [2,6] overlap since 2 ≤ 3."},
            {"input": "intervals = [[1,4],[4,5]]", "output": "[[1,5]]", "explanation": "Intervals [1,4] and [4,5] are considered overlapping."},
        ],
        "hints": [
            "What if the intervals were sorted by start time? How does that simplify the problem?",
            "After sorting, when does an interval overlap with the previous one?",
            "Two intervals [a,b] and [c,d] overlap if c ≤ b. The merged interval becomes [a, max(b,d)]."
        ],
        "tags": ["sorting", "arrays", "intervals"],
        "company_tags": ["Google", "Facebook", "Microsoft", "Bloomberg", "Twitter"],
        "starter_code": {
            "python": "from typing import List\n\nclass Solution:\n    def merge(self, intervals: List[List[int]]) -> List[List[int]]:\n        # Write your solution here\n        pass\n\nimport json\ndata = json.loads(input())\nprint(json.dumps(Solution().merge(data['intervals'])))\n",
            "javascript": "/**\n * @param {number[][]} intervals\n * @return {number[][]}\n */\nfunction merge(intervals) {\n    // Write your solution here\n};\n\nconst data = JSON.parse(require('fs').readFileSync('/dev/stdin', 'utf8'));\nconsole.log(JSON.stringify(merge(data.intervals)));\n",
            "java": "class Solution {\n    public int[][] merge(int[][] intervals) {\n        // Write your solution here\n        return new int[][]{};\n    }\n}\n",
            "cpp": "#include <bits/stdc++.h>\nusing namespace std;\n\nclass Solution {\npublic:\n    vector<vector<int>> merge(vector<vector<int>>& intervals) {\n        // Write your solution here\n        return {};\n    }\n};\n"
        },
        "public_tests": [
            {"input": '{"intervals":[[1,3],[2,6],[8,10],[15,18]]}', "expected_output": "[[1,6],[8,10],[15,18]]"},
            {"input": '{"intervals":[[1,4],[4,5]]}', "expected_output": "[[1,5]]"},
        ],
        "hidden_tests": [
            {"input": '{"intervals":[[1,4],[0,4]]}', "expected_output": "[[0,4]]"},
            {"input": '{"intervals":[[1,4],[2,3]]}', "expected_output": "[[1,4]]"},
            {"input": '{"intervals":[[1,4]]}', "expected_output": "[[1,4]]"},
        ],
        "editorial": """## Editorial

### Sort + Merge — O(n log n)

```python
def merge(intervals):
    intervals.sort(key=lambda x: x[0])
    merged = [intervals[0]]
    
    for start, end in intervals[1:]:
        if start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    
    return merged
```"""
    },
    {
        "slug": "lru-cache",
        "title": "LRU Cache",
        "difficulty": "Hard",
        "category": "Design",
        "description": """## Problem Statement

Design a data structure that follows the constraints of a **Least Recently Used (LRU) cache**.

Implement the `LRUCache` class:
- `LRUCache(int capacity)` Initialize the LRU cache with **positive size** capacity.
- `int get(int key)` Return the value of the `key` if the key exists, otherwise return `-1`.
- `void put(int key, int value)` Update the value of the `key` if it exists. Otherwise, add the `key-value` pair to the cache. If the number of keys exceeds the `capacity`, **evict the least recently used key**.

**Both operations must run in O(1) average time complexity.**

---

## Class Signature

```python
class LRUCache:
    def __init__(self, capacity: int):
    def get(self, key: int) -> int:
    def put(self, key: int, value: int) -> None:
```""",
        "constraints": [
            "1 ≤ capacity ≤ 3000",
            "0 ≤ key ≤ 10⁴",
            "0 ≤ value ≤ 10⁵",
            "At most 2 * 10⁵ calls will be made to get and put."
        ],
        "examples": [
            {"input": '["LRUCache","put","put","get","put","get","put","get","get","get"]\n[[2],[1,1],[2,2],[1],[3,3],[2],[4,4],[1],[3],[4]]', "output": "[null,null,null,1,null,-1,null,-1,3,4]", "explanation": "Capacity=2. After adding key 4, LRU key 1 is evicted."},
        ],
        "hints": [
            "O(1) get and put simultaneously? You need two data structures working together.",
            "A hash map gives O(1) lookup. A doubly linked list gives O(1) insertion/deletion.",
            "The key insight: the hash map stores key → list node pointers. The list maintains order of use (head = most recent, tail = least recent)."
        ],
        "tags": ["hash-map", "linked-list", "design", "doubly-linked-list"],
        "company_tags": ["Google", "Amazon", "Meta", "Microsoft", "Uber", "LinkedIn"],
        "starter_code": {
            "python": "class LRUCache:\n    def __init__(self, capacity: int):\n        # Initialize your data structures\n        pass\n\n    def get(self, key: int) -> int:\n        # Return value or -1\n        pass\n\n    def put(self, key: int, value: int) -> None:\n        # Insert or update, evict LRU if needed\n        pass\n\n# Test harness\nimport json\nops, args = json.loads(input())\ncache = None\nresults = []\nfor op, arg in zip(ops, args):\n    if op == 'LRUCache':\n        cache = LRUCache(arg[0])\n        results.append(None)\n    elif op == 'get':\n        results.append(cache.get(arg[0]))\n    elif op == 'put':\n        cache.put(arg[0], arg[1])\n        results.append(None)\nprint(json.dumps(results))\n",
            "javascript": "class LRUCache {\n    constructor(capacity) {\n        // Initialize\n    }\n    \n    get(key) {\n        // Return value or -1\n    }\n    \n    put(key, value) {\n        // Insert or update\n    }\n}\n",
            "java": "import java.util.*;\n\nclass LRUCache {\n    public LRUCache(int capacity) {\n    }\n    \n    public int get(int key) {\n        return -1;\n    }\n    \n    public void put(int key, int value) {\n    }\n}\n",
            "cpp": "#include <bits/stdc++.h>\nusing namespace std;\n\nclass LRUCache {\npublic:\n    LRUCache(int capacity) {\n    }\n    \n    int get(int key) {\n        return -1;\n    }\n    \n    void put(int key, int value) {\n    }\n};\n"
        },
        "public_tests": [
            {"input": '[["LRUCache","put","put","get","put","get","put","get","get","get"],[[2],[1,1],[2,2],[1],[3,3],[2],[4,4],[1],[3],[4]]]', "expected_output": "[null,null,null,1,null,-1,null,-1,3,4]"},
        ],
        "hidden_tests": [
            {"input": '[["LRUCache","get","put","get","put","put","get","get"],[[2],[2],[2,6],[1],[1,5],[1,2],[1],[2]]]', "expected_output": "[null,-1,null,-1,null,null,2,6]"},
        ],
        "editorial": """## Editorial

### Hash Map + Doubly Linked List — O(1) both operations

```python
class Node:
    def __init__(self, k=0, v=0):
        self.key, self.val = k, v
        self.prev = self.next = None

class LRUCache:
    def __init__(self, capacity):
        self.cap = capacity
        self.cache = {}  # key -> Node
        self.head, self.tail = Node(), Node()  # Dummy sentinels
        self.head.next = self.tail
        self.tail.prev = self.head
    
    def _remove(self, node):
        node.prev.next = node.next
        node.next.prev = node.prev
    
    def _insert_front(self, node):
        node.next = self.head.next
        node.prev = self.head
        self.head.next.prev = node
        self.head.next = node
    
    def get(self, key):
        if key not in self.cache:
            return -1
        node = self.cache[key]
        self._remove(node)
        self._insert_front(node)
        return node.val
    
    def put(self, key, value):
        if key in self.cache:
            self._remove(self.cache[key])
        node = Node(key, value)
        self.cache[key] = node
        self._insert_front(node)
        if len(self.cache) > self.cap:
            lru = self.tail.prev
            self._remove(lru)
            del self.cache[lru.key]
```"""
    },
    {
        "slug": "merge-intervals",
        "title": "Merge Intervals",
        "difficulty": "Medium",
        "category": "Arrays",
        "description": "## Problem Statement\n\nGiven an array of `intervals` where `intervals[i] = [starti, endi]`, merge all overlapping intervals, and return an array of the non-overlapping intervals that cover all the intervals in the input.\n\n---\n\n## Function Signature\n\n```python\ndef merge(intervals: List[List[int]]) -> List[List[int]]:\n```",
        "constraints": [
            "1 ≤ intervals.length ≤ 10⁴",
            "intervals[i].length == 2",
            "0 ≤ starti ≤ endi ≤ 10⁴"
        ],
        "examples": [
            {"input": "intervals = [[1,3],[2,6],[8,10],[15,18]]", "output": "[[1,6],[8,10],[15,18]]", "explanation": "Since intervals [1,3] and [2,6] overlap, merge them into [1,6]."},
            {"input": "intervals = [[1,4],[4,5]]", "output": "[[1,5]]", "explanation": "Intervals [1,4] and [4,5] are considered overlapping."}
        ],
        "hints": [
            "How can sorting the intervals make it easier to merge them?",
            "Sort the intervals by their start time. Then, iterate through the intervals and merge them if the current interval's start time is less than or equal to the previous interval's end time."
        ],
        "tags": ["arrays", "sorting"],
        "company_tags": ["Google", "Amazon", "Meta", "Microsoft", "Bloomberg"],
        "starter_code": {
            "python": "from typing import List\n\nclass Solution:\n    def merge(self, intervals: List[List[int]]) -> List[List[int]]:\n        # Write your solution here\n        pass\n\nimport json\ndata = json.loads(input())\nprint(json.dumps(Solution().merge(data['intervals'])))\n",
            "javascript": "/**\n * @param {number[][]} intervals\n * @return {number[][]}\n */\nfunction merge(intervals) {\n    // Write your solution here\n};\n\nconst data = JSON.parse(require('fs').readFileSync('/dev/stdin', 'utf8'));\nconsole.log(JSON.stringify(merge(data.intervals)));\n",
            "java": "import java.util.*;\nimport com.google.gson.*;\n\nclass Solution {\n    public int[][] merge(int[][] intervals) {\n        // Write your solution here\n        return new int[][]{};\n    }\n}\n",
            "cpp": "#include <bits/stdc++.h>\nusing namespace std;\n\nclass Solution {\npublic:\n    vector<vector<int>> merge(vector<vector<int>>& intervals) {\n        // Write your solution here\n        return {};\n    }\n};\n"
        },
        "public_tests": [
            {"input": '{"intervals":[[1,3],[2,6],[8,10],[15,18]]}', "expected_output": "[[1,6],[8,10],[15,18]]"},
            {"input": '{"intervals":[[1,4],[4,5]]}', "expected_output": "[[1,5]]"}
        ],
        "hidden_tests": [
            {"input": '{"intervals":[[1,4],[2,3]]}', "expected_output": "[[1,4]]"},
            {"input": '{"intervals":[[1,10],[2,3],[4,5],[6,7],[8,9]]}', "expected_output": "[[1,10]]"}
        ],
        "editorial": "## Editorial\n\n### Approach: Sorting — O(N log N)\n\nFirst, sort the intervals based on their start times. Then, iterate through the intervals, keeping a `merged` list. If the current interval's start time is less than or equal to the last merged interval's end time, they overlap! Merge them by updating the end time of the last merged interval to the maximum of both end times.\n\n```python\ndef merge(intervals):\n    intervals.sort(key=lambda x: x[0])\n    merged = []\n    for interval in intervals:\n        if not merged or merged[-1][1] < interval[0]:\n            merged.append(interval)\n        else:\n            merged[-1][1] = max(merged[-1][1], interval[1])\n    return merged\n```"
    },
    {
        "slug": "number-of-islands",
        "title": "Number of Islands",
        "difficulty": "Medium",
        "category": "Graphs",
        "description": "## Problem Statement\n\nGiven an `m x n` 2D binary grid `grid` which represents a map of `'1'`s (land) and `'0'`s (water), return the number of islands.\n\nAn **island** is surrounded by water and is formed by connecting adjacent lands horizontally or vertically. You may assume all four edges of the grid are all surrounded by water.\n\n---\n\n## Function Signature\n\n```python\ndef numIslands(grid: List[List[str]]) -> int:\n```",
        "constraints": [
            "m == grid.length",
            "n == grid[i].length",
            "1 ≤ m, n ≤ 300",
            "grid[i][j] is '0' or '1'."
        ],
        "examples": [
            {"input": 'grid = [["1","1","0","0","0"],["1","1","0","0","0"],["0","0","1","0","0"],["0","0","0","1","1"]]', "output": "3", "explanation": "There are three distinct islands."}
        ],
        "hints": [
            "How can you explore all connected land from a single starting point?",
            "Use Depth-First Search (DFS) or Breadth-First Search (BFS) to traverse the grid. When you find a '1', increment the island count and use DFS/BFS to turn all connected '1's into '0's to mark them as visited."
        ],
        "tags": ["graphs", "dfs", "bfs"],
        "company_tags": ["Amazon", "Google", "Microsoft", "Bloomberg", "Meta"],
        "starter_code": {
            "python": "from typing import List\n\nclass Solution:\n    def numIslands(self, grid: List[List[str]]) -> int:\n        # Write your solution here\n        pass\n\nimport json\ndata = json.loads(input())\nprint(Solution().numIslands(data['grid']))\n",
            "javascript": "/**\n * @param {character[][]} grid\n * @return {number}\n */\nfunction numIslands(grid) {\n    // Write your solution here\n};\n\nconst data = JSON.parse(require('fs').readFileSync('/dev/stdin', 'utf8'));\nconsole.log(numIslands(data.grid));\n",
            "java": "import java.util.*;\nimport com.google.gson.*;\n\nclass Solution {\n    public int numIslands(char[][] grid) {\n        // Write your solution here\n        return 0;\n    }\n}\n",
            "cpp": "#include <bits/stdc++.h>\nusing namespace std;\n\nclass Solution {\npublic:\n    int numIslands(vector<vector<char>>& grid) {\n        // Write your solution here\n        return 0;\n    }\n};\n"
        },
        "public_tests": [
            {"input": '{"grid":[["1","1","1","1","0"],["1","1","0","1","0"],["1","1","0","0","0"],["0","0","0","0","0"]]}', "expected_output": "1"},
            {"input": '{"grid":[["1","1","0","0","0"],["1","1","0","0","0"],["0","0","1","0","0"],["0","0","0","1","1"]]}', "expected_output": "3"}
        ],
        "hidden_tests": [
            {"input": '{"grid":[["1"]]}', "expected_output": "1"},
            {"input": '{"grid":[["0"]]}', "expected_output": "0"}
        ],
        "editorial": "## Editorial\n\n### Approach: Depth-First Search (DFS) — O(M * N)\n\nIterate through each cell in the grid. If the cell is a `'1'`, we have found a new island! We increment our island count, and then kick off a DFS from that cell. The DFS explores all 4 directions (up, down, left, right) and turns any connected `'1'`s into `'0'`s (or another marker like `'#'`) so we don't count them again.\n\n```python\ndef numIslands(grid):\n    if not grid: return 0\n    \n    def dfs(i, j):\n        if i < 0 or j < 0 or i >= len(grid) or j >= len(grid[0]) or grid[i][j] == '0':\n            return\n        grid[i][j] = '0'  # Mark as visited\n        dfs(i+1, j)\n        dfs(i-1, j)\n        dfs(i, j+1)\n        dfs(i, j-1)\n        \n    count = 0\n    for i in range(len(grid)):\n        for j in range(len(grid[0])):\n            if grid[i][j] == '1':\n                dfs(i, j)\n                count += 1\n    return count\n```"
    }
]


def seed_problems(db: Session) -> None:
    """Seed canonical problems, adding any new ones."""
    from app.db.models import DSAProblem

    logger.info("Checking DSA problem database for new seeds...")
    added = 0
    for prob_data in SEED_PROBLEMS:
        exists = db.query(DSAProblem).filter(DSAProblem.slug == prob_data["slug"]).first()
        if not exists:
            problem = DSAProblem(**prob_data)
            db.add(problem)
            added += 1

    if added > 0:
        try:
            db.commit()
            logger.info(f"✅ Successfully seeded {added} new DSA problems.")
        except Exception as e:
            db.rollback()
            logger.error(f"Failed to seed new DSA problems: {e}")
    else:
        logger.info("No new DSA problems to seed.")

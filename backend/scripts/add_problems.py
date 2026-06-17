import json
import sys
import os

# Add the parent directory to sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app.database import SessionLocal
from app.db.models import DSAProblem

new_problems = [
    {
        'slug': 'binary-search',
        'title': 'Binary Search',
        'difficulty': 'Easy',
        'category': 'Arrays',
        'description': '## Problem Statement\n\nGiven an array of integers `nums` which is sorted in ascending order, and an integer `target`, write a function to search `target` in `nums`. If `target` exists, then return its index. Otherwise, return `-1`.\n\nYou must write an algorithm with `O(log n)` runtime complexity.\n\n---\n\n## Function Signature\n\n```python\ndef search(nums: List[int], target: int) -> int:\n```',
        'constraints': [
            '1 <= nums.length <= 10^4',
            '-10^4 < nums[i], target < 10^4',
            'All the integers in nums are unique.',
            'nums is sorted in ascending order.'
        ],
        'examples': [
            {'input': 'nums = [-1,0,3,5,9,12], target = 9', 'output': '4', 'explanation': '9 exists in nums and its index is 4'},
            {'input': 'nums = [-1,0,3,5,9,12], target = 2', 'output': '-1', 'explanation': '2 does not exist in nums so return -1'}
        ],
        'hints': [
            'How can we take advantage of the fact that the array is sorted?',
            'Keep track of a left and right pointer. Find the middle element and compare it to the target.'
        ],
        'tags': ['binary-search', 'arrays'],
        'company_tags': ['Google', 'Microsoft', 'Amazon', 'Apple'],
        'starter_code': {
            'python': 'from typing import List\n\nclass Solution:\n    def search(self, nums: List[int], target: int) -> int:\n        # Write your solution here\n        pass\n\nimport json\ndata = json.loads(input())\nprint(json.dumps(Solution().search(data["nums"], data["target"])))\n'
        },
        'public_tests': [
            {'input': '{"nums":[-1,0,3,5,9,12],"target":9}', 'expected_output': '4'},
            {'input': '{"nums":[-1,0,3,5,9,12],"target":2}', 'expected_output': '-1'}
        ],
        'hidden_tests': [
            {'input': '{"nums":[5],"target":5}', 'expected_output': '0'},
            {'input': '{"nums":[-1,0,3,5,9,12],"target":13}', 'expected_output': '-1'}
        ],
        'editorial': '## Editorial\n\n### Binary Search — O(log n)\nUse two pointers to keep halving the search space.\n\n```python\ndef search(nums, target):\n    left, right = 0, len(nums) - 1\n    while left <= right:\n        mid = (left + right) // 2\n        if nums[mid] == target:\n            return mid\n        elif nums[mid] < target:\n            left = mid + 1\n        else:\n            right = mid - 1\n    return -1\n```'
    },
    {
        'slug': 'climbing-stairs',
        'title': 'Climbing Stairs',
        'difficulty': 'Easy',
        'category': 'Dynamic Programming',
        'description': '## Problem Statement\n\nYou are climbing a staircase. It takes `n` steps to reach the top.\n\nEach time you can either climb `1` or `2` steps. In how many distinct ways can you climb to the top?\n\n---\n\n## Function Signature\n\n```python\ndef climbStairs(n: int) -> int:\n```',
        'constraints': [
            '1 <= n <= 45'
        ],
        'examples': [
            {'input': 'n = 2', 'output': '2', 'explanation': 'There are two ways to climb to the top.\\n1. 1 step + 1 step\\n2. 2 steps'},
            {'input': 'n = 3', 'output': '3', 'explanation': 'There are three ways to climb to the top.\\n1. 1 step + 1 step + 1 step\\n2. 1 step + 2 steps\\n3. 2 steps + 1 step'}
        ],
        'hints': [
            'To reach step `n`, you could either have come from step `n-1` or step `n-2`.',
            "This means `ways(n) = ways(n-1) + ways(n-2)`. Doesn't this sound like the Fibonacci sequence?"
        ],
        'tags': ['dynamic-programming', 'math'],
        'company_tags': ['Amazon', 'Microsoft', 'Google', 'Apple'],
        'starter_code': {
            'python': 'class Solution:\n    def climbStairs(self, n: int) -> int:\n        # Write your solution here\n        pass\n\nimport json\nprint(json.dumps(Solution().climbStairs(int(input()))))\n'
        },
        'public_tests': [
            {'input': '2', 'expected_output': '2'},
            {'input': '3', 'expected_output': '3'}
        ],
        'hidden_tests': [
            {'input': '1', 'expected_output': '1'},
            {'input': '45', 'expected_output': '1836311903'}
        ],
        'editorial': '## Editorial\n\n### Dynamic Programming — O(n)\nWe can optimize space by only storing the last two values.\n\n```python\ndef climbStairs(n):\n    if n <= 2: return n\n    a, b = 1, 2\n    for _ in range(3, n + 1):\n        a, b = b, a + b\n    return b\n```'
    },
    {
        'slug': 'merge-intervals',
        'title': 'Merge Intervals',
        'difficulty': 'Medium',
        'category': 'Arrays',
        'description': '## Problem Statement\n\nGiven an array of `intervals` where `intervals[i] = [starti, endi]`, merge all overlapping intervals, and return an array of the non-overlapping intervals that cover all the intervals in the input.\n\n---\n\n## Function Signature\n\n```python\ndef merge(intervals: List[List[int]]) -> List[List[int]]:\n```',
        'constraints': [
            '1 <= intervals.length <= 10^4',
            'intervals[i].length == 2',
            '0 <= starti <= endi <= 10^4'
        ],
        'examples': [
            {'input': 'intervals = [[1,3],[2,6],[8,10],[15,18]]', 'output': '[[1,6],[8,10],[15,18]]', 'explanation': 'Since intervals [1,3] and [2,6] overlap, merge them into [1,6].'},
            {'input': 'intervals = [[1,4],[4,5]]', 'output': '[[1,5]]', 'explanation': 'Intervals [1,4] and [4,5] are considered overlapping.'}
        ],
        'hints': [
            'What if the intervals were sorted by their start times?',
            'If they are sorted, you only need to compare the current interval with the last interval in your merged list.'
        ],
        'tags': ['arrays', 'sorting'],
        'company_tags': ['Google', 'Meta', 'Amazon', 'Microsoft', 'Bloomberg'],
        'starter_code': {
            'python': 'from typing import List\n\nclass Solution:\n    def merge(self, intervals: List[List[int]]) -> List[List[int]]:\n        # Write your solution here\n        pass\n\nimport json\ndata = json.loads(input())\nprint(json.dumps(Solution().merge(data["intervals"])))\n'
        },
        'public_tests': [
            {'input': '{"intervals":[[1,3],[2,6],[8,10],[15,18]]}', 'expected_output': '[[1,6],[8,10],[15,18]]'},
            {'input': '{"intervals":[[1,4],[4,5]]}', 'expected_output': '[[1,5]]'}
        ],
        'hidden_tests': [
            {'input': '{"intervals":[[1,4],[0,4]]}', 'expected_output': '[[0,4]]'},
            {'input': '{"intervals":[[1,4],[2,3]]}', 'expected_output': '[[1,4]]'}
        ],
        'editorial': '## Editorial\n\n### Sorting — O(n log n)\nSort by start time, then merge overlapping ones.\n\n```python\ndef merge(intervals):\n    intervals.sort(key=lambda x: x[0])\n    merged = []\n    for interval in intervals:\n        if not merged or merged[-1][1] < interval[0]:\n            merged.append(interval)\n        else:\n            merged[-1][1] = max(merged[-1][1], interval[1])\n    return merged\n```'
    }
]

db = SessionLocal()
added = 0
for prob in new_problems:
    if not db.query(DSAProblem).filter(DSAProblem.slug == prob['slug']).first():
        db.add(DSAProblem(**prob))
        added += 1

db.commit()
db.close()
print(f'Added {added} new problems!')

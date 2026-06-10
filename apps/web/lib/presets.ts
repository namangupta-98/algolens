export interface AlgoPreset {
  id: string
  name: string
  complexity: string
  description: string
  code: string
}

export const PRESETS: AlgoPreset[] = [
  {
    id: 'bubble',
    name: 'Bubble Sort',
    complexity: 'O(n²)',
    description: 'Compare adjacent pairs and swap until sorted',
    code: `function bubbleSort(arr) {
  const n = arr.length;

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      if (arr[j] > arr[j + 1]) {
        let temp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = temp;
      }
    }
  }
  return arr;
}

const arr = [64, 34, 25, 12, 22, 11, 90, 45, 67, 33];
bubbleSort(arr);`,
  },
  {
    id: 'binary',
    name: 'Binary Search',
    complexity: 'O(log n)',
    description: 'Divide and conquer search on a sorted array',
    code: `function binarySearch(arr, target) {
  let left = 0;
  let right = arr.length - 1;

  while (left <= right) {
    let mid = Math.floor((left + right) / 2);

    if (arr[mid] === target) {
      return mid;
    } else if (arr[mid] < target) {
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }
  return -1;
}

const arr = [3, 9, 14, 21, 28, 35, 42, 47, 55, 68, 75];
binarySearch(arr, 47);`,
  },
  {
    id: 'fibonacci',
    name: 'Fibonacci',
    complexity: 'O(n)',
    description: 'Iterative fibonacci sequence builder',
    code: `function fibonacci(n) {
  if (n <= 1) return n;

  let prev = 0;
  let curr = 1;

  for (let i = 2; i <= n; i++) {
    let next = prev + curr;
    prev = curr;
    curr = next;
  }
  return curr;
}

fibonacci(12);`,
  },
  {
    id: 'twosum',
    name: 'Two Sum',
    complexity: 'O(n)',
    description: 'Hash map approach to find two indices that sum to target',
    code: `function twoSum(nums, target) {
  const map = new Map();

  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];

    if (map.has(complement)) {
      return [map.get(complement), i];
    }
    map.set(nums[i], i);
  }
  return [];
}

const nums = [2, 7, 11, 15, 3, 6];
twoSum(nums, 9);`,
  },
  {
    id: 'selection',
    name: 'Selection Sort',
    complexity: 'O(n²)',
    description: 'Find the minimum each pass and place it at the front',
    code: `function selectionSort(arr) {
  const n = arr.length;

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;

    for (let j = i + 1; j < n; j++) {
      if (arr[j] < arr[minIdx]) {
        minIdx = j;
      }
    }

    if (minIdx !== i) {
      let temp = arr[i];
      arr[i] = arr[minIdx];
      arr[minIdx] = temp;
    }
  }
  return arr;
}

const arr = [29, 10, 14, 37, 13, 8, 25, 42];
selectionSort(arr);`,
  },
]

export function getPreset(id: string): AlgoPreset | undefined {
  return PRESETS.find((p) => p.id === id)
}

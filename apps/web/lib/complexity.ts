export interface ComplexityProfile {
  id: string
  timeWorst: string
  timeBest: string
  timeAvg: string
  space: string
  timeWhy: string
  spaceWhy: string
  tier: 'constant' | 'log' | 'linear' | 'nlogn' | 'quadratic' | 'exponential'
}

export const TIER_COLOR: Record<ComplexityProfile['tier'], string> = {
  constant: '#22c55e',
  log: '#4ade80',
  linear: '#60a5fa',
  nlogn: '#f59e0b',
  quadratic: '#f97316',
  exponential: '#ef4444',
}

const PROFILES: Record<string, ComplexityProfile> = {
  bubble: {
    id: 'bubble',
    timeWorst: 'O(n²)',
    timeBest: 'O(n)',
    timeAvg: 'O(n²)',
    space: 'O(1)',
    timeWhy:
      'Nested loops compare every adjacent pair: n(n−1)/2 comparisons worst-case. Best case exits early if no swaps occur in a pass.',
    spaceWhy: 'Swaps in-place using a single temp variable. No auxiliary arrays.',
    tier: 'quadratic',
  },
  selection: {
    id: 'selection',
    timeWorst: 'O(n²)',
    timeBest: 'O(n²)',
    timeAvg: 'O(n²)',
    space: 'O(1)',
    timeWhy:
      'Always scans the full unsorted portion to find the minimum, so no early exit is possible. Always n(n−1)/2 comparisons.',
    spaceWhy: 'Only stores a minIdx variable alongside the input array.',
    tier: 'quadratic',
  },
  binary: {
    id: 'binary',
    timeWorst: 'O(log n)',
    timeBest: 'O(1)',
    timeAvg: 'O(log n)',
    space: 'O(1)',
    timeWhy:
      'Halves the search space every iteration: at most ⌊log₂ n⌋ + 1 comparisons. Best case: target is the first mid.',
    spaceWhy: 'Three pointer variables (left, mid, right) regardless of input size.',
    tier: 'log',
  },
  fibonacci: {
    id: 'fibonacci',
    timeWorst: 'O(n)',
    timeBest: 'O(n)',
    timeAvg: 'O(n)',
    space: 'O(1)',
    timeWhy:
      'Single loop from 2 → n: exactly n−1 additions. No recursion means no repeated subproblems.',
    spaceWhy: 'Rolling variables prev/curr: only 3 numbers live in memory at any point.',
    tier: 'linear',
  },
  twosum: {
    id: 'twosum',
    timeWorst: 'O(n)',
    timeBest: 'O(1)',
    timeAvg: 'O(n)',
    space: 'O(n)',
    timeWhy:
      'Single pass with O(1) hash map lookup per element. Best case: answer is at index 0 and 1.',
    spaceWhy: 'HashMap grows with input, storing up to n entries in the worst case.',
    tier: 'linear',
  },
}

export function getProfile(algoId: string): ComplexityProfile {
  const key = algoId.toLowerCase().replace(/[^a-z]/g, '')
  for (const [k, v] of Object.entries(PROFILES)) {
    if (key.includes(k)) return v
  }
  return {
    id: algoId,
    timeWorst: 'O(?)',
    timeBest: 'O(?)',
    timeAvg: 'O(?)',
    space: 'O(?)',
    timeWhy: 'Run the algorithm to see complexity estimates.',
    spaceWhy: 'Space usage will be analysed from execution data.',
    tier: 'linear',
  }
}

export interface RunStats {
  comparisons: number
  swaps: number
  assignments: number
  loopIters: number
  totalOps: number
}

export function runningStats(steps: { type: string }[], upTo: number): RunStats {
  let comparisons = 0,
    swaps = 0,
    assignments = 0,
    loopIters = 0
  for (let i = 0; i <= upTo && i < steps.length; i++) {
    switch (steps[i]?.type) {
      case 'compare':
        comparisons++
        break
      case 'swap':
        swaps++
        break
      case 'assign':
        assignments++
        break
      case 'loop_iter':
        loopIters++
        break
    }
  }
  return { comparisons, swaps, assignments, loopIters, totalOps: comparisons + swaps + assignments }
}

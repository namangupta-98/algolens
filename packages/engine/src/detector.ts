import type { AlgoValue, DetectedStructure, VisualizationType } from '@algolens/types'

function isNumericArray(val: AlgoValue): boolean {
  return (
    Array.isArray(val) &&
    val.length > 0 &&
    val.every((v) => typeof v === 'number')
  )
}

function is2DArray(val: AlgoValue): boolean {
  return (
    Array.isArray(val) &&
    val.length > 0 &&
    val.every((row) => Array.isArray(row))
  )
}

function isLinkedListNode(val: AlgoValue): boolean {
  if (typeof val !== 'object' || val === null || Array.isArray(val)) return false
  const obj = val as Record<string, AlgoValue>
  return 'next' in obj || ('val' in obj && 'next' in obj)
}

function isBinaryTreeNode(val: AlgoValue): boolean {
  if (typeof val !== 'object' || val === null || Array.isArray(val)) return false
  const obj = val as Record<string, AlgoValue>
  return (
    ('left' in obj || 'right' in obj) &&
    !('next' in obj)
  )
}

export function detectStructure(
  name: string,
  value: AlgoValue
): DetectedStructure {
  if (is2DArray(value)) {
    const arr = value as AlgoValue[][]
    const isNumeric = arr.every((row) => row.every((v) => typeof v === 'number'))
    const vizType: VisualizationType = isNumeric ? 'dp_table' : 'matrix'
    return {
      variableName: name,
      vizType,
      confidence: 'high',
      reason: `2D ${isNumeric ? 'numeric' : 'mixed'} array detected`,
    }
  }

  if (isNumericArray(value)) {
    return {
      variableName: name,
      vizType: 'array_bars',
      confidence: 'high',
      reason: '1D numeric array → bar chart',
    }
  }

  if (Array.isArray(value) && value.length > 0) {
    return {
      variableName: name,
      vizType: 'array_cells',
      confidence: 'medium',
      reason: '1D mixed array → cell grid',
    }
  }

  if (isLinkedListNode(value)) {
    return {
      variableName: name,
      vizType: 'linked_list',
      confidence: 'high',
      reason: 'Object with .next property → linked list',
    }
  }

  if (isBinaryTreeNode(value)) {
    return {
      variableName: name,
      vizType: 'binary_tree',
      confidence: 'high',
      reason: 'Object with .left/.right → binary tree',
    }
  }

  if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
    return {
      variableName: name,
      vizType: 'hash_map',
      confidence: 'medium',
      reason: 'Plain object → hash map display',
    }
  }

  return {
    variableName: name,
    vizType: 'array_bars',
    confidence: 'low',
    reason: 'Scalar value, no canvas visualization',
  }
}

export function detectAllStructures(
  variables: Record<string, AlgoValue>
): DetectedStructure[] {
  return Object.entries(variables)
    .filter(([, val]) => {
      return Array.isArray(val) || (typeof val === 'object' && val !== null)
    })
    .map(([name, val]) => detectStructure(name, val))
    .filter((d) => d.confidence !== 'low')
}

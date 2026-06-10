import type {
  StepEvent,
  StepType,
  VarState,
  ArrayState,
  ElementState,
  StateDiff,
  AlgoValue,
  MapState,
} from '@algolens/types'

export interface RawObsEvent {
  type: string
  line: number
  name?: string
  value?: unknown
  desc?: string
  fn?: string
  left?: unknown
  right?: unknown
  op?: string
  [key: string]: unknown
}

interface SnapshotState {
  variables: Record<string, VarState>
  arrays: Record<string, ArrayState>
  maps: Record<string, MapState>
}

export class Snapshotter {
  private steps: StepEvent[] = []
  private stepId = 0
  private prevState: SnapshotState = {
    variables: {},
    arrays: {},
    maps: {},
  }

  processEvent(
    raw: RawObsEvent,
    scopeVars: Record<string, unknown>
  ): StepEvent {
    const currentVars = this.extractVarStates(scopeVars)
    const currentArrays = this.extractArrayStates(scopeVars, raw)
    const currentMaps = this.extractMapStates(scopeVars)
    const diff = this.computeDiff(currentVars, currentArrays, currentMaps)

    for (const name of diff.changedVars) {
      const v = currentVars[name]
      if (v) v.changed = true
    }

    const step: StepEvent = {
      id: this.stepId++,
      type: (raw.type ?? 'assign') as StepType,
      line: raw.line ?? 0,
      description: String(raw.desc ?? this.buildDescription(raw)),
      variables: currentVars,
      arrays: currentArrays,
      callStack: [],
      maps: currentMaps,
      highlights: [],
      diff,
    }

    this.prevState = { variables: currentVars, arrays: currentArrays, maps: currentMaps }
    this.steps.push(step)
    return step
  }

  getSteps(): StepEvent[] {
    return this.steps
  }

  reset(): void {
    this.steps = []
    this.stepId = 0
    this.prevState = { variables: {}, arrays: {}, maps: {} }
  }

  private extractVarStates(scope: Record<string, unknown>): Record<string, VarState> {
    const result: Record<string, VarState> = {}
    for (const [name, value] of Object.entries(scope)) {
      if (name.startsWith('__') || typeof value === 'function') continue
      result[name] = {
        name,
        value: this.sanitize(value),
        type: this.typeOf(value),
        changed: false,
      }
    }
    return result
  }

  private extractArrayStates(
    scope: Record<string, unknown>,
    raw: RawObsEvent
  ): Record<string, ArrayState> {
    const result: Record<string, ArrayState> = {}
    for (const [name, value] of Object.entries(scope)) {
      if (name.startsWith('__') || !Array.isArray(value)) continue
      if (!value.every((v) => typeof v === 'number' || typeof v === 'string')) continue

      const elementStates: ElementState[] = value.map(() => 'default')

      if (raw.name === name || raw.arr === name) {
        if (raw.type === 'compare' && typeof raw.i === 'number' && typeof raw.j === 'number') {
          const i = raw.i as number, j = raw.j as number
          if (i < elementStates.length) elementStates[i] = 'comparing'
          if (j < elementStates.length) elementStates[j] = 'comparing'
        }
        if (raw.type === 'swap' && typeof raw.i === 'number' && typeof raw.j === 'number') {
          const i = raw.i as number, j = raw.j as number
          if (i < elementStates.length) elementStates[i] = 'swapping'
          if (j < elementStates.length) elementStates[j] = 'swapping'
        }
      }

      result[name] = {
        name,
        values: value.map((v) => this.sanitize(v)),
        elementStates,
      }
    }
    return result
  }

  private extractMapStates(scope: Record<string, unknown>): Record<string, MapState> {
    const result: Record<string, MapState> = {}
    for (const [name, value] of Object.entries(scope)) {
      if (name.startsWith('__')) continue
      if (value instanceof Map) {
        result[name] = {
          name,
          entries: Array.from(value.entries()).map(([k, v]) => ({
            key: this.sanitize(k),
            value: this.sanitize(v),
          })),
        }
      }
    }
    return result
  }

  private computeDiff(
    vars: Record<string, VarState>,
    arrays: Record<string, ArrayState>,
    maps: Record<string, MapState>
  ): StateDiff {
    const changedVars: string[] = []
    const changedArrays: string[] = []
    const changedMaps: string[] = []
    const changedElements: Record<string, number[]> = {}

    for (const [name, v] of Object.entries(vars)) {
      const prev = this.prevState.variables[name]
      if (!prev || JSON.stringify(prev.value) !== JSON.stringify(v.value)) {
        changedVars.push(name)
      }
    }

    for (const [name, arr] of Object.entries(arrays)) {
      const prev = this.prevState.arrays[name]
      if (!prev) {
        changedArrays.push(name)
        changedElements[name] = arr.values.map((_, i) => i)
      } else {
        const changed: number[] = []
        arr.values.forEach((v, i) => {
          if (v !== prev.values[i]) changed.push(i)
        })
        if (changed.length > 0) {
          changedArrays.push(name)
          changedElements[name] = changed
        }
      }
    }

    for (const [name, map] of Object.entries(maps)) {
      const prev = this.prevState.maps[name]
      if (!prev || JSON.stringify(prev.entries) !== JSON.stringify(map.entries)) {
        changedMaps.push(name)
      }
    }

    return { changedVars, changedArrays, changedMaps, changedElements }
  }

  private typeOf(value: unknown): VarState['type'] {
    if (value === null) return 'null'
    if (value === undefined) return 'undefined'
    if (Array.isArray(value)) return 'array'
    return typeof value as VarState['type']
  }

  private sanitize(value: unknown): AlgoValue {
    if (value === null || value === undefined) return null
    if (typeof value === 'number' || typeof value === 'string' || typeof value === 'boolean') {
      return value
    }
    if (Array.isArray(value)) {
      return value.slice(0, 1000).map((v) => this.sanitize(v)) as AlgoValue[]
    }
    if (value instanceof Map) {
      const obj: Record<string, AlgoValue> = {}
      let i = 0
      for (const [k, v] of value.entries()) {
        if (i++ > 50) break
        obj[String(k)] = this.sanitize(v)
      }
      return obj
    }
    if (typeof value === 'object') {
      const obj: Record<string, AlgoValue> = {}
      let i = 0
      for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
        if (i++ > 50 || k.startsWith('__')) continue
        obj[k] = this.sanitize(v)
      }
      return obj
    }
    return String(value)
  }

  private buildDescription(raw: RawObsEvent): string {
    switch (raw.type) {
      case 'assign': return `${String(raw.name ?? '?')} = ${String(raw.value ?? '?')}`
      case 'compare': return `compare ${String(raw.left ?? '?')} ${String(raw.op ?? '?')} ${String(raw.right ?? '?')}`
      case 'swap': return `swap [${String(raw.i ?? '?')}] ↔ [${String(raw.j ?? '?')}]`
      case 'call': return `${String(raw.fn ?? '?')}() called`
      case 'return': return `return ${String(raw.value ?? '')}`
      default: return String(raw.type ?? 'step')
    }
  }
}

export type PrimitiveValue = string | number | boolean | null | undefined

export type AlgoValue =
  | PrimitiveValue
  | AlgoValue[]
  | { [key: string]: AlgoValue }

export type StepType =
  | 'init'
  | 'assign'
  | 'compare'
  | 'swap'
  | 'call'
  | 'return'
  | 'sorted'
  | 'found'
  | 'not_found'
  | 'loop_iter'

export interface VarState {
  name: string
  value: AlgoValue
  type: 'number' | 'string' | 'boolean' | 'array' | 'object' | 'null' | 'undefined'
  changed: boolean
}

export type ElementState =
  | 'default'
  | 'comparing'
  | 'swapping'
  | 'sorted'
  | 'pivot'
  | 'found'
  | 'excluded'
  | 'pointer'

export interface ArrayState {
  name: string
  values: AlgoValue[]
  elementStates: ElementState[]
  pointers?: Record<string, number>
}

export interface StackFrame {
  id: number
  functionName: string
  args: Record<string, AlgoValue>
  locals: Record<string, AlgoValue>
  returnValue?: AlgoValue
  line: number
}

export interface MapState {
  name: string
  entries: Array<{ key: AlgoValue; value: AlgoValue; highlight?: boolean }>
}

export interface HighlightHint {
  type: 'line' | 'variable' | 'array_element'
  target: string
  color?: string
}

export interface StepEvent {
  id: number

  type: StepType

  line: number

  col?: number

  description: string

  variables: Record<string, VarState>

  arrays: Record<string, ArrayState>

  callStack: StackFrame[]

  maps: Record<string, MapState>

  highlights: HighlightHint[]

  diff: StateDiff
}

export interface StateDiff {
  changedVars: string[]
  changedArrays: string[]
  changedMaps: string[]
  changedElements: Record<string, number[]>
}

export type ExecutionStatus =
  | 'idle'
  | 'running'
  | 'paused'
  | 'done'
  | 'error'
  | 'step_limit_exceeded'
  | 'timeout'

export interface ExecutionResult {
  status: 'success' | 'error'
  steps: StepEvent[]
  error?: ExecutionError
  durationMs: number
  language: SupportedLanguage
}

export interface ExecutionError {
  message: string
  line?: number
  col?: number
  type: 'syntax' | 'runtime' | 'step_limit' | 'timeout' | 'security'
}

export type SupportedLanguage = 'javascript' | 'typescript' | 'python'

export type VisualizationType =
  | 'array_bars'
  | 'array_cells'
  | 'linked_list'
  | 'binary_tree'
  | 'graph'
  | 'hash_map'
  | 'call_stack'
  | 'dp_table'
  | 'matrix'

export interface DetectedStructure {
  variableName: string
  vizType: VisualizationType
  confidence: 'high' | 'medium' | 'low'
  reason: string
}

export interface EngineConfig {
  maxSteps: number
  timeoutMs: number
  language: SupportedLanguage
  trackCallStack: boolean
  computeDiffs: boolean
}

export const DEFAULT_ENGINE_CONFIG: EngineConfig = {
  maxSteps: 50_000,
  timeoutMs: 10_000,
  language: 'javascript',
  trackCallStack: true,
  computeDiffs: true,
}

export interface WorkerRunMessage {
  type: 'RUN'
  code: string
  config: EngineConfig
}

export interface WorkerResultMessage {
  type: 'RESULT'
  result: ExecutionResult
}

export interface WorkerProgressMessage {
  type: 'PROGRESS'
  stepsCollected: number
}

export interface WorkerErrorMessage {
  type: 'ERROR'
  error: ExecutionError
}

export type WorkerInMessage = WorkerRunMessage
export type WorkerOutMessage =
  | WorkerResultMessage
  | WorkerProgressMessage
  | WorkerErrorMessage

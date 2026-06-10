import type {
  ExecutionResult, ExecutionError, EngineConfig,
  StepEvent, VarState, ArrayState, MapState,
  StateDiff, AlgoValue, ElementState,
} from '@algolens/types'

export interface VisualMeta {
  swapPair?: [number, number]
  pointers?: Array<{ idx: number; label: string; color: string }>
  windowRange?: [number, number]
  sortedSet?: number[]
}

export function execute(sourceCode: string, config: EngineConfig): ExecutionResult {
  const startMs = Date.now()
  const steps: StepEvent[] = []
  let stepId = 0
  let opsCount = 0
  const MAX_STEPS = config.maxSteps ?? 50_000

  const _s: Record<string, unknown> = {}
  let prevSnap: Record<string, unknown> = {}

  let hint: {
    type: string
    name?: string
    indices?: number[]
    label?: string
  } = { type: 'none' }

  const sortedSets: Record<string, Set<number>> = {}

  const pendingSwap: Record<string, { idx: number; val: number } | null> = {}
  const completedSwaps: Record<string, [number, number] | null> = {}

  function __step__(type: string, line: number, description: string): void {
    opsCount++
    if (opsCount > MAX_STEPS) throw new StepLimitError()

    const variables: Record<string, VarState> = {}
    const arrays: Record<string, ArrayState> = {}
    const maps: Record<string, MapState> = {}
    const changedVars: string[] = []
    const changedArrays: string[] = []
    const changedElements: Record<string, number[]> = {}

    for (const [name, val] of Object.entries(_s)) {
      if (typeof val === 'function') continue

      const prevVal = prevSnap[name]
      const changed = serialize(val) !== serialize(prevVal)
      if (changed) changedVars.push(name)

      if (isNumericArray(val)) {
        const arr = val as number[]
        const prevArr = isNumericArray(prevVal) ? (prevVal as number[]) : []
        const elChanged: number[] = []
        const h = hint

        if (h.name === name && h.type === 'sorted' && h.indices) {
          if (!sortedSets[name]) sortedSets[name] = new Set()
          for (const i of h.indices) sortedSets[name]!.add(i)
        }

        if (h.type === 'loop_outer' && h.name === name) {
          if (!sortedSets[name]) sortedSets[name] = new Set()
          const outerIdx = h.indices?.[0] ?? 0
          for (let k = arr.length - 1; k >= arr.length - 1 - outerIdx; k--) {
            if (k >= 0) sortedSets[name]!.add(k)
          }
        }

        const sorted = sortedSets[name] ?? new Set<number>()

        const elementStates: ElementState[] = arr.map((_, i) => {
          if (sorted.has(i)) return 'sorted'
          if (!h.name || h.name !== name) {
            if (arr[i] !== prevArr[i]) elChanged.push(i)
            return 'default'
          }
          const inHint = h.indices?.includes(i) ?? false
          if (!inHint) {
            if (arr[i] !== prevArr[i]) elChanged.push(i)
            return 'default'
          }
          if (h.type === 'compare') return 'comparing'
          if (h.type === 'swap')    { elChanged.push(i); return 'swapping' }
          if (h.type === 'found')   return 'found'
          if (h.type === 'active')  return 'pointer'
          return 'default'
        })

        if (elChanged.length) { changedArrays.push(name); changedElements[name] = elChanged }

        const meta: VisualMeta = {
          sortedSet: [...sorted],
        }

        const swap = completedSwaps[name]
        if (swap) {
          meta.swapPair = swap
          completedSwaps[name] = null
        }

        arrays[name] = {
          name,
          values: [...arr] as AlgoValue[],
          elementStates,
          ...(meta as object),
        } as ArrayState & VisualMeta

        variables[name] = { name, value: [...arr] as AlgoValue, type: 'array', changed }

      } else if (val instanceof Map) {
        const entries = [...(val as Map<unknown, unknown>).entries()].slice(0, 100)
        maps[name] = {
          name,
          entries: entries.map(([k, v]) => ({ key: k as AlgoValue, value: v as AlgoValue })),
        }
        variables[name] = {
          name,
          value: `Map(${(val as Map<unknown, unknown>).size})` as AlgoValue,
          type: 'object', changed,
        }
      } else {
        variables[name] = { name, value: val as AlgoValue, type: typeOf(val), changed }
      }
    }

    const diff: StateDiff = { changedVars, changedArrays, changedMaps: [], changedElements }
    steps.push({
      id: stepId++,
      type: type as StepEvent['type'],
      line, description, variables, arrays,
      callStack: [], maps, highlights: [], diff,
    })

    prevSnap = shallowClone(_s)
    hint = { type: 'none' }
  }

  function __hint__(type: string, name: string, ...args: (number | string)[]): void {
    const indices = args.filter((a): a is number => typeof a === 'number')
    const label   = args.find((a): a is string  => typeof a === 'string')
    hint = { type, name, indices, label }

    if (type === 'swap') {
      if (pendingSwap[name] == null) {
        pendingSwap[name] = { idx: indices[0]!, val: (_s[name] as number[])[indices[0]!]! }
      } else {
        completedSwaps[name] = [pendingSwap[name]!.idx, indices[0]!]
        pendingSwap[name] = null
      }
    } else {
      pendingSwap[name] = null
    }
  }

  let rewritten: string
  try {
    rewritten = wrapCode(sourceCode)
  } catch (e) {
    return makeErr(steps, 'syntax', e instanceof Error ? e.message : 'Parse error', startMs, config)
  }

  try {
    // eslint-disable-next-line no-new-func
    new Function('_s', '__step__', '__hint__', rewritten)(_s, __step__, __hint__)
  } catch (e) {
    if (e instanceof StepLimitError)
      return makeErr(steps, 'step_limit', `Step limit of ${MAX_STEPS.toLocaleString()} reached.`, startMs, config)
    return makeErr(steps, 'runtime', e instanceof Error ? e.message : String(e), startMs, config)
  }

  if (steps.length === 0)
    return makeErr([], 'runtime', 'No steps captured. Make sure your code has variables and loops.', startMs, config)

  const lastStep = steps[steps.length - 1]
  if (lastStep) {
    for (const [arrName, arrState] of Object.entries(lastStep.arrays)) {
      const vals = arrState.values as number[]
      let sorted = true
      for (let k = 1; k < vals.length; k++) {
        if ((vals[k] as number) < (vals[k-1] as number)) { sorted = false; break }
      }
      if (sorted) {
        const states = arrState.elementStates
        for (let k = 0; k < states.length; k++) states[k] = 'sorted'
      }
    }
  }

  return { status: 'success', steps, durationMs: Date.now() - startMs, language: config.language }
}

function wrapCode(source: string): string {
  const userVars     = collectVarNames(source)
  const primaryArray = findPrimaryArray(source)

  const lines = source.split('\n')
  const out: string[] = ['"use strict";']

  let outerLoopVar: string | null = null

  for (let i = 0; i < lines.length; i++) {
    const lineNum = i + 1
    const line    = lines[i] ?? ''
    const trimmed = line.trim()
    const indent  = /^(\s*)/.exec(line)?.[1] ?? ''

    if (!trimmed || trimmed.startsWith('//')) { out.push(line); continue }

    if (/^function\s+\w+\s*\(/.test(trimmed)) {
      const pm = /function\s+(\w+)\s*\(([^)]*)\)\s*(\{?)/.exec(trimmed)
      if (pm) {
        const params = pm[2]!.split(',').map(s => s.trim()).filter(Boolean)
        const brace  = pm[3] ?? ''
        out.push(line)
        if (brace === '{' && params.length > 0) {
          for (const p of params) out.push(`${indent}  _s.${p} = ${p};`)
          out.push(`${indent}  __step__('call', ${lineNum}, \`${pm[1]}() called\`);`)
        }
      } else {
        out.push(line)
      }
      continue
    }

    const varInit = /^(let|const|var)\s+([a-zA-Z_$][\w$]*)\s*=\s*([\s\S]+?)(?:;?\s*)$/.exec(trimmed)
    if (varInit) {
      const name    = varInit[2]!
      const valExpr = varInit[3]!.replace(/;\s*$/, '').trim()
      const rv      = rewriteRefs(valExpr, userVars)
      out.push(`${indent}_s.${name} = ${rv};`)
      out.push(`${indent}__step__('assign', ${lineNum}, \`${esc(name)} = \${JSON.stringify(_s.${name})}\`);`)
      continue
    }

    const varUninit = /^(let|const|var)\s+([a-zA-Z_$][\w$]*)\s*;?\s*$/.exec(trimmed)
    if (varUninit) {
      out.push(`${indent}_s.${varUninit[2]!} = undefined;`)
      continue
    }

    const forM = /^for\s*\(\s*(let|const|var)\s+([a-zA-Z_$][\w$]*)\s*=\s*([^;]+);\s*([^;]+);\s*([^)]+)\)\s*(\{?)/.exec(trimmed)
    if (forM) {
      const loopVar = forM[2]!
      const init    = rewriteRefs(forM[3]!.trim(), userVars)
      const cond    = rewriteRefs(forM[4]!.trim(), userVars)
      const update  = rewriteLoopUpdate(loopVar, forM[5]!.trim(), userVars)
      const brace   = forM[6] ?? '{'

      out.push(`${indent}for (_s.${loopVar} = ${init}; ${cond}; ${update}) ${brace}`)
      if (brace === '{') {
        const depth = (indent.match(/  /g) ?? []).length
        if (depth <= 1 && primaryArray) {
          outerLoopVar = loopVar
          out.push(`${indent}  __hint__('loop_outer', '${primaryArray}', _s.${loopVar});`)
          out.push(`${indent}  __step__('loop_iter', ${lineNum}, \`outer ${loopVar}=\${_s.${loopVar}}\`);`)
        } else {
          if (primaryArray) {
            out.push(`${indent}  __hint__('active', '${primaryArray}', _s.${loopVar});`)
          }
          out.push(`${indent}  __step__('loop_iter', ${lineNum}, \`inner ${loopVar}=\${_s.${loopVar}}\`);`)
        }
      }
      continue
    }

    if (/^while\s*\(/.test(trimmed)) {
      out.push(rewriteRefs(line, userVars))
      if (trimmed.endsWith('{')) {
        if (primaryArray) {
          out.push(`${indent}  __hint__('active', '${primaryArray}', _s.left ?? 0, _s.mid ?? 0, _s.right ?? 0);`)
        }
        out.push(`${indent}  __step__('loop_iter', ${lineNum}, 'while iter');`)
      }
      continue
    }

    if (/^if\s*\(/.test(trimmed) || /^}\s*else\s+if\s*\(/.test(trimmed)) {
      const compareHint = primaryArray ? detectCompareHint(trimmed, userVars, primaryArray) : null
      if (compareHint) out.push(`${indent}${compareHint}`)
      out.push(rewriteRefs(line, userVars))
      if (trimmed.endsWith('{')) {
        const desc = buildCompareDesc(trimmed)
        out.push(`${indent}  __step__('compare', ${lineNum}, \`${desc}\`);`)
      }
      continue
    }

    const arrAssign = /^([a-zA-Z_$][\w$]*)\[([^\]]+)\]\s*=(?!=)/.exec(trimmed)
    if (arrAssign) {
      const arrName = arrAssign[1]!
      const idxExpr = rewriteRefs(arrAssign[2]!, userVars)
      out.push(`${indent}__hint__('swap', '${arrName}', ${idxExpr});`)
      out.push(rewriteRefs(line, userVars))
      out.push(`${indent}__step__('swap', ${lineNum}, \`${arrName}[\${${idxExpr}}] swapped\`);`)
      continue
    }

    if (/^return\b/.test(trimmed)) {
      out.push(rewriteRefs(line, userVars))
      out.push(`${indent}__step__('return', ${lineNum}, 'return');`)
      continue
    }

    out.push(rewriteRefs(line, userVars))
  }

  return out.join('\n')
}

function detectCompareHint(trimmed: string, userVars: Set<string>, arr: string): string | null {
  const dual = new RegExp(
    `${escapeRe(arr)}\\[([^\\]]+)\\]\\s*[><=!]+\\s*${escapeRe(arr)}\\[([^\\]]+)\\]`
  ).exec(trimmed)
  if (dual) {
    return `__hint__('compare', '${arr}', ${rewriteRefs(dual[1]!.trim(), userVars)}, ${rewriteRefs(dual[2]!.trim(), userVars)});`
  }
  const single = new RegExp(`${escapeRe(arr)}\\[([^\\]]+)\\]`).exec(trimmed)
  if (single) {
    return `__hint__('compare', '${arr}', ${rewriteRefs(single[1]!.trim(), userVars)});`
  }
  return null
}

function buildCompareDesc(trimmed: string): string {
  const inner = /^(?:}\s*else\s+)?if\s*\((.+)\)\s*\{?$/.exec(trimmed)?.[1] ?? 'compare'
  return inner.length > 48 ? inner.slice(0, 48) + '…' : inner
}

function findPrimaryArray(source: string): string | null {
  const m = source.match(/\b(?:let|const|var)\s+([a-zA-Z_$][\w$]*)\s*=\s*\[[\d,\s.-]+\]/)
  return m?.[1] ?? null
}

function collectVarNames(source: string): Set<string> {
  const vars = new Set<string>()
  for (const m of source.matchAll(/\b(?:let|const|var)\s+([a-zA-Z_$][\w$]*)/g))
    if (m[1]) vars.add(m[1])
  for (const m of source.matchAll(/\bfunction\s+([a-zA-Z_$][\w$]*)/g))
    if (m[1]) vars.add(m[1])
  for (const m of source.matchAll(/\bfor\s*\(\s*(?:let|const|var)\s+([a-zA-Z_$][\w$]*)/g))
    if (m[1]) vars.add(m[1])
  for (const m of source.matchAll(/function\s+\w*\s*\(([^)]*)\)/g))
    if (m[1]) for (const p of m[1].split(',').map(s => s.trim()).filter(Boolean)) vars.add(p)

  const builtins = new Set([
    'Math','Array','Object','Map','Set','JSON','Number','String','Boolean',
    'Promise','Error','RegExp','Date','Symbol','console','parseInt','parseFloat',
    'isNaN','isFinite','Infinity','NaN','undefined','null','true','false','void',
    'typeof','instanceof','__step__','__hint__','_s',
    'length','push','pop','shift','unshift','splice','slice','join','indexOf',
    'lastIndexOf','includes','has','get','set','delete','size','keys','values',
    'entries','forEach','map','filter','reduce','find','findIndex','some','every',
    'sort','reverse','flat','flatMap','floor','ceil','round','abs','min','max',
    'pow','sqrt','log','PI','E','random','trunc','sign','toString','valueOf',
    'hasOwnProperty','from','of','isArray',
  ])
  for (const b of builtins) vars.delete(b)
  return vars
}

function rewriteRefs(code: string, vars: Set<string>): string {
  if (vars.size === 0) return code
  let result = code
  const sorted = [...vars].sort((a, b) => b.length - a.length)
  for (const name of sorted) {
    const re = new RegExp(`(?<![._\\w])\\b${escapeRe(name)}\\b`, 'g')
    result = result.replace(re, (match, offset: number, str: string) => {
      const before = str.slice(Math.max(0, offset - 3), offset)
      if (before === '_s.') return match
      const after = str.slice(offset + match.length)
      if (/^\s*\(/.test(after) && !/[.\w]/.test(before.slice(-1) ?? '')) return match
      return `_s.${name}`
    })
  }
  return result
}

function rewriteLoopUpdate(varName: string, update: string, vars: Set<string>): string {
  const t = update.trim()
  if (t === `${varName}++` || t === `++${varName}`) return `_s.${varName}++`
  if (t === `${varName}--` || t === `--${varName}`) return `_s.${varName}--`
  const addEq = new RegExp(`^${escapeRe(varName)}\\s*\\+=\\s*(.+)$`).exec(t)
  if (addEq) return `_s.${varName} += ${rewriteRefs(addEq[1]!.trim(), vars)}`
  const subEq = new RegExp(`^${escapeRe(varName)}\\s*-=\\s*(.+)$`).exec(t)
  if (subEq) return `_s.${varName} -= ${rewriteRefs(subEq[1]!.trim(), vars)}`
  return rewriteRefs(update, vars)
}

function isNumericArray(val: unknown): boolean {
  return Array.isArray(val) && (val as unknown[]).length > 0 &&
    (val as unknown[]).every(v => typeof v === 'number')
}

function typeOf(val: unknown): VarState['type'] {
  if (val === null) return 'null'
  if (val === undefined) return 'undefined'
  if (Array.isArray(val)) return 'array'
  return typeof val as VarState['type']
}

function serialize(val: unknown): string {
  try { return JSON.stringify(val) ?? '' } catch { return String(val) }
}

function shallowClone(obj: Record<string, unknown>): Record<string, unknown> {
  const clone: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(obj))
    clone[k] = Array.isArray(v) ? [...(v as unknown[])] : v
  return clone
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function esc(s: string): string { return s.replace(/`/g, '\\`') }

function makeErr(
  steps: StepEvent[], type: ExecutionError['type'],
  message: string, startMs: number, config: EngineConfig
): ExecutionResult {
  return { status: 'error', steps, error: { message, type }, durationMs: Date.now() - startMs, language: config.language }
}

class StepLimitError extends Error {
  constructor() { super('Step limit reached'); this.name = 'StepLimitError' }
}
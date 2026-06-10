'use client'

import { useAlgoStore } from '@/store/execution'
import type { VarState } from '@algolens/types'

function typeColor(type: VarState['type']): string {
  switch (type) {
    case 'number': return 'text-amber'
    case 'string': return 'text-green'
    case 'boolean': return 'text-purple'
    case 'array': return 'text-accent'
    case 'object': return 'text-muted2'
    default: return 'text-muted2'
  }
}

function formatValue(v: VarState): string {
  if (v.type === 'array') {
    const arr = v.value as unknown[]
    const preview = arr.slice(0, 6).join(', ')
    return `[${preview}${arr.length > 6 ? ', …' : ''}]`
  }
  if (v.type === 'object' && v.value !== null) {
    return '{…}'
  }
  return String(v.value ?? 'null')
}

export function VariablePanel() {
  const currentStep = useAlgoStore((s) => s.currentStep)
  const status = useAlgoStore((s) => s.status)

  if (status === 'idle' || !currentStep) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="font-mono text-[11px] text-muted">
          Run to see live variables →
        </p>
      </div>
    )
  }

  const vars = Object.values(currentStep.variables)
  const maps = Object.values(currentStep.maps)

  if (vars.length === 0 && maps.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="font-mono text-[11px] text-muted">No variables in scope</p>
      </div>
    )
  }

  return (
    <div className="flex flex-wrap gap-1.5 p-2.5 content-start overflow-y-auto h-full">
      {vars.map((v) => (
        <div
          key={v.name}
          className={[
            'flex items-center gap-1.5 rounded border px-2 py-1 font-mono text-[11px] transition-all duration-200',
            v.changed
              ? 'border-amber/40 bg-amber/8 animate-flash-amber'
              : 'border-border2 bg-surface2',
          ].join(' ')}
        >
          <span className="text-accent font-medium">{v.name}</span>
          <span className="text-muted2">=</span>
          <span className="text-text">{formatValue(v)}</span>
          <span className={`text-[9px] rounded px-1 bg-surface ${typeColor(v.type)}`}>
            {v.type}
          </span>
        </div>
      ))}

      {maps.map((m) => (
        <div
          key={m.name}
          className="flex items-center gap-1.5 rounded border border-green/30 bg-green/8 px-2 py-1 font-mono text-[11px] w-full"
        >
          <span className="text-green font-medium">{m.name}</span>
          <span className="text-muted2">=</span>
          <span className="text-text truncate">
            {'{'}{m.entries.slice(0, 4).map(e => `${String(e.key)}→${String(e.value)}`).join(', ')}{m.entries.length > 4 ? ', …' : ''}{'}'}
          </span>
          <span className="text-[9px] rounded px-1 bg-surface text-green ml-auto flex-shrink-0">Map</span>
        </div>
      ))}
    </div>
  )
}

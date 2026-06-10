'use client'

import { useEffect, useRef } from 'react'
import { useAlgoStore } from '@/store/execution'
import type { StepType } from '@algolens/types'

const EVENT_STYLE: Record<StepType, { bg: string; text: string; label: string }> = {
  init:      { bg: 'bg-border2/50',         text: 'text-muted2',  label: 'INIT'    },
  assign:    { bg: 'bg-accent/8',            text: 'text-accent',  label: 'SET'     },
  compare:   { bg: 'bg-amber/8',             text: 'text-amber',   label: 'CMP'     },
  swap:      { bg: 'bg-purple/8',            text: 'text-purple',  label: 'SWAP'    },
  call:      { bg: 'bg-green/6',             text: 'text-green',   label: 'CALL'    },
  return:    { bg: 'bg-green/4',             text: 'text-green',   label: 'RET'     },
  sorted:    { bg: 'bg-green/10',            text: 'text-green',   label: 'SORT'    },
  found:     { bg: 'bg-green/12',            text: 'text-green',   label: 'FOUND'   },
  not_found: { bg: 'bg-red/8',              text: 'text-red',     label: 'MISS'    },
  loop_iter: { bg: 'bg-muted/5',            text: 'text-muted2',  label: 'ITER'    },
}

export function EventLog() {
  const currentIndex = useAlgoStore((s) => s.currentIndex)
  const steps = useAlgoStore((s) => s.steps)
  const logRef = useRef<HTMLDivElement>(null)

  const visibleSteps = steps.slice(Math.max(0, currentIndex - 39), currentIndex + 1)

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight
    }
  }, [currentIndex])

  return (
    <div className="flex flex-col border-l border-border w-48 flex-shrink-0 overflow-hidden">
      <div className="flex items-center gap-2 h-9 px-3 border-b border-border bg-surface flex-shrink-0">
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
          Event Log
        </span>
      </div>

      <div
        ref={logRef}
        className="flex-1 overflow-y-auto p-2 flex flex-col gap-1"
      >
        {visibleSteps.length === 0 ? (
          <p className="font-mono text-[10px] text-muted p-1">Events appear here…</p>
        ) : (
          visibleSteps.map((s, idx) => {
            const style = EVENT_STYLE[s.type] ?? EVENT_STYLE.assign
            const isLatest = idx === visibleSteps.length - 1
            return (
              <div
                key={s.id}
                className={[
                  'rounded px-2 py-1.5 font-mono text-[10px] leading-relaxed border',
                  style.bg,
                  style.text,
                  isLatest
                    ? 'border-current/30 opacity-100'
                    : 'border-transparent opacity-50',
                ].join(' ')}
              >
                <span className="opacity-40 mr-1">#{s.id + 1}</span>
                <span className="font-bold text-[9px] mr-1 opacity-70">
                  [{style.label}]
                </span>
                {s.description}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

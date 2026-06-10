'use client'

import { Play } from 'lucide-react'
import { useAlgoStore } from '@/store/execution'
import { useRunner } from '@/lib/useRunner'
import { PRESETS } from '@/lib/presets'

export function TopBar() {
  const selectedAlgo = useAlgoStore((s) => s.selectedAlgo)
  const setSelectedAlgo = useAlgoStore((s) => s.setSelectedAlgo)
  const setCode = useAlgoStore((s) => s.setCode)
  const status = useAlgoStore((s) => s.status)
  const { run } = useRunner()

  function handlePreset(id: string) {
    const preset = PRESETS.find((p) => p.id === id)
    if (!preset) return
    setSelectedAlgo(id)
    setCode(preset.code)
    useAlgoStore.getState().reset()
  }

  const isRunning = status === 'running'

  return (
    <header className="flex h-12 items-center gap-4 border-b border-border bg-surface px-5 flex-shrink-0">
      <span className="font-display text-2xl tracking-widest leading-none">
        Algo<span className="text-accent">Lens</span>
      </span>

      <div className="h-5 w-px bg-border" />

      <nav className="flex gap-1">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            onClick={() => handlePreset(p.id)}
            className={[
              'rounded px-3 py-1 font-mono text-[11px] border transition-all',
              selectedAlgo === p.id
                ? 'text-accent bg-accent/10 border-accent/30'
                : 'text-muted2 border-transparent hover:text-text hover:bg-surface2',
            ].join(' ')}
          >
            {p.name}
          </button>
        ))}
      </nav>

      <div className="ml-auto flex items-center gap-3">
        <span className="rounded bg-surface2 border border-border2 px-2.5 py-1 font-mono text-[10px] text-muted2">
          JavaScript
        </span>

        <button
          onClick={() => void run()}
          disabled={isRunning}
          className={[
            'flex items-center gap-2 rounded-md px-4 py-1.5 font-mono text-[11px] font-bold tracking-wide text-white transition-all',
            isRunning
              ? 'bg-accent/50 cursor-not-allowed'
              : 'bg-accent hover:bg-accent/90 active:scale-95',
          ].join(' ')}
        >
          <Play size={11} />
          {isRunning ? 'RUNNING…' : 'RUN'}
          <span className="text-white/50 text-[9px] ml-0.5">⌘↵</span>
        </button>
      </div>
    </header>
  )
}

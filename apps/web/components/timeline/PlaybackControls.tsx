'use client'

import {
  SkipBack, ChevronLeft, Play, Pause,
  ChevronRight, SkipForward
} from 'lucide-react'
import { useEffect } from 'react'
import { useAlgoStore } from '@/store/execution'
import { usePlayback } from '@/lib/usePlayback'

const SPEED_OPTIONS = [
  { label: '0.25×', ms: 1600 },
  { label: '0.5×',  ms: 800  },
  { label: '1×',    ms: 400  },
  { label: '2×',    ms: 180  },
  { label: '5×',    ms: 60   },
  { label: '10×',   ms: 16   },
]

export function PlaybackControls() {
  usePlayback()

  const {
    steps, currentIndex, isPlaying, speedMs,
    play, pause, stepForward, stepBack,
    jumpToStart, jumpToEnd, seekTo, setSpeed,
  } = useAlgoStore()

  const hasSteps = steps.length > 0
  const pct = hasSteps ? (currentIndex / Math.max(1, steps.length - 1)) * 100 : 0

  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return

      if (e.code === 'Space') { e.preventDefault(); isPlaying ? pause() : play() }
      if (e.code === 'ArrowRight' && !e.shiftKey) { e.preventDefault(); stepForward() }
      if (e.code === 'ArrowLeft'  && !e.shiftKey) { e.preventDefault(); stepBack() }
      if (e.code === 'ArrowRight' && e.shiftKey)  { e.preventDefault(); jumpToEnd() }
      if (e.code === 'ArrowLeft'  && e.shiftKey)  { e.preventDefault(); jumpToStart() }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [isPlaying, play, pause, stepForward, stepBack, jumpToStart, jumpToEnd])

  function handleTimelineClick(e: React.MouseEvent<HTMLDivElement>) {
    if (!hasSteps) return
    const rect = e.currentTarget.getBoundingClientRect()
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    seekTo(Math.round(pct * (steps.length - 1)))
  }

  return (
    <div className="flex items-center gap-3 border-t border-border bg-surface px-5 py-2.5 flex-shrink-0">
      <button onClick={jumpToStart} disabled={!hasSteps} className="ctrl-btn" title="Jump to start (Shift+←)">
        <SkipBack size={13} />
      </button>
      <button onClick={stepBack} disabled={!hasSteps} className="ctrl-btn" title="Step back (←)">
        <ChevronLeft size={14} />
      </button>

      <button
        onClick={isPlaying ? pause : play}
        disabled={!hasSteps}
        title="Play/Pause (Space)"
        className={[
          'flex items-center justify-center w-10 h-10 rounded-lg border transition-all',
          hasSteps
            ? isPlaying
              ? 'text-accent border-accent bg-surface2'
              : 'text-white bg-accent border-accent shadow-[0_0_20px_rgba(79,142,255,0.35)]'
            : 'text-muted border-border2 bg-surface2 cursor-not-allowed opacity-40',
        ].join(' ')}
      >
        {isPlaying ? <Pause size={15} /> : <Play size={15} />}
      </button>

      <button onClick={stepForward} disabled={!hasSteps} className="ctrl-btn" title="Step forward (→)">
        <ChevronRight size={14} />
      </button>
      <button onClick={jumpToEnd} disabled={!hasSteps} className="ctrl-btn" title="Jump to end (Shift+→)">
        <SkipForward size={13} />
      </button>

      <div
        className="relative flex-1 h-8 flex items-center cursor-pointer group"
        onClick={handleTimelineClick}
      >
        <div className="w-full h-1 bg-border2 rounded-full relative">
          <div
            className="absolute left-0 top-0 h-full bg-accent rounded-full shadow-[0_0_8px_rgba(79,142,255,0.6)] transition-all duration-100"
            style={{ width: `${pct}%` }}
          />

          {steps.map((s, i) =>
            s.type === 'swap' || s.type === 'sorted' ? (
              <div
                key={i}
                className="absolute top-1/2 -translate-y-1/2 w-1 h-1 rounded-full pointer-events-none"
                style={{
                  left: `${(i / Math.max(1, steps.length - 1)) * 100}%`,
                  background: s.type === 'swap' ? '#a855f7' : '#22d38a',
                  transform: 'translateX(-50%) translateY(-50%)',
                }}
              />
            ) : null
          )}

          {hasSteps && (
            <div
              className="absolute top-1/2 w-3 h-3 rounded-full bg-accent border-2 border-bg shadow-[0_0_8px_rgba(79,142,255,0.8)] -translate-y-1/2 -translate-x-1/2 transition-[left] duration-100"
              style={{ left: `${pct}%` }}
            />
          )}
        </div>
      </div>

      <span className="font-mono text-[11px] text-muted2 w-20 text-right flex-shrink-0">
        {hasSteps ? (
          <><span className="text-accent font-bold">{currentIndex + 1}</span> / {steps.length}</>
        ) : '— / —'}
      </span>

      <select
        value={speedMs}
        onChange={(e) => setSpeed(Number(e.target.value))}
        className="rounded border border-border2 bg-surface2 px-2 py-1 font-mono text-[11px] text-muted2 outline-none cursor-pointer"
      >
        {SPEED_OPTIONS.map((o) => (
          <option key={o.ms} value={o.ms}>{o.label}</option>
        ))}
      </select>
    </div>
  )
}

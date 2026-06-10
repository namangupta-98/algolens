'use client'

import { useState, useEffect, useRef, useMemo } from 'react'
import { useAlgoStore } from '@/store/execution'
import type { StepType } from '@algolens/types'
import { getProfile, runningStats, TIER_COLOR } from '@/lib/complexity'

const EVT: Record<StepType, { dot: string; label: string; dim: boolean }> = {
  init: { dot: '#334155', label: 'INIT', dim: true },
  assign: { dot: '#4f8eff', label: 'SET', dim: false },
  compare: { dot: '#f5a623', label: 'CMP', dim: false },
  swap: { dot: '#c026d3', label: 'SWP', dim: false },
  call: { dot: '#22c55e', label: 'CALL', dim: true },
  return: { dot: '#22c55e', label: 'RET', dim: true },
  sorted: { dot: '#22c55e', label: 'DONE', dim: false },
  found: { dot: '#22c55e', label: 'FIND', dim: false },
  not_found: { dot: '#ef4444', label: 'MISS', dim: false },
  loop_iter: { dot: '#334155', label: 'ITER', dim: true },
}

function EventLog() {
  const currentIndex = useAlgoStore((s) => s.currentIndex)
  const steps = useAlgoStore((s) => s.steps)
  const ref = useRef<HTMLDivElement>(null)

  const visible = steps.slice(Math.max(0, currentIndex - 49), currentIndex + 1)

  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight
  }, [currentIndex])

  if (steps.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="font-mono text-[10px] text-white/15">no events yet</p>
      </div>
    )
  }

  return (
    <div ref={ref} className="flex-1 overflow-y-auto overflow-x-hidden">
      {visible.map((step, i) => {
        const isNow = i === visible.length - 1
        const e = EVT[step.type] ?? EVT.assign
        return (
          <div
            key={step.id}
            className={`flex items-start gap-2 border-b border-white/[0.03] px-3 py-[5px] ${
              isNow ? 'bg-white/[0.04]' : ''
            }`}
          >
            <span
              className="mt-[5px] h-[3px] w-[3px] flex-shrink-0 rounded-full"
              style={{ background: e.dot, boxShadow: isNow ? `0 0 6px ${e.dot}` : 'none' }}
            />
            <span
              className="w-8 flex-shrink-0 font-mono text-[9px]"
              style={{ color: e.dot + (e.dim ? '77' : 'cc') }}
            >
              {e.label}
            </span>
            <span
              className={`truncate font-mono text-[9px] leading-tight ${
                isNow ? 'text-white/60' : e.dim ? 'text-white/20' : 'text-white/40'
              }`}
            >
              {step.description}
            </span>
          </div>
        )
      })}
    </div>
  )
}

function Sparkline({ history, color }: { history: number[]; color: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = ref.current
    if (!cv || history.length < 2) return
    const ctx = cv.getContext('2d')
    if (!ctx) return

    const W = cv.offsetWidth || 140
    const H = 36
    cv.width = W
    cv.height = H
    ctx.clearRect(0, 0, W, H)

    const max = Math.max(...history, 1)
    const pts = history.map((v, i) => ({
      x: (i / (history.length - 1)) * (W - 2) + 1,
      y: H - 3 - (v / max) * (H - 6),
    }))

    const g = ctx.createLinearGradient(0, 0, 0, H)
    g.addColorStop(0, color + '33')
    g.addColorStop(1, color + '00')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.moveTo(pts[0]!.x, H)
    for (const p of pts) ctx.lineTo(p.x, p.y)
    ctx.lineTo(pts[pts.length - 1]!.x, H)
    ctx.closePath()
    ctx.fill()

    ctx.strokeStyle = color
    ctx.lineWidth = 1.5
    ctx.lineJoin = 'round'
    ctx.shadowColor = color
    ctx.shadowBlur = 5
    ctx.beginPath()
    pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)))
    ctx.stroke()

    const last = pts[pts.length - 1]!
    ctx.fillStyle = color
    ctx.shadowBlur = 10
    ctx.beginPath()
    ctx.arc(last.x, last.y, 2.5, 0, Math.PI * 2)
    ctx.fill()
  }, [history, color])

  return <canvas ref={ref} className="w-full" style={{ height: 36 }} />
}

function Ticker({ n, color }: { n: number; color: string }) {
  const [shown, setShown] = useState(n)
  const [flash, setFlash] = useState(false)
  const prevRef = useRef(n)

  useEffect(() => {
    if (n === prevRef.current) return
    prevRef.current = n
    setShown(n)
    setFlash(true)
    const t = setTimeout(() => setFlash(false), 280)
    return () => clearTimeout(t)
  }, [n])

  return (
    <span
      className="font-mono text-[13px] font-bold tabular-nums transition-all duration-150"
      style={{
        color,
        textShadow: flash ? `0 0 12px ${color}` : 'none',
        transform: flash ? 'scale(1.1)' : 'scale(1)',
        display: 'inline-block',
      }}
    >
      {shown}
    </span>
  )
}

function StatRow({
  label,
  current,
  total,
  color,
}: {
  label: string
  current: number
  total: number
  color: string
}) {
  const pct = total > 0 ? Math.min(100, (current / total) * 100) : 0
  const prev = useRef(pct)
  useEffect(() => {
    prev.current = pct
  }, [pct])

  return (
    <div className="space-y-[3px]">
      <div className="flex items-baseline justify-between">
        <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-white/30">
          {label}
        </span>
        <div className="flex items-baseline gap-1">
          <Ticker n={current} color={color} />
          <span className="font-mono text-[8px] text-white/20">/{total}</span>
        </div>
      </div>
      <div className="relative h-[3px] overflow-hidden rounded-full bg-white/[0.06]">
        <div className="absolute inset-0 rounded-full" style={{ background: color + '18' }} />
        <div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{
            width: `${pct}%`,
            background: `linear-gradient(90deg, ${color}99, ${color})`,
            boxShadow: `0 0 6px ${color}88`,
            transition: 'width 80ms ease-out',
          }}
        />
      </div>
    </div>
  )
}

function ComplexityPanel() {
  const steps = useAlgoStore((s) => s.steps)
  const currentIndex = useAlgoStore((s) => s.currentIndex)
  const selectedAlgo = useAlgoStore((s) => s.selectedAlgo)

  const profile = useMemo(() => getProfile(selectedAlgo), [selectedAlgo])
  const accent = TIER_COLOR[profile.tier]

  const live = useMemo(() => runningStats(steps, currentIndex), [steps, currentIndex])

  const total = useMemo(() => runningStats(steps, steps.length - 1), [steps])

  const sparkHistory = useMemo(() => {
    if (steps.length < 2) return []
    const samples = Math.min(60, steps.length)
    const stride = Math.max(1, Math.floor(steps.length / samples))
    const out: number[] = []
    for (let i = 0; i < steps.length; i += stride) {
      out.push(runningStats(steps, i).comparisons)
    }
    return out
  }, [steps])

  const sparkCurrent = useMemo(() => {
    if (sparkHistory.length === 0) return []
    const idx = Math.floor(
      (currentIndex / Math.max(1, steps.length - 1)) * (sparkHistory.length - 1)
    )
    return sparkHistory.slice(0, idx + 1)
  }, [sparkHistory, currentIndex, steps.length])

  const inputSize = useMemo(() => {
    const arr = steps[0] ? Object.values(steps[0].arrays)[0] : null
    return arr?.values.length ?? 0
  }, [steps])

  const progress = steps.length > 1 ? currentIndex / (steps.length - 1) : 1
  const stepLabel = steps.length > 0 ? `${currentIndex + 1} / ${steps.length}` : '—'

  if (steps.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 pb-4">
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="opacity-20">
          <path
            d="M4 24 L8 16 L14 20 L20 8 L24 12"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="12" r="2" fill="currentColor" />
        </svg>
        <p className="text-center font-mono text-[9px] leading-relaxed text-white/20">
          run an algorithm
          <br />
          to see complexity
        </p>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto overflow-x-hidden">
      <div className="border-b border-white/[0.05] px-3 pb-2 pt-3">
        <div className="mb-2 flex items-center justify-between">
          <div
            className="rounded px-2 py-[2px] font-mono text-[11px] font-bold"
            style={{
              color: accent, 
              background: accent + '18',
              border: `1px solid ${accent}33`,
              textShadow: `0 0 10px ${accent}`,
            }}
          >
            {profile.timeAvg}
          </div>
          <span className="font-mono text-[8px] text-white/25">{stepLabel}</span>
        </div>

        <div className="relative h-[2px] overflow-hidden rounded-full bg-white/[0.05]">
          <div
            className="absolute inset-y-0 left-0 rounded-full transition-all duration-75"
            style={{
              width: `${progress * 100}%`,
              background: `linear-gradient(90deg, ${accent}66, ${accent})`,
              boxShadow: `0 0 8px ${accent}`,
            }}
          />
        </div>
      </div>

      <div className="space-y-2.5 border-b border-white/[0.05] px-3 pb-2.5 pt-2.5">
        <p className="font-mono text-[7px] uppercase tracking-[0.2em] text-white/20">
          Live operations
        </p>
        <StatRow
          label="comparisons"
          current={live.comparisons}
          total={total.comparisons}
          color="#f5a623"
        />
        <StatRow label="swaps" current={live.swaps} total={total.swaps} color="#c026d3" />
        <StatRow
          label="assignments"
          current={live.assignments}
          total={total.assignments}
          color="#4f8eff"
        />
        <StatRow
          label="loop iters"
          current={live.loopIters}
          total={total.loopIters}
          color="#475569"
        />

        <div className="flex items-center justify-between border-t border-white/[0.04] pt-1">
          <span className="font-mono text-[7px] uppercase tracking-[0.12em] text-white/20">
            total ops
          </span>
          <div className="flex items-baseline gap-1">
            <Ticker n={live.totalOps} color={accent} />
            <span className="font-mono text-[7px] text-white/20">ops</span>
          </div>
        </div>
      </div>

      <div className="border-b border-white/[0.05] px-3 pb-2 pt-2.5">
        <div className="mb-1.5 flex items-center justify-between">
          <p className="font-mono text-[7px] uppercase tracking-[0.2em] text-white/20">
            Comparison growth
          </p>
          <span className="font-mono text-[8px]" style={{ color: '#f5a623' + 'aa' }}>
            {live.comparisons} cmps
          </span>
        </div>
        {sparkCurrent.length >= 2 ? (
          <Sparkline history={sparkCurrent} color="#f5a623" />
        ) : (
          <div className="flex h-9 items-center">
            <div className="h-px w-full bg-white/[0.06]" />
          </div>
        )}
        <div className="mt-0.5 flex justify-between">
          <span className="font-mono text-[7px] text-white/15">start</span>
          <span className="font-mono text-[7px] text-white/15">now</span>
        </div>
      </div>

      <div className="border-b border-white/[0.05] px-3 pb-2.5 pt-2.5">
        <p className="mb-2 font-mono text-[7px] uppercase tracking-[0.2em] text-white/20">
          Time complexity
        </p>

        <div className="mb-2.5 grid grid-cols-3 gap-1">
          {(
            [
              { k: 'Best', v: profile.timeBest, c: '#22c55e' },
              { k: 'Avg', v: profile.timeAvg, c: accent },
              { k: 'Worst', v: profile.timeWorst, c: '#f97316' },
            ] as const
          ).map(({ k, v, c }) => (
            <div
              key={k}
              className="rounded border border-white/[0.04] bg-white/[0.03] p-1.5 text-center"
            >
              <p className="mb-0.5 font-mono text-[6px] uppercase tracking-wider text-white/25">
                {k}
              </p>
              <p className="font-mono text-[10px] font-bold" style={{ color: c }}>
                {v}
              </p>
            </div>
          ))}
        </div>

        <p className="font-mono text-[8px] leading-[1.55] text-white/30">{profile.timeWhy}</p>
      </div>

      <div className="px-3 pb-3 pt-2.5">
        <p className="mb-2 font-mono text-[7px] uppercase tracking-[0.2em] text-white/20">
          Space complexity
        </p>

        <div className="mb-2 flex items-center justify-between">
          <span className="font-mono text-[8px] text-white/30">auxiliary space</span>
          <span
            className="font-mono text-[11px] font-bold"
            style={{ color: '#60a5fa', textShadow: '0 0 8px #60a5fa88' }}
          >
            {profile.space}
          </span>
        </div>

        {inputSize > 0 && (
          <div className="mb-2.5 space-y-1.5">
            <div>
              <div className="mb-[3px] flex justify-between">
                <span className="font-mono text-[7px] text-white/25">input array</span>
                <span className="font-mono text-[7px] text-white/30">n = {inputSize}</span>
              </div>
              <div className="h-[3px] overflow-hidden rounded-full bg-white/[0.05]">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: '100%',
                    background: 'linear-gradient(90deg, #60a5fa55, #60a5fa)',
                  }}
                />
              </div>
            </div>

            <div>
              <div className="mb-[3px] flex justify-between">
                <span className="font-mono text-[7px] text-white/25">aux. overhead</span>
                <span className="font-mono text-[7px] text-white/30">{profile.space}</span>
              </div>
              <div className="h-[3px] overflow-hidden rounded-full bg-white/[0.05]">
                <div
                  className="h-full rounded-full"
                  style={{
                    width:
                      profile.space === 'O(1)'
                        ? '2%'
                        : profile.space === 'O(log n)'
                          ? '12%'
                          : profile.space === 'O(n)'
                            ? '100%'
                            : '40%',
                    background: 'linear-gradient(90deg, #a78bfa55, #a78bfa)',
                  }}
                />
              </div>
            </div>
          </div>
        )}

        <p className="font-mono text-[8px] leading-[1.55] text-white/30">{profile.spaceWhy}</p>
      </div>
    </div>
  )
}

type Tab = 'log' | 'complexity'

export function RightPanel() {
  const [tab, setTab] = useState<Tab>('log')
  const steps = useAlgoStore((s) => s.steps)
  const live = useMemo(() => runningStats(steps, steps.length - 1), [steps])

  return (
    <div className="border-border flex w-52 flex-shrink-0 flex-col overflow-hidden border-l">
      <div className="border-border bg-surface flex h-9 flex-shrink-0 items-stretch border-b">
        {[
          { id: 'log' as Tab, label: 'Events' },
          { id: 'complexity' as Tab, label: 'Ω Complexity' },
        ].map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex-1 font-mono text-[9px] uppercase tracking-wider transition-colors ${
              tab === id
                ? 'text-accent border-accent border-b-2'
                : 'text-white/25 hover:text-white/50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'log' && <EventLog />}
      {tab === 'complexity' && <ComplexityPanel />}
    </div>
  )
}

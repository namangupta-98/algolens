'use client'

import { useEffect, useRef, useCallback } from 'react'
import { useAlgoStore } from '@/store/execution'
import type { ElementState } from '@algolens/types'

const T = {
  bg: '#080b14',
  default: { fill: '#1a2d52', top: '#253d6e', glow: 'transparent', text: '#3d5080' },
  compare: { fill: '#7a3a00', top: '#f5a623', glow: 'rgba(245,166,35,0.8)', text: '#ffd166' },
  swap: { fill: '#5c1a6b', top: '#c026d3', glow: 'rgba(192,38,211,0.9)', text: '#e879f9' },
  sorted: { fill: '#063322', top: '#16a34a', glow: 'rgba(22,163,74,0.5)', text: '#4ade80' },
  found: { fill: '#063322', top: '#22c55e', glow: 'rgba(34,197,94,1)', text: '#86efac' },
  pivot: { fill: '#7f1d1d', top: '#ef4444', glow: 'rgba(239,68,68,0.8)', text: '#fca5a5' },
  excluded: { fill: '#0d111d', top: '#141c30', glow: 'transparent', text: '#1a2235' },
  pointer: { fill: '#1a2d52', top: '#3b82f6', glow: 'rgba(59,130,246,0.5)', text: '#93c5fd' },
} as const

const STATE_THEME: Record<ElementState, typeof T.default> = {
  default: T.default,
  comparing: T.compare,
  swapping: T.swap,
  sorted: T.sorted,
  found: T.found,
  pivot: T.pivot,
  excluded: T.excluded,
  pointer: T.pointer,
}

const PTR_COLORS = ['#22c55e', '#ef4444', '#f59e0b', '#a855f7', '#38bdf8']
const PTR_LABELS = ['L', 'R', 'M', 'S', 'F']

interface SwapAnim {
  ai: number
  aj: number
  xA: number
  xB: number
  hA: number
  hB: number
  vA: number
  vB: number
  t: number
}

interface Geo {
  barW: number
  gap: number
  startX: number
  maxH: number
  baseY: number
}

function geo(W: number, H: number, n: number): Geo {
  const padX = 40
  const padT = 20
  const padB = 72
  const gap = Math.max(2, Math.min(10, ((W - padX * 2) / n) * 0.15))
  const barW = Math.max(6, (W - padX * 2 - gap * (n - 1)) / n)
  const total = n * barW + (n - 1) * gap
  const startX = (W - total) / 2
  return { barW, gap, startX, maxH: H - padT - padB, baseY: H - padB }
}

function bx(i: number, g: Geo): number {
  return g.startX + i * (g.barW + g.gap)
}

function ease(t: number): number {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t
}

function easePeak(t: number): number {
  return Math.sin(Math.PI * t)
}

export function ArrayVisualizer() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const rafRef = useRef<number | null>(null)
  const animRef = useRef<SwapAnim | null>(null)
  const prevIdRef = useRef<number>(-1)
  const sortedRef = useRef<Set<number>>(new Set())

  const step = useAlgoStore((s) => s.currentStep)
  const status = useAlgoStore((s) => s.status)

  const arr = step ? (Object.values(step.arrays)[0] ?? null) : null
  const vals = arr?.values as number[] | undefined
  const sts = arr?.elementStates ?? []

  const draw = useCallback(
    (ts: number) => {
      const cv = canvasRef.current
      const con = containerRef.current
      if (!cv || !con || !vals || vals.length === 0) return

      const ctx = cv.getContext('2d')
      if (!ctx) return

      const W = cv.width,
        H = cv.height
      if (!W || !H) return

      ctx.clearRect(0, 0, W, H)

      const n = vals.length
      const g = geo(W, H, n)
      const maxV = Math.max(...vals, 1)
      const anim = animRef.current

      const sorted = sortedRef.current
      if (sorted.size > 0) {
        const sortedArr = [...sorted].sort((a, b) => a - b)
        let groupStart = sortedArr[0]!
        let groupEnd = sortedArr[0]!
        const groups: [number, number][] = []
        for (let k = 1; k <= sortedArr.length; k++) {
          if (k < sortedArr.length && sortedArr[k] === groupEnd + 1) {
            groupEnd = sortedArr[k]!
          } else {
            groups.push([groupStart, groupEnd])
            groupStart = sortedArr[k]!
            groupEnd = sortedArr[k]!
          }
        }
        for (const [s, e] of groups) {
          const rx = bx(s, g) - 4
          const rw = bx(e, g) + g.barW + 4 - rx
          const rGr = ctx.createLinearGradient(rx, 0, rx + rw, 0)
          rGr.addColorStop(0, 'rgba(22,163,74,0)')
          rGr.addColorStop(0.2, 'rgba(22,163,74,0.07)')
          rGr.addColorStop(1, 'rgba(22,163,74,0.14)')
          ctx.save()
          ctx.fillStyle = rGr
          ctx.beginPath()
          ctx.roundRect(rx, g.baseY - g.maxH - 6, rw, g.maxH + 6, 4)
          ctx.fill()
          ctx.strokeStyle = 'rgba(22,163,74,0.22)'
          ctx.lineWidth = 1
          ctx.setLineDash([4, 5])
          ctx.beginPath()
          ctx.moveTo(rx + 4, g.baseY - g.maxH - 6)
          ctx.lineTo(rx + rw - 4, g.baseY - g.maxH - 6)
          ctx.stroke()
          ctx.setLineDash([])
          ctx.restore()
        }
      }

      let wL = -1,
        wR = -1
      for (let k = 0; k < n; k++) {
        const s = sts[k]
        if (s === 'comparing' || s === 'pointer') {
          if (wL === -1) wL = k
          wR = k
        }
      }
      if (wL >= 0 && wR > wL) {
        const wx = bx(wL, g) - 7
        const ww = bx(wR, g) + g.barW + 7 - wx
        const wGr = ctx.createLinearGradient(wx, 0, wx + ww, 0)
        wGr.addColorStop(0, 'rgba(245,158,11,0.02)')
        wGr.addColorStop(0.5, 'rgba(245,158,11,0.09)')
        wGr.addColorStop(1, 'rgba(245,158,11,0.02)')
        ctx.save()
        ctx.fillStyle = wGr
        ctx.beginPath()
        ctx.roundRect(wx, g.baseY - g.maxH - 4, ww, g.maxH + 4, 6)
        ctx.fill()
        ctx.strokeStyle = 'rgba(245,158,11,0.28)'
        ctx.lineWidth = 1.5
        ctx.setLineDash([6, 4])
        ctx.strokeRect(wx, g.baseY - g.maxH - 4, ww, g.maxH + 4)
        ctx.setLineDash([])
        ctx.restore()
      }

      ctx.strokeStyle = 'rgba(255,255,255,0.025)'
      ctx.lineWidth = 1
      for (let k = 1; k <= 4; k++) {
        const y = g.baseY - (g.maxH * k) / 4
        ctx.beginPath()
        ctx.moveTo(g.startX - 6, y)
        ctx.lineTo(g.startX + n * (g.barW + g.gap) - g.gap + 6, y)
        ctx.stroke()
      }

      if (anim && anim.t < 1) {
        const t = ease(anim.t)
        const liftT = easePeak(anim.t)
        const arc = liftT * Math.min(100, g.maxH * 0.55)

        const pairs = [
          { startX: anim.xA, endX: anim.xB, h: anim.hA, v: anim.vA, dir: 1 },
          { startX: anim.xB, endX: anim.xA, h: anim.hB, v: anim.vB, dir: -1 },
        ]
        for (const p of pairs) {
          const cx = p.startX + (p.endX - p.startX) * t
          const cy = g.baseY - p.h - arc * 0.85
          const r = Math.min(4, g.barW * 0.2)

          ctx.save()
          ctx.shadowColor = 'rgba(192,38,211,0.95)'
          ctx.shadowBlur = 32
          const barGr = ctx.createLinearGradient(cx, cy, cx, g.baseY)
          barGr.addColorStop(0, '#e879f9')
          barGr.addColorStop(0.5, '#a21caf')
          barGr.addColorStop(1, '#5c1a6b')
          ctx.fillStyle = barGr
          ctx.beginPath()
          ctx.moveTo(cx + r, cy)
          ctx.lineTo(cx + g.barW - r, cy)
          ctx.arcTo(cx + g.barW, cy, cx + g.barW, cy + r, r)
          ctx.lineTo(cx + g.barW, g.baseY)
          ctx.lineTo(cx, g.baseY)
          ctx.lineTo(cx, cy + r)
          ctx.arcTo(cx, cy, cx + r, cy, r)
          ctx.closePath()
          ctx.fill()

          ctx.strokeStyle = '#f0abfc'
          ctx.lineWidth = 2
          ctx.shadowBlur = 16
          ctx.beginPath()
          ctx.moveTo(cx + r, cy)
          ctx.lineTo(cx + g.barW - r, cy)
          ctx.stroke()
          ctx.restore()

          if (g.barW >= 14) {
            ctx.save()
            ctx.fillStyle = '#f0abfc'
            ctx.font = `bold ${Math.min(11, g.barW * 0.5)}px "JetBrains Mono", monospace`
            ctx.textAlign = 'center'
            ctx.shadowColor = 'rgba(192,38,211,0.8)'
            ctx.shadowBlur = 8
            ctx.fillText(String(p.v), cx + g.barW / 2, cy - 6)
            ctx.restore()
          }
        }

        const midX = (anim.xA + anim.xB) / 2 + g.barW / 2
        const peakY = g.baseY - Math.max(anim.hA, anim.hB) - Math.min(100, g.maxH * 0.55)
        ctx.save()
        ctx.strokeStyle = 'rgba(192,38,211,0.25)'
        ctx.lineWidth = 1.5
        ctx.setLineDash([3, 6])
        ctx.beginPath()
        ctx.moveTo(anim.xA + g.barW / 2, g.baseY - anim.hA)
        ctx.quadraticCurveTo(midX, peakY, anim.xB + g.barW / 2, g.baseY - anim.hB)
        ctx.stroke()
        ctx.setLineDash([])
        ctx.restore()
      }

      vals.forEach((v, i) => {
        const vn = v as number

        if (anim && anim.t < 1 && (i === anim.ai || i === anim.aj)) return

        const x = bx(i, g)
        const barH = Math.max(4, (vn / maxV) * g.maxH)
        const y = g.baseY - barH
        const st = sts[i] ?? 'default'
        const theme = STATE_THEME[st]
        const r = Math.min(4, g.barW * 0.18)
        const active = st !== 'default' && st !== 'excluded'

        if (active && theme.glow !== 'transparent') {
          ctx.save()
          ctx.shadowColor = theme.glow
          ctx.shadowBlur = st === 'swapping' ? 40 : st === 'comparing' ? 30 : 16
          ctx.fillStyle = theme.glow
          ctx.globalAlpha = 0.15
          ctx.beginPath()
          ctx.roundRect(x - 4, y - 4, g.barW + 8, barH + 8, r + 2)
          ctx.fill()
          ctx.globalAlpha = 1
          ctx.restore()
        }

        const gr = ctx.createLinearGradient(x, y, x, g.baseY)
        gr.addColorStop(0, theme.top)
        gr.addColorStop(0.3, theme.fill)
        gr.addColorStop(1, theme.fill + 'bb')
        ctx.save()
        if (active) {
          ctx.shadowColor = theme.glow
          ctx.shadowBlur = 14
        }
        ctx.fillStyle = gr
        ctx.beginPath()
        ctx.moveTo(x + r, y)
        ctx.lineTo(x + g.barW - r, y)
        ctx.arcTo(x + g.barW, y, x + g.barW, y + r, r)
        ctx.lineTo(x + g.barW, g.baseY)
        ctx.lineTo(x, g.baseY)
        ctx.lineTo(x, y + r)
        ctx.arcTo(x, y, x + r, y, r)
        ctx.closePath()
        ctx.fill()

        if (active) {
          ctx.strokeStyle = theme.top
          ctx.lineWidth = st === 'comparing' ? 2.5 : st === 'swapping' ? 2.5 : 2
          ctx.shadowBlur = 20
          ctx.beginPath()
          ctx.moveTo(x + r, y)
          ctx.lineTo(x + g.barW - r, y)
          ctx.stroke()
        }
        ctx.restore()

        if (g.barW >= 11) {
          ctx.save()
          ctx.fillStyle = theme.text
          ctx.font = `${active ? 'bold ' : ''}${Math.min(12, g.barW * 0.5)}px "JetBrains Mono", monospace`
          ctx.textAlign = 'center'
          if (active && theme.glow !== 'transparent') {
            ctx.shadowColor = theme.glow
            ctx.shadowBlur = 6
          }
          ctx.fillText(String(vn), x + g.barW / 2, g.baseY + 14)
          ctx.restore()
        }

        if (g.barW >= 16) {
          ctx.fillStyle = 'rgba(60,75,110,0.6)'
          ctx.font = `${Math.min(8, g.barW * 0.34)}px "JetBrains Mono", monospace`
          ctx.textAlign = 'center'
          ctx.fillText(String(i), x + g.barW / 2, g.baseY + 26)
        }
      })

      const cmpIdxs = sts.map((s, i) => (s === 'comparing' ? i : -1)).filter((i) => i >= 0)
      const ptrIdxs = sts.map((s, i) => (s === 'pointer' ? i : -1)).filter((i) => i >= 0)

      const hasNamedPtrs = ptrIdxs.length >= 2

      const cursors: Array<{ idx: number; label: string; color: string }> = []

      if (cmpIdxs.length === 2) {
        cursors.push({ idx: cmpIdxs[0]!, color: PTR_COLORS[0]!, label: 'j' })
        cursors.push({ idx: cmpIdxs[1]!, color: PTR_COLORS[1]!, label: 'j+1' })
      } else if (cmpIdxs.length === 1 && ptrIdxs.length >= 2) {
        const [l, r2, m] = ptrIdxs
        if (l !== undefined) cursors.push({ idx: l, color: PTR_COLORS[0]!, label: 'L' })
        if (r2 !== undefined) cursors.push({ idx: r2, color: PTR_COLORS[1]!, label: 'R' })
        if (m !== undefined) cursors.push({ idx: m, color: PTR_COLORS[2]!, label: 'M' })
      } else if (ptrIdxs.length === 1 && cmpIdxs.length === 0) {
        cursors.push({ idx: ptrIdxs[0]!, color: PTR_COLORS[0]!, label: 'i' })
      } else if (ptrIdxs.length >= 2 && cmpIdxs.length === 0) {
        cursors.push({ idx: ptrIdxs[0]!, color: PTR_COLORS[0]!, label: 'i' })
        cursors.push({ idx: ptrIdxs[1]!, color: PTR_COLORS[4]!, label: 'j' })
      }

      for (const cur of cursors) {
        if (cur.idx < 0 || cur.idx >= n) continue
        const cx = bx(cur.idx, g) + g.barW / 2
        const barH = Math.max(4, ((vals[cur.idx] as number) / maxV) * g.maxH)
        const tipY = g.baseY - barH - 8

        ctx.save()
        ctx.strokeStyle = cur.color
        ctx.lineWidth = 1.5
        ctx.globalAlpha = 0.75
        ctx.setLineDash([3, 4])
        ctx.shadowColor = cur.color
        ctx.shadowBlur = 8
        ctx.beginPath()
        ctx.moveTo(cx, g.baseY + 40)
        ctx.lineTo(cx, tipY + 12)
        ctx.stroke()
        ctx.setLineDash([])
        ctx.restore()

        ctx.save()
        ctx.fillStyle = cur.color
        ctx.shadowColor = cur.color
        ctx.shadowBlur = 14
        ctx.beginPath()
        ctx.moveTo(cx, tipY)
        ctx.lineTo(cx - 6, tipY + 12)
        ctx.lineTo(cx + 6, tipY + 12)
        ctx.closePath()
        ctx.fill()
        ctx.restore()

        const font = 'bold 9px "JetBrains Mono", monospace'
        ctx.font = font
        const tw = ctx.measureText(cur.label).width
        const lw = tw + 14
        const lx = cx - lw / 2
        const ly = g.baseY + 44

        ctx.save()
        ctx.fillStyle = cur.color
        ctx.globalAlpha = 0.9
        ctx.shadowColor = cur.color
        ctx.shadowBlur = 10
        ctx.beginPath()
        ctx.roundRect(lx, ly, lw, 17, 4)
        ctx.fill()
        ctx.restore()

        ctx.save()
        ctx.fillStyle = '#080b14'
        ctx.font = font
        ctx.textAlign = 'center'
        ctx.fillText(cur.label, cx, ly + 12)
        ctx.restore()
      }

      if (anim && anim.t < 1) {
        anim.t = Math.min(1, anim.t + 0.05)
        rafRef.current = requestAnimationFrame(draw)
      }
    },
    [vals, sts]
  )

  useEffect(() => {
    if (!step || !arr) return
    const id = step.id

    const newSorted = new Set<number>()
    sts.forEach((s, i) => {
      if (s === 'sorted') newSorted.add(i)
    })
    for (const i of sortedRef.current) newSorted.add(i)
    sortedRef.current = newSorted

    if (id !== prevIdRef.current && step.type === 'swap') {
      const meta = arr as typeof arr & { swapPair?: [number, number] }
      const pair = meta.swapPair

      if (pair) {
        const [ai, aj] = pair
        const cv = canvasRef.current
        const con = containerRef.current
        if (cv && con && vals) {
          const g = geo(cv.width, cv.height, vals.length)
          const maxV = Math.max(...vals, 1)
          animRef.current = {
            ai,
            aj,
            xA: bx(ai, g),
            xB: bx(aj, g),
            hA: Math.max(4, ((vals[aj] as number) / maxV) * g.maxH),
            hB: Math.max(4, ((vals[ai] as number) / maxV) * g.maxH),
            vA: vals[aj] as number,
            vB: vals[ai] as number,
            t: 0,
          }
        }
      }
    }

    prevIdRef.current = id
  }, [step, arr, vals, sts])

  useEffect(() => {
    const cv = canvasRef.current
    const con = containerRef.current
    if (!cv || !con) return

    const r = con.getBoundingClientRect()
    if (r.width > 0) {
      cv.width = r.width
      cv.height = r.height
    }

    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(draw)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [step, draw])

  useEffect(() => {
    const con = containerRef.current
    if (!con) return
    const ro = new ResizeObserver((e) => {
      const cv = canvasRef.current
      if (!cv || !e[0]) return
      cv.width = e[0].contentRect.width
      cv.height = e[0].contentRect.height
      requestAnimationFrame(draw)
    })
    ro.observe(con)
    return () => ro.disconnect()
  }, [draw])

  if (status === 'idle' || !arr) {
    return (
      <div
        ref={containerRef}
        className="flex h-full w-full flex-col items-center justify-center gap-5"
      >
        <div className="flex h-16 items-end gap-1.5 opacity-25">
          {[52, 80, 35, 90, 60, 24, 70, 45, 82, 38].map((h, i) => (
            <div
              key={i}
              className="w-5 rounded-t-sm"
              style={{ height: h * 0.7, background: `hsl(${215 + i * 12}, 65%, ${38 + i * 2}%)` }}
            />
          ))}
        </div>
        <p className="text-muted text-center font-mono text-[12px] leading-relaxed">
          Select an algorithm above and press{' '}
          <span className="text-accent border-accent/30 rounded border px-1.5 py-0.5 font-bold">
            RUN
          </span>
        </p>
        <div className="mt-1 flex gap-5">
          {[
            { color: '#f5a623', label: 'comparing' },
            { color: '#c026d3', label: 'swapping' },
            { color: '#16a34a', label: 'sorted' },
            { color: '#3b82f6', label: 'pointer' },
          ].map(({ color, label }) => (
            <span
              key={label}
              className="flex items-center gap-1.5 font-mono text-[10px]"
              style={{ color: `${color}99` }}
            >
              <span className="h-2 w-2 rounded-full" style={{ background: color }} />
              {label}
            </span>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div ref={containerRef} className="relative h-full w-full">
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  )
}

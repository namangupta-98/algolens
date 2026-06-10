'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'

const DEMO_FRAMES = (() => {
  const arr = [64, 34, 25, 12, 22, 11, 90, 45]
  const frames: { vals: number[]; cmp: [number, number] | null; sorted: number[] }[] = []
  const a = [...arr]
  const sorted: number[] = []

  frames.push({ vals: [...a], cmp: null, sorted: [] })

  for (let i = 0; i < a.length - 1; i++) {
    for (let j = 0; j < a.length - i - 1; j++) {
      frames.push({ vals: [...a], cmp: [j, j + 1], sorted: [...sorted] })
      if (a[j]! > a[j + 1]!) {
        ;[a[j], a[j + 1]] = [a[j + 1]!, a[j]!]
        frames.push({ vals: [...a], cmp: [j, j + 1], sorted: [...sorted] })
      }
    }
    sorted.unshift(a.length - 1 - i)
    frames.push({ vals: [...a], cmp: null, sorted: [...sorted] })
  }
  sorted.unshift(0)
  frames.push({ vals: [...a], cmp: null, sorted: [...sorted] })
  return frames
})()

function DemoVisualizer() {
  const [frameIdx, setFrameIdx] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setFrameIdx((i) => {
        if (i >= DEMO_FRAMES.length - 1) return 0
        return i + 1
      })
    }, 340)
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  const frame = DEMO_FRAMES[frameIdx]!
  const maxVal = Math.max(...frame.vals)

  return (
    <div className="flex h-full items-end justify-center gap-[6px] px-4 pb-8">
      {frame.vals.map((v, i) => {
        const isCmp = frame.cmp?.[0] === i || frame.cmp?.[1] === i
        const isSorted = frame.sorted.includes(i)
        const heightPct = (v / maxVal) * 100

        let bg = 'bg-[#1a2d52]'
        let topColor = '#253d6e'
        let shadow = ''

        if (isSorted) {
          bg = 'bg-[#063322]'
          topColor = '#16a34a'
          shadow = '0 0 16px rgba(22,163,74,0.6)'
        } else if (isCmp) {
          bg = 'bg-[#7a3a00]'
          topColor = '#f5a623'
          shadow = '0 0 24px rgba(245,166,35,0.8)'
        }

        return (
          <div
            key={i}
            className="flex max-w-[52px] flex-1 flex-col items-center gap-1"
            style={{ height: '100%' }}
          >
            <div className="flex w-full flex-1 items-end">
              <div
                className={`relative w-full rounded-t-[3px] transition-all duration-200 ${bg}`}
                style={{
                  height: `${heightPct}%`,
                  boxShadow: shadow,
                }}
              >
                <div
                  className="absolute left-0 right-0 top-0 h-[3px] rounded-t-[3px]"
                  style={{ background: topColor }}
                />
              </div>
            </div>
            <span
              className="font-mono text-[10px]"
              style={{
                color: isSorted ? '#4ade80' : isCmp ? '#fbbf24' : '#3d5080',
              }}
            >
              {v}
            </span>
          </div>
        )
      })}
    </div>
  )
}

function Nav() {
  return (
    <nav
      className="fixed left-0 right-0 top-0 z-50 flex items-center justify-between px-8 py-4"
      style={{ background: 'linear-gradient(180deg, #06080f 60%, transparent)' }}
    >
      <span className="font-mono text-xl font-bold tracking-widest">
        Algo<span style={{ color: '#4f8eff' }}>Lens</span>
      </span>
      <div className="flex items-center gap-6">
        <a
          href="#features"
          className="font-mono text-[12px] text-[#7880a0] transition-colors hover:text-[#dde2f5]"
        >
          Features
        </a>
        <a
          href="#how"
          className="font-mono text-[12px] text-[#7880a0] transition-colors hover:text-[#dde2f5]"
        >
          How it works
        </a>
        <Link
          href="/app"
          className="rounded border px-4 py-2 font-mono text-[12px] transition-all"
          style={{
            borderColor: '#4f8eff44',
            color: '#4f8eff',
            background: 'rgba(79,142,255,0.08)',
          }}
        >
          Open App →
        </Link>
      </div>
    </nav>
  )
}

export function LandingHero() {
  return (
    <>
      <Nav />

      <div
        className="pointer-events-none fixed inset-0"
        style={{
          backgroundImage:
            'linear-gradient(rgba(79,142,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(79,142,255,0.025) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute -left-64 -top-64 h-[700px] w-[700px] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(79,142,255,0.07) 0%, transparent 65%)',
          }}
        />
        <div
          className="absolute -bottom-48 -right-48 h-[600px] w-[600px] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(192,132,252,0.05) 0%, transparent 65%)',
          }}
        />
      </div>

      <section className="relative flex min-h-screen flex-col items-center justify-center px-6 pb-0 pt-20">
        <div className="mb-8 flex items-center gap-3">
          <div
            className="h-px w-12"
            style={{ background: 'linear-gradient(90deg, transparent, #4f8eff)' }}
          />
          <span
            className="font-mono text-[11px] uppercase tracking-[0.2em]"
            style={{ color: '#4f8eff' }}
          >
            Free · No signup · Works instantly
          </span>
          <div
            className="h-px w-12"
            style={{ background: 'linear-gradient(90deg, #4f8eff, transparent)' }}
          />
        </div>

        <h1
          className="mb-6 text-center leading-[0.95] tracking-tight"
          style={{
            fontFamily: '"Bebas Neue", sans-serif',
            fontSize: 'clamp(72px, 12vw, 160px)',
            letterSpacing: '-2px',
          }}
        >
          <span style={{ color: '#dde2f5' }}>See Algorithms</span>
          <br />
          <span
            style={{
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              backgroundImage: 'linear-gradient(135deg, #4f8eff, #a78bfa)',
            }}
          >
            Think
          </span>
        </h1>

        <p
          className="mb-10 max-w-xl text-center font-mono leading-relaxed"
          style={{ fontSize: '14px', color: '#7880a0' }}
        >
          Paste any algorithm. Watch every comparison, swap, and pointer move in real-time.{' '}
          <span style={{ color: '#a0a8c0' }}>No install. No account. Just understanding.</span>
        </p>

        <div className="mb-16 flex flex-col items-center gap-4 sm:flex-row">
          <Link
            href="/app"
            className="group flex items-center gap-2 rounded px-7 py-3.5 font-mono text-[13px] font-bold transition-all duration-200"
            style={{
              background: 'linear-gradient(135deg, #4f8eff, #6b9fff)',
              color: '#fff',
              boxShadow: '0 0 32px rgba(79,142,255,0.35)',
            }}
          >
            Start Visualizing
            <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
          </Link>
          <a
            href="#how"
            className="font-mono text-[12px] transition-colors"
            style={{ color: '#4a5470' }}
          >
            How does it work? ↓
          </a>
        </div>

        <div
          className="relative mx-auto w-full max-w-2xl"
          style={{ filter: 'drop-shadow(0 32px 80px rgba(79,142,255,0.15))' }}
        >
          <div
            className="overflow-hidden rounded-xl border"
            style={{ borderColor: '#1c2236', background: '#0d1120' }}
          >
            <div
              className="flex items-center gap-2 border-b px-4 py-3"
              style={{ borderColor: '#1c2236', background: '#0a0d1a' }}
            >
              <div className="h-3 w-3 rounded-full bg-[#ff5f57]" />
              <div className="h-3 w-3 rounded-full bg-[#ffbd2e]" />
              <div className="h-3 w-3 rounded-full bg-[#27c840]" />
              <div className="flex-1" />
              <span className="font-mono text-[10px]" style={{ color: '#4a5470' }}>
                bubble_sort.js - live demo
              </span>
              <div className="flex-1" />
              <div className="flex items-center gap-1.5">
                <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#22d38a]" />
                <span className="font-mono text-[9px]" style={{ color: '#22d38a' }}>
                  RUNNING
                </span>
              </div>
            </div>

            <div style={{ height: 200 }}>
              <DemoVisualizer />
            </div>

            <div
              className="border-t px-5 py-4"
              style={{ borderColor: '#1c2236', background: '#080b14' }}
            >
              <pre
                className="overflow-hidden font-mono text-[11px] leading-relaxed"
                style={{ color: '#7880a0' }}
              >
                {`function bubbleSort(arr) {
  for (let i = 0; i < arr.length - 1; i++) {
    `}
                <span style={{ color: '#a78bfa' }}>for</span>
                {` (let j = 0; j < arr.length - i - 1; j++) {
      `}
                <span
                  style={{
                    color: '#f5a623',
                    background: 'rgba(245,166,35,0.08)',
                    padding: '1px 4px',
                    borderRadius: 3,
                  }}
                >
                  if (arr[j] &gt; arr[j + 1])
                </span>
                {` swap(arr, j, j+1);
    }
  }
}`}
              </pre>
            </div>
          </div>

          <div className="absolute -right-4 top-8 hidden lg:block">
            <div
              className="rounded border px-3 py-1.5 font-mono text-[10px]"
              style={{
                background: 'rgba(245,166,35,0.08)',
                borderColor: 'rgba(245,166,35,0.3)',
                color: '#f5a623',
              }}
            >
              ↑ comparing
            </div>
          </div>
          <div className="absolute -left-4 bottom-16 hidden lg:block">
            <div
              className="rounded border px-3 py-1.5 font-mono text-[10px]"
              style={{
                background: 'rgba(22,163,74,0.08)',
                borderColor: 'rgba(22,163,74,0.3)',
                color: '#22d38a',
              }}
            >
              ✓ sorted
            </div>
          </div>
        </div>

        <div className="mb-4 mt-12 flex flex-col items-center gap-2 opacity-40">
          <div className="h-12 w-px bg-gradient-to-b from-transparent to-[#4a5470]" />
          <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#4a5470]">
            scroll
          </span>
        </div>
      </section>
    </>
  )
}

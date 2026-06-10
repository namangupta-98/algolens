'use client'

const FEATURES = [
  {
    icon: '»',
    title: 'Instant execution',
    desc: 'Paste code, hit run. Every step captured in milliseconds, sandboxed safely in your browser. No server round-trip.',
    accent: '#4f8eff',
  },
  {
    icon: '⇄',
    title: 'Animated swap arcs',
    desc: 'Watch elements physically fly across the canvas when swapped. Purple arcs show the motion path. Seeing it once rewires how you think about sorting.',
    accent: '#c026d3',
  },
  {
    icon: '◉',
    title: 'Pointer cursors',
    desc: 'Left, right, mid, i, j: every loop variable becomes a colored cursor with an arrow. Binary search finally makes sense.',
    accent: '#22c55e',
  },
  {
    icon: '▦',
    title: 'Sorted segments',
    desc: 'Elements light up green the moment they reach their final position. Watch the sorted region grow pass by pass.',
    accent: '#22c55e',
  },
  {
    icon: 'Ω',
    title: 'Complexity overlay',
    desc: 'Live comparison counter, sparkline growth chart, time/space breakdown. See exactly why O(n²) hurts at n=100.',
    accent: '#f59e0b',
  },
  {
    icon: '↔',
    title: 'Timeline scrubber',
    desc: 'Rewind and replay any moment. Click anywhere on the timeline to jump instantly. Like a DVR for your algorithm.',
    accent: '#a78bfa',
  },
]

const HOW_STEPS = [
  {
    num: '01',
    title: 'Paste or pick',
    desc: 'Type your algorithm or choose one of the built-in presets. Standard JavaScript, no special syntax.',
  },
  {
    num: '02',
    title: 'Hit Run',
    desc: 'The engine instruments your code and captures every state change: comparisons, swaps, assignments, loop iterations.',
  },
  {
    num: '03',
    title: 'Watch & understand',
    desc: 'Step forward manually or let it play. The canvas, variable panel, and complexity overlay all update in sync.',
  },
]

export function LandingFeatures() {
  return (
    <>
      <section
        id="features"
        className="relative px-6 py-28"
        style={{ background: 'linear-gradient(180deg, #06080f 0%, #080b14 100%)' }}
      >
        <div className="mx-auto max-w-5xl">
          <div className="mb-16 text-center">
            <p
              className="mb-4 font-mono text-[11px] uppercase tracking-[0.2em]"
              style={{ color: '#4f8eff' }}
            >
              What you get
            </p>
            <h2
              style={{
                fontFamily: '"Bebas Neue", sans-serif',
                fontSize: 'clamp(40px, 6vw, 72px)',
                letterSpacing: '-1px',
                lineHeight: 1,
              }}
            >
              Everything you need
              <br />
              <span style={{ color: '#4a5470' }}>to actually understand DSA</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="group rounded-xl border p-6 transition-all duration-300 hover:border-opacity-60"
                style={{
                  background: '#0d1120',
                  borderColor: '#1c2236',
                }}
              >
                <div className="mb-4 font-mono text-2xl font-bold" style={{ color: f.accent }}>
                  {f.icon}
                </div>
                <h3 className="mb-2 text-[15px] font-bold" style={{ color: '#dde2f5' }}>
                  {f.title}
                </h3>
                <p className="font-mono text-[12px] leading-relaxed" style={{ color: '#7880a0' }}>
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="border-t px-6 py-28" style={{ borderColor: '#1c2236' }}>
        <div className="mx-auto max-w-4xl">
          <div className="mb-16 text-center">
            <p
              className="mb-4 font-mono text-[11px] uppercase tracking-[0.2em]"
              style={{ color: '#a78bfa' }}
            >
              How it works
            </p>
            <h2
              style={{
                fontFamily: '"Bebas Neue", sans-serif',
                fontSize: 'clamp(40px, 6vw, 72px)',
                letterSpacing: '-1px',
                lineHeight: 1,
              }}
            >
              Three steps.
              <br />
              <span style={{ color: '#4a5470' }}>Zero friction.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {HOW_STEPS.map((s, i) => (
              <div key={s.num} className="relative">
                {i < HOW_STEPS.length - 1 && (
                  <div
                    className="absolute left-full top-8 z-10 hidden h-px w-6 md:block"
                    style={{ background: 'linear-gradient(90deg, #1c2236, transparent)' }}
                  />
                )}
                <div
                  className="h-full rounded-xl border p-6"
                  style={{ background: '#0d1120', borderColor: '#1c2236' }}
                >
                  <div
                    className="mb-4 font-mono text-[40px] font-bold leading-none"
                    style={{ color: '#1c2236' }}
                  >
                    {s.num}
                  </div>
                  <h3 className="mb-2 text-[15px] font-bold" style={{ color: '#dde2f5' }}>
                    {s.title}
                  </h3>
                  <p className="font-mono text-[12px] leading-relaxed" style={{ color: '#7880a0' }}>
                    {s.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-20 text-center">
            <div className="inline-flex flex-col items-center gap-5">
              <p className="font-mono text-[12px]" style={{ color: '#7880a0' }}>
                Free forever · No account needed · Runs entirely in your browser
              </p>
              <a
                href="/app"
                className="inline-flex items-center gap-2 rounded px-8 py-4 font-mono text-[14px] font-bold transition-all duration-200"
                style={{
                  background: 'linear-gradient(135deg, #4f8eff, #6b9fff)',
                  color: '#fff',
                  boxShadow: '0 0 40px rgba(79,142,255,0.3)',
                }}
              >
                Open AlgoLens free
                <span>→</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

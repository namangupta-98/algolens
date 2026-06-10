export function LandingFooter() {
  return (
    <footer className="border-t px-6 py-12" style={{ borderColor: '#1c2236' }}>
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 sm:flex-row">
        <span className="font-mono text-xl font-bold tracking-widest">
          Algo<span style={{ color: '#4f8eff' }}>Lens</span>
        </span>
        <div className="flex items-center gap-6">
          <a
            href="/app"
            className="font-mono text-[12px] transition-colors"
            style={{ color: '#4a5470' }}
          >
            App
          </a>
          <a
            href="https://github.com/algolens"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[12px] transition-colors"
            style={{ color: '#4a5470' }}
          >
            GitHub
          </a>
          <a
            href="mailto:hello@algolens.io"
            className="font-mono text-[12px] transition-colors"
            style={{ color: '#4a5470' }}
          >
            Contact
          </a>
        </div>
        <p className="font-mono text-[11px]" style={{ color: '#2a3050' }}>
          © 2025 AlgoLens · Built with Next.js
        </p>
      </div>
    </footer>
  )
}

'use client'

import { useAlgoStore } from '@/store/execution'
import { X, AlertTriangle } from 'lucide-react'

export function ErrorBanner() {
  const errorMessage = useAlgoStore((s) => s.errorMessage)
  const reset = useAlgoStore((s) => s.reset)

  if (!errorMessage) return null

  return (
    <div className="flex items-start gap-3 border-b border-red/30 bg-red/8 px-5 py-3 text-red flex-shrink-0">
      <AlertTriangle size={14} className="mt-0.5 flex-shrink-0" />
      <p className="font-mono text-[11px] leading-relaxed flex-1">
        {errorMessage}
      </p>
      <button
        onClick={reset}
        className="text-red/50 hover:text-red flex-shrink-0 transition-colors"
      >
        <X size={13} />
      </button>
    </div>
  )
}

'use client'

import posthog from 'posthog-js'
import { useEffect } from 'react'

let initialised = false

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (initialised || typeof window === 'undefined') return

    const key = process.env.NEXT_PUBLIC_POSTHOG_KEY
    if (!key) return

    posthog.init(key, {
      api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://app.posthog.com',
      capture_pageview: true,
      capture_pageleave: true,
      autocapture: false,
      loaded: (ph) => {
        if (process.env.NODE_ENV === 'development') {
          ph.opt_out_capturing()
        }
      },
    })
    initialised = true
  }, [])

  return <>{children}</>
}

export function trackRun(algoId: string, stepCount: number, durationMs: number) {
  if (!initialised) return
  posthog.capture('execution_run', {
    algo_id: algoId,
    step_count: stepCount,
    duration_ms: durationMs,
  })
}

export function trackStepsPlayed(algoId: string, pct: number) {
  if (!initialised) return
  posthog.capture('steps_played', { algo_id: algoId, percent_played: pct })
}

export function trackError(errorType: string, message: string) {
  if (!initialised) return
  posthog.capture('execution_error', { error_type: errorType, message: message.slice(0, 200) })
}

export function trackComplexityView(algoId: string) {
  if (!initialised) return
  posthog.capture('complexity_viewed', { algo_id: algoId })
}

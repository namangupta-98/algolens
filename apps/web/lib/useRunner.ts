'use client'

import { useCallback, useRef } from 'react'
import { useAlgoStore } from '@/store/execution'
import { trackError, trackRun } from '@/lib/posthog'

export function useRunner() {
  const setSteps = useAlgoStore((s) => s.setSteps)
  const setStatus = useAlgoStore((s) => s.setStatus)
  const setError = useAlgoStore((s) => s.setError)
  const code = useAlgoStore((s) => s.code)
  const language = useAlgoStore((s) => s.language)
  const selectedAlgo = useAlgoStore((s) => s.selectedAlgo)
  const play = useAlgoStore((s) => s.play)

  const startTimeRef = useRef<number>(0)

  const run = useCallback(async () => {
    if (!code.trim()) return

    setStatus('running')
    startTimeRef.current = Date.now()

    const config = {
      maxSteps: 50_000,
      timeoutMs: 10_000,
      language,
      trackCallStack: true,
      computeDiffs: true,
    }

    try {
      const { execute } = await import('@algolens/engine')
      const result = execute(code, config)

      if (result.status === 'error' && result.error) {
        const msg = result.error.message
        trackError(result.error.type, msg)
        reportToSentry(msg, selectedAlgo, result.error.type)
        setError(msg)
        if (result.steps.length > 0) setSteps(result.steps)
        return
      }

      if (result.steps.length === 0) {
        const msg = 'No steps captured. Make sure your code has variables or loops to track.'
        trackError('no_steps', msg)
        setError(msg)
        return
      }

      const durationMs = Date.now() - startTimeRef.current
      trackRun(selectedAlgo, result.steps.length, durationMs)
      setSteps(result.steps)
      setTimeout(() => play(), 80)
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      trackError('engine_crash', msg)
      reportToSentry(msg, selectedAlgo, 'engine_crash')
      setError(`Engine error: ${msg}`)
    }
  }, [code, language, selectedAlgo, setSteps, setStatus, setError, play])

  return { run }
}

function reportToSentry(message: string, algoId: string, errorType: string) {
  import('@sentry/nextjs')
    .then(({ captureMessage }) => {
      captureMessage(`AlgoLens: ${message}`, {
        level: 'warning',
        tags: { algo_id: algoId, error_type: errorType },
      })
    })
    .catch(() => {
    })
}

'use client'

import { useEffect, useRef } from 'react'
import { useAlgoStore } from '@/store/execution'

export function usePlayback() {
  const isPlaying = useAlgoStore((s) => s.isPlaying)
  const speedMs = useAlgoStore((s) => s.speedMs)
  const stepForward = useAlgoStore((s) => s.stepForward)
  const currentIndex = useAlgoStore((s) => s.currentIndex)
  const stepsLength = useAlgoStore((s) => s.steps.length)

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
        timerRef.current = null
      }
      return
    }

    if (currentIndex >= stepsLength - 1) {
      useAlgoStore.getState().pause()
      return
    }

    timerRef.current = setTimeout(() => {
      stepForward()
    }, speedMs)

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [isPlaying, speedMs, currentIndex, stepsLength, stepForward])
}

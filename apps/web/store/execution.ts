import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import type { StepEvent, ExecutionStatus, SupportedLanguage } from '@algolens/types'

export interface AlgoStore {
  steps: StepEvent[]
  currentIndex: number
  status: ExecutionStatus

  isPlaying: boolean
  speedMs: number

  code: string
  language: SupportedLanguage
  selectedAlgo: string

  totalComparisons: number
  totalSwaps: number

  errorMessage: string | null

  currentStep: StepEvent | null

  setSteps: (steps: StepEvent[]) => void
  setStatus: (status: ExecutionStatus) => void
  setCode: (code: string) => void
  setLanguage: (lang: SupportedLanguage) => void
  setSelectedAlgo: (name: string) => void
  setError: (msg: string | null) => void

  play: () => void
  pause: () => void
  stepForward: () => void
  stepBack: () => void
  seekTo: (index: number) => void
  jumpToStart: () => void
  jumpToEnd: () => void
  setSpeed: (ms: number) => void

  reset: () => void
}

export const useAlgoStore = create<AlgoStore>()(
  immer((set, get) => ({
    steps: [],
    currentIndex: 0,
    status: 'idle',
    isPlaying: false,
    speedMs: 400,
    code: '',
    language: 'javascript',
    selectedAlgo: 'bubble',
    totalComparisons: 0,
    totalSwaps: 0,
    errorMessage: null,
    currentStep: null,

    setSteps: (steps) =>
      set((s) => {
        s.steps = steps
        s.currentIndex = 0
        s.currentStep = steps[0] ?? null
        s.status = 'paused'
        s.totalComparisons = steps.filter((st) => st.type === 'compare').length
        s.totalSwaps = steps.filter((st) => st.type === 'swap').length
        s.errorMessage = null
      }),

    setStatus: (status) =>
      set((s) => {
        s.status = status
      }),

    setCode: (code) =>
      set((s) => {
        s.code = code
        s.steps = []
        s.currentIndex = 0
        s.currentStep = null
        s.status = 'idle'
        s.errorMessage = null
      }),

    setLanguage: (lang) =>
      set((s) => {
        s.language = lang
      }),

    setSelectedAlgo: (name) =>
      set((s) => {
        s.selectedAlgo = name
      }),

    setError: (msg) =>
      set((s) => {
        s.errorMessage = msg
        s.status = 'error'
      }),

    play: () =>
      set((s) => {
        s.isPlaying = true
        s.status = 'running'
      }),

    pause: () =>
      set((s) => {
        s.isPlaying = false
        s.status = s.steps.length > 0 ? 'paused' : 'idle'
      }),

    stepForward: () =>
      set((s) => {
        if (s.currentIndex < s.steps.length - 1) {
          s.currentIndex++
          s.currentStep = s.steps[s.currentIndex] ?? null
        }
        if (s.currentIndex >= s.steps.length - 1) {
          s.isPlaying = false
          s.status = 'done'
        }
      }),

    stepBack: () =>
      set((s) => {
        if (s.currentIndex > 0) {
          s.currentIndex--
          s.currentStep = s.steps[s.currentIndex] ?? null
          s.status = 'paused'
        }
      }),

    seekTo: (index) =>
      set((s) => {
        const clamped = Math.max(0, Math.min(index, s.steps.length - 1))
        s.currentIndex = clamped
        s.currentStep = s.steps[clamped] ?? null
      }),

    jumpToStart: () =>
      set((s) => {
        s.currentIndex = 0
        s.currentStep = s.steps[0] ?? null
        s.isPlaying = false
        s.status = s.steps.length > 0 ? 'paused' : 'idle'
      }),

    jumpToEnd: () =>
      set((s) => {
        s.currentIndex = s.steps.length - 1
        s.currentStep = s.steps[s.steps.length - 1] ?? null
        s.isPlaying = false
        s.status = 'done'
      }),

    setSpeed: (ms) =>
      set((s) => {
        s.speedMs = ms
      }),

    reset: () =>
      set((s) => {
        s.steps = []
        s.currentIndex = 0
        s.currentStep = null
        s.status = 'idle'
        s.isPlaying = false
        s.totalComparisons = 0
        s.totalSwaps = 0
        s.errorMessage = null
      }),
  }))
)

export const useCurrentStep = () => useAlgoStore((s) => s.currentStep)
export const useStepCount = () => useAlgoStore((s) => s.steps.length)
export const useCurrentIndex = () => useAlgoStore((s) => s.currentIndex)
export const useIsPlaying = () => useAlgoStore((s) => s.isPlaying)
export const useStatus = () => useAlgoStore((s) => s.status)
export const useSpeedMs = () => useAlgoStore((s) => s.speedMs)

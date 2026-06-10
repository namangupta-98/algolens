'use client'

import { useAlgoStore } from '@/store/execution'

export function StatsBar() {
  const currentStep = useAlgoStore((s) => s.currentStep)
  const steps = useAlgoStore((s) => s.steps)
  const currentIndex = useAlgoStore((s) => s.currentIndex)
  const selectedAlgo = useAlgoStore((s) => s.selectedAlgo)

  let comparisons = 0
  let swaps = 0
  for (let i = 0; i <= currentIndex; i++) {
    const s = steps[i]
    if (!s) continue
    if (s.type === 'compare') comparisons++
    if (s.type === 'swap') swaps++
  }

  const sortedCount = currentStep
    ? Object.values(currentStep.arrays)[0]?.elementStates.filter(
        (s) => s === 'sorted' || s === 'found'
      ).length ?? 0
    : 0

  const totalElements = currentStep
    ? Object.values(currentStep.arrays)[0]?.values.length ?? 0
    : 0

  const complexityMap: Record<string, string> = {
    bubble: 'O(n²)',
    selection: 'O(n²)',
    binary: 'O(log n)',
    fibonacci: 'O(n)',
    twosum: 'O(n)',
  }

  return (
    <div className="flex items-stretch border-b border-border bg-surface flex-shrink-0 h-9">
      <div className="flex items-center gap-2 px-5 border-r border-border">
        <span className="font-mono text-[10px] text-muted">comparisons</span>
        <span className="font-mono text-[12px] font-bold text-amber">{comparisons || '—'}</span>
      </div>
      <div className="flex items-center gap-2 px-5 border-r border-border">
        <span className="font-mono text-[10px] text-muted">swaps</span>
        <span className="font-mono text-[12px] font-bold text-purple">{swaps || '—'}</span>
      </div>
      <div className="flex items-center gap-2 px-5 border-r border-border">
        <span className="font-mono text-[10px] text-muted">sorted</span>
        <span className="font-mono text-[12px] font-bold text-green">
          {totalElements > 0 ? `${sortedCount} / ${totalElements}` : '—'}
        </span>
      </div>
      <div className="flex items-center gap-2 px-5 border-r border-border">
        <span className="font-mono text-[10px] text-muted">complexity</span>
        <span className="font-mono text-[12px] font-bold text-accent">
          {complexityMap[selectedAlgo] ?? '—'}
        </span>
      </div>

      <div className="ml-auto flex items-center px-5">
        <span className="font-mono text-[11px] text-muted2">
          step{' '}
          <span className="text-accent font-bold">
            {steps.length > 0 ? currentIndex + 1 : '—'}
          </span>
          {' '}/ <span className="text-text">{steps.length || '—'}</span>
        </span>
      </div>
    </div>
  )
}

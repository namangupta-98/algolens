'use client'

import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels'
import { CodeEditor } from '@/components/editor/CodeEditor'
import { VariablePanel } from '@/components/panels/VariablePanel'
import { ArrayVisualizer } from '@/components/visualizers/ArrayVisualizer'
import { PlaybackControls } from '@/components/timeline/PlaybackControls'
import { StatsBar } from '@/components/panels/StatsBar'
import { EventLog } from '@/components/panels/EventLog'
import { RightPanel } from '../panels/RightPanel'

export function MainLayout() {
  return (
    <div className="flex flex-1 overflow-hidden">
      <PanelGroup direction="horizontal" className="flex-1">
        <Panel
          defaultSize={25}
          minSize={15}
          maxSize={60}
          className="flex flex-col overflow-hidden"
        >
          <div className="flex flex-col h-full border-r border-border overflow-hidden">
            <div className="flex items-center h-9 px-4 border-b border-border bg-surface flex-shrink-0">
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted">Editor</span>
              <span className="ml-auto w-1.5 h-1.5 rounded-full bg-accent shadow-[0_0_6px_rgba(79,142,255,1)]" />
            </div>
            <div className="flex-1 overflow-hidden">
              <CodeEditor />
            </div>
            <div className="flex-shrink-0 h-44 border-t border-border">
              <div className="flex items-center h-9 px-4 border-b border-border bg-surface">
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted">Variables</span>
              </div>
              <div className="h-[calc(100%-36px)]">
                <VariablePanel />
              </div>
            </div>
          </div>
        </Panel>

        <PanelResizeHandle className="w-1.5 flex-shrink-0 bg-border hover:bg-accent/30 transition-colors data-[resize-handle-active]:bg-accent/50" />

        <Panel defaultSize={75} minSize={40} className="flex flex-col overflow-hidden">
          <div className="flex flex-col flex-1 overflow-hidden">
            <StatsBar />
            <div className="flex flex-1 overflow-hidden">
              <div className="flex-1 relative p-6 overflow-hidden">
                <ArrayVisualizer />
              </div>
              <RightPanel />
            </div>
            <PlaybackControls />
          </div>
        </Panel>
      </PanelGroup>
    </div>
  )
}

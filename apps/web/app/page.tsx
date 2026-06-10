'use client'

import { PanelGroup, Panel, PanelResizeHandle } from 'react-resizable-panels'
import { TopBar } from '@/components/layout/TopBar'
import { CodeEditor } from '@/components/editor/CodeEditor'
import { VariablePanel } from '@/components/panels/VariablePanel'
import { ArrayVisualizer } from '@/components/visualizers/ArrayVisualizer'
import { PlaybackControls } from '@/components/timeline/PlaybackControls'
import { StatsBar } from '@/components/panels/StatsBar'
import { RightPanel } from '@/components/panels/RightPanel'
import { ErrorBanner } from '@/components/panels/ErrorBanner'

function ResizeHandleH() {
  return (
    <PanelResizeHandle className="hover:bg-accent/20 group relative w-[5px] flex-shrink-0 cursor-col-resize bg-transparent transition-colors duration-150">
      <div className="bg-border group-hover:bg-accent/40 group-data-[resize-handle-active]:bg-accent absolute inset-y-0 left-[2px] w-px transition-colors duration-150" />
    </PanelResizeHandle>
  )
}

function ResizeHandleV() {
  return (
    <PanelResizeHandle className="hover:bg-accent/20 group relative h-[5px] flex-shrink-0 cursor-row-resize bg-transparent transition-colors duration-150">
      <div className="bg-border group-hover:bg-accent/40 group-data-[resize-handle-active]:bg-accent absolute inset-x-0 top-[2px] h-px transition-colors duration-150" />
    </PanelResizeHandle>
  )
}

export default function AppPage() {
  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <TopBar />
      <ErrorBanner />

      <PanelGroup direction="horizontal" autoSaveId="algolens-h" className="flex-1 overflow-hidden">
        <Panel
          id="left"
          defaultSize={30}
          minSize={18}
          maxSize={55}
          className="border-border flex flex-col overflow-hidden border-r"
        >
          <PanelGroup
            direction="vertical"
            autoSaveId="algolens-left-v"
            className="flex-1 overflow-hidden"
          >
            <Panel id="editor" defaultSize={72} minSize={25}>
              <div className="flex h-full flex-col">
                <div className="border-border bg-surface flex h-9 flex-shrink-0 items-center border-b px-4">
                  <span className="text-muted font-mono text-[10px] uppercase tracking-widest">
                    Editor
                  </span>
                  <span className="bg-accent ml-auto h-1.5 w-1.5 rounded-full shadow-[0_0_6px_rgba(79,142,255,1)]" />
                </div>
                <div className="flex-1 overflow-hidden">
                  <CodeEditor />
                </div>
              </div>
            </Panel>

            <ResizeHandleV />

            <Panel id="variables" defaultSize={28} minSize={12}>
              <div className="border-border flex h-full flex-col border-t">
                <div className="border-border bg-surface flex h-9 flex-shrink-0 items-center border-b px-4">
                  <span className="text-muted font-mono text-[10px] uppercase tracking-widest">
                    Variables
                  </span>
                </div>
                <div className="flex-1 overflow-hidden">
                  <VariablePanel />
                </div>
              </div>
            </Panel>
          </PanelGroup>
        </Panel>

        <ResizeHandleH />

        <Panel id="right" defaultSize={70} minSize={40} className="flex flex-col overflow-hidden">
          <StatsBar />

          <PanelGroup
            direction="horizontal"
            autoSaveId="algolens-right-h"
            className="flex-1 overflow-hidden"
          >
            <Panel id="canvas" defaultSize={78} minSize={40}>
              <div className="relative h-full overflow-hidden p-6">
                <ArrayVisualizer />
              </div>
            </Panel>

            <ResizeHandleH />

            <Panel id="sidebar" defaultSize={22} minSize={14} maxSize={42}>
              <div className="h-full overflow-hidden">
                <RightPanel />
              </div>
            </Panel>
          </PanelGroup>

          <PlaybackControls />
        </Panel>
      </PanelGroup>
    </div>
  )
}

'use client'

import { useEffect, useRef } from 'react'
import Editor, { type Monaco } from '@monaco-editor/react'
import { useAlgoStore } from '@/store/execution'
import { useRunner } from '@/lib/useRunner'
import { PRESETS } from '@/lib/presets'

export function CodeEditor() {
  const code = useAlgoStore((s) => s.code)
  const setCode = useAlgoStore((s) => s.setCode)
  const currentStep = useAlgoStore((s) => s.currentStep)
  const { run } = useRunner()

  const monacoRef = useRef<Monaco | null>(null)
  const editorRef = useRef<Parameters<NonNullable<Parameters<typeof Editor>[0]['onMount']>>[0] | null>(null)
  const decorationsRef = useRef<string[]>([])

  useEffect(() => {
    const first = PRESETS[0]
    if (first && !code) {
      setCode(first.code)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const editor = editorRef.current
    const monaco = monacoRef.current
    if (!editor || !monaco || !currentStep) return

    decorationsRef.current = editor.deltaDecorations(decorationsRef.current, [
      {
        range: new monaco.Range(currentStep.line, 1, currentStep.line, 1),
        options: {
          isWholeLine: true,
          className: 'current-line-highlight',
          glyphMarginClassName: 'executing-glyph',
        },
      },
    ])

    editor.revealLineInCenterIfOutsideViewport(currentStep.line)
  }, [currentStep])

  function handleMount(
    editor: Parameters<NonNullable<Parameters<typeof Editor>[0]['onMount']>>[0],
    monaco: Monaco
  ) {
    editorRef.current = editor
    monacoRef.current = monaco

    monaco.editor.defineTheme('algolens', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'keyword', foreground: 'a78bfa' },
        { token: 'string', foreground: '34d399' },
        { token: 'number', foreground: 'f59e0b' },
        { token: 'comment', foreground: '4a5470', fontStyle: 'italic' },
        { token: 'identifier', foreground: 'a8b8e8' },
        { token: 'delimiter', foreground: '7880a0' },
      ],
      colors: {
        'editor.background': '#080b14',
        'editor.foreground': '#a8b8e8',
        'editor.lineHighlightBackground': '#1c2236',
        'editor.selectionBackground': '#4f8eff33',
        'editorLineNumber.foreground': '#2a3048',
        'editorLineNumber.activeForeground': '#4f8eff',
        'editorCursor.foreground': '#4f8eff',
        'editorGutter.background': '#0d1120',
        'scrollbarSlider.background': '#1c223688',
      },
    })
    monaco.editor.setTheme('algolens')

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      void run()
    })
  }

  return (
    <Editor
      height="100%"
      defaultLanguage="javascript"
      value={code}
      onChange={(val) => setCode(val ?? '')}
      onMount={handleMount}
      options={{
        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
        fontLigatures: true,
        fontSize: 13,
        lineHeight: 22,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        lineNumbers: 'on',
        glyphMargin: true,
        folding: false,
        renderLineHighlight: 'none',
        overviewRulerLanes: 0,
        hideCursorInOverviewRuler: true,
        scrollbar: {
          verticalScrollbarSize: 4,
          horizontalScrollbarSize: 4,
        },
        padding: { top: 16, bottom: 16 },
        wordWrap: 'on',
      }}
    />
  )
}

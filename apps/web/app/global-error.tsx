'use client'

import * as Sentry from '@sentry/nextjs'
import { useEffect } from 'react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    try {
      Sentry.captureException(error)
    } catch {}
  }, [error])

  return (
    <html>
      <body
        style={{
          background: '#06080f',
          color: '#dde2f5',
          fontFamily: 'monospace',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        <div style={{ fontSize: '48px' }}>!</div>
        <h2 style={{ fontSize: '18px' }}>Something went wrong</h2>
        <p style={{ color: '#7880a0', fontSize: '13px' }}>{error.message}</p>
        <button
          onClick={reset}
          style={{
            marginTop: '8px',
            padding: '8px 20px',
            background: '#4f8eff',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontFamily: 'monospace',
            fontSize: '13px',
          }}
        >
          Try again
        </button>
      </body>
    </html>
  )
}

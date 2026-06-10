import type { WorkerInMessage, WorkerOutMessage, ExecutionResult } from '@algolens/types'

const BLOCKED = [
  'fetch',
  'XMLHttpRequest',
  'WebSocket',
  'EventSource',
  'indexedDB',
  'caches',
  'localStorage',
  'sessionStorage',
  'BroadcastChannel',
  'SharedWorker',
  'ServiceWorker',
]
for (const g of BLOCKED) {
  try {
    (self as unknown as Record<string, unknown>)[g] = undefined
  } catch {}
}

self.onmessage = async (e: MessageEvent<WorkerInMessage>) => {
  const msg = e.data
  if (msg.type !== 'RUN') return

  const timeoutId = setTimeout(() => {
    const err: WorkerOutMessage = {
      type: 'ERROR',
      error: {
        message: `Execution timed out after ${msg.config.timeoutMs}ms, check for infinite loops`,
        type: 'timeout',
      },
    }
    self.postMessage(err)
    self.close()
  }, msg.config.timeoutMs)

  try {
    const { execute } = await import('@algolens/engine')
    const result: ExecutionResult = execute(msg.code, msg.config)

    clearTimeout(timeoutId)

    const out: WorkerOutMessage = { type: 'RESULT', result }
    self.postMessage(out)
  } catch (err) {
    clearTimeout(timeoutId)
    const out: WorkerOutMessage = {
      type: 'ERROR',
      error: {
        message: err instanceof Error ? err.message : String(err),
        type: 'runtime',
      },
    }
    self.postMessage(out)
  }
}

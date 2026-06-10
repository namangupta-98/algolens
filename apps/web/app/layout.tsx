import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'AlgoLens - DSA Code Visualizer',
  description: 'Paste any algorithm and watch it execute step-by-step with real-time visualizations.',
  openGraph: {
    title: 'AlgoLens',
    description: 'Transform algorithm execution from abstract text into interactive visual cognition.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="h-full overflow-hidden bg-bg text-text antialiased">
        {children}
      </body>
    </html>
  )
}

'use client'

import './globals.css'
import { RouteError } from '@/components/app-shell/route-error'

// The root layout itself failed: this replaces it, so it brings its own <html> and <body>.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="tr">
      <body className="bg-canvas font-sans text-ink antialiased">
        <main className="min-h-dvh px-5 py-12 lg:px-8">
          <RouteError reset={reset} />
        </main>
      </body>
    </html>
  )
}

'use client'

import { useRouter } from 'next/navigation'
import { useANDI } from '@/context/ANDIContext'

export default function SessionsPage() {
  const { sessions, signals, themes } = useANDI()
  const router = useRouter()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gray-900 flex items-center justify-center">
              <span className="text-white text-sm font-bold">A</span>
            </div>
            <div>
              <h1 className="text-sm font-semibold text-gray-900">ANDI</h1>
              <p className="text-xs text-gray-500">Altus Nova Discover Insights</p>
            </div>
          </div>
          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full font-medium">
            Host
          </span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Sessions</h2>
        </div>

        <div className="flex flex-col gap-3">
          {sessions.map((session) => {
            const sessionSignals = signals.filter((s) => s.sessionId === session.id)
            const sessionThemes = themes.filter(
              (t) => t.sessionId === session.id && !t.isUncategorized && t.status === 'active',
            )

            return (
              <button
                key={session.id}
                onClick={() => router.push(`/sessions/${session.id}`)}
                className="w-full text-left bg-white border border-gray-200 rounded-xl p-5 hover:border-gray-300 hover:shadow-sm transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900 text-sm">{session.title}</h3>
                      <span
                        className={`shrink-0 text-xs px-2 py-0.5 rounded-full font-medium ${
                          session.status === 'active'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {session.status === 'active' ? 'Active' : 'Closed'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">
                      {session.prompt}
                    </p>
                  </div>
                  <span className="text-gray-400 text-sm shrink-0">→</span>
                </div>

                <div className="mt-3 flex gap-4 text-xs text-gray-500">
                  <span>{sessionSignals.length} signals</span>
                  <span>{sessionThemes.length} themes</span>
                </div>
              </button>
            )
          })}
        </div>
      </main>
    </div>
  )
}

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useANDI } from '@/context/ANDIContext'
import { TabBar } from '@/components/ui/TabBar'
import { WordCloud } from '@/components/cloud/WordCloud'
import { ComposeBar } from '@/components/compose/ComposeBar'
import { ThemeSuggestionCard } from '@/components/theme/ThemeSuggestionCard'
import { ThemeCard } from '@/components/theme/ThemeCard'

interface PageProps {
  params: { id: string }
}

export default function SessionPage({ params }: PageProps) {
  const { id: sessionId } = params
  const { sessions, themes, getThemeSuggestions } = useANDI()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState('cloud')
  const [promptCollapsed, setPromptCollapsed] = useState(false)

  const session = sessions.find((s) => s.id === sessionId)
  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500 text-sm">
        Session not found.
      </div>
    )
  }

  const suggestions = getThemeSuggestions(sessionId)
  const activeThemes = themes.filter(
    (t) => t.sessionId === sessionId && t.status === 'active' && !t.isUncategorized,
  )
  const uncategorized = themes.find(
    (t) => t.sessionId === sessionId && t.isUncategorized,
  )

  const tabs = [
    { id: 'cloud', label: 'Word cloud' },
    {
      id: 'themes',
      label: 'Themes',
      badge: suggestions.length > 0 ? suggestions.length : undefined,
    },
  ]

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 shrink-0">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <button
            onClick={() => router.push('/sessions')}
            className="text-gray-400 hover:text-gray-600 text-sm transition-colors"
          >
            ←
          </button>
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded bg-gray-900 flex items-center justify-center shrink-0">
              <span className="text-white text-xs font-bold">A</span>
            </div>
            <span className="font-semibold text-sm text-gray-900 truncate">{session.title}</span>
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
        </div>
      </header>

      <TabBar tabs={tabs} active={activeTab} onChange={setActiveTab} />

      {/* Tab content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {activeTab === 'cloud' && (
          <>
            <div className="flex-1 overflow-y-auto">
              {/* Prompt */}
              <div className="border-b border-gray-200 bg-white">
                <div className="max-w-3xl mx-auto px-4">
                  {!promptCollapsed ? (
                    <div className="py-4">
                      <p className="text-sm font-medium text-gray-900 mb-1">Session prompt</p>
                      <p className="text-sm text-gray-600 leading-relaxed">{session.prompt}</p>
                      <button
                        onClick={() => setPromptCollapsed(true)}
                        className="mt-2 text-xs text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        Hide prompt ↑
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setPromptCollapsed(false)}
                      className="py-2 text-xs text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      Show prompt ↓
                    </button>
                  )}
                </div>
              </div>

              <WordCloud sessionId={sessionId} />
            </div>
            <ComposeBar sessionId={sessionId} />
          </>
        )}

        {activeTab === 'themes' && (
          <div className="flex-1 overflow-y-auto pb-8">
            {/* ANDI suggestions banner */}
            {suggestions.length > 0 && (
              <div className="border-b border-amber-200 bg-amber-50 px-4 py-2.5">
                <div className="max-w-3xl mx-auto flex items-center gap-2">
                  <span className="text-xs font-semibold text-amber-700">
                    ✦ ANDI has {suggestions.length} theme suggestion{suggestions.length !== 1 ? 's' : ''} — review below
                  </span>
                </div>
              </div>
            )}

            <div className="max-w-3xl mx-auto px-4 py-4 flex flex-col gap-4">
              {/* Suggestion cards */}
              {suggestions.length > 0 && (
                <div className="flex flex-col gap-3">
                  {suggestions.map((s) => (
                    <ThemeSuggestionCard
                      key={s.label + s.matchingTerms.join(',')}
                      sessionId={sessionId}
                      suggestion={s}
                    />
                  ))}
                </div>
              )}

              {/* Uncategorized + active themes */}
              <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                  Active themes
                </h3>
                <div className="flex flex-col gap-2">
                  {uncategorized && (
                    <ThemeCard sessionId={sessionId} theme={uncategorized} />
                  )}
                  {activeThemes.map((t) => (
                    <ThemeCard key={t.id} sessionId={sessionId} theme={t} />
                  ))}
                  {activeThemes.length === 0 && suggestions.length === 0 && (
                    <p className="text-sm text-gray-400 text-center py-8">
                      ANDI will suggest themes as signals come in. Submit a few tags or insights to get started.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

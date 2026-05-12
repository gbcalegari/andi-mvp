'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useANDI } from '@/context/ANDIContext'
import { TabBar } from '@/components/ui/TabBar'
import { DiscussionRow } from '@/components/discussion/DiscussionRow'
import { ComposeBar } from '@/components/compose/ComposeBar'

interface PageProps {
  params: { id: string; themeId: string }
}

export default function ThemePage({ params }: PageProps) {
  const { id: sessionId, themeId } = params
  const { sessions, themes, signals, generateBrief } = useANDI()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState('signals')
  const [brief, setBrief] = useState<ReturnType<typeof generateBrief> | null>(null)
  const [briefGenerated, setBriefGenerated] = useState(false)

  const session = sessions.find((s) => s.id === sessionId)
  const theme = themes.find((t) => t.id === themeId)

  if (!session || !theme) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500 text-sm">
        Theme not found.
      </div>
    )
  }

  const themeSignals = signals.filter((s) => s.themeId === themeId)
  const discussions = themeSignals
    .filter((s) => s.type === 'insight')
    .sort((a, b) => b.netScore - a.netScore)
  const tags = themeSignals.filter((s) => s.type === 'tag')

  const tabs = theme.isUncategorized
    ? [{ id: 'signals', label: 'Signals' }]
    : [
        { id: 'signals', label: 'Signals' },
        { id: 'brief', label: 'Brief' },
      ]

  function handleGenerateBrief() {
    const b = generateBrief(themeId)
    setBrief(b)
    setBriefGenerated(true)
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 shrink-0">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <button
            onClick={() => router.push(`/sessions/${sessionId}`)}
            className="text-gray-400 hover:text-gray-600 text-sm transition-colors shrink-0"
          >
            ←
          </button>
          <div className="flex items-center gap-2 min-w-0">
            {!theme.isUncategorized && (
              <span
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: theme.colorHex }}
              />
            )}
            <span className="font-semibold text-sm text-gray-900 truncate">{theme.label}</span>
          </div>
          <span className="text-xs text-gray-400 shrink-0">{themeSignals.length} signals</span>
        </div>
      </header>

      <TabBar tabs={tabs} active={activeTab} onChange={setActiveTab} />

      <div className="flex-1 flex flex-col overflow-hidden">
        {activeTab === 'signals' && (
          <>
            <div className="flex-1 overflow-y-auto pb-4">
              <div className="max-w-3xl mx-auto px-4 py-4">
                {/* Uncategorized description */}
                {theme.isUncategorized && (
                  <div className="mb-4 p-3 bg-gray-100 rounded-lg">
                    <p className="text-xs text-gray-600">
                      Discussions that haven&apos;t been grouped into a theme yet. Check back as ANDI identifies new themes.
                    </p>
                  </div>
                )}

                {/* Discussions */}
                {discussions.length > 0 ? (
                  <div className="flex flex-col gap-3 mb-6">
                    {discussions.map((d) => (
                      <DiscussionRow
                        key={d.id}
                        signal={d}
                        sessionId={sessionId}
                        themeId={themeId}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-400">
                    <p className="text-sm">No discussions yet.</p>
                    <p className="text-xs mt-1">Submit an insight below to start a conversation.</p>
                  </div>
                )}

                {/* Tags */}
                {tags.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-gray-500 mb-2">Tags in this theme</p>
                    <div className="flex flex-wrap gap-2">
                      {tags.map((t) => (
                        <span
                          key={t.id}
                          className="px-3 py-1 rounded-full text-xs border"
                          style={
                            theme.isUncategorized
                              ? { backgroundColor: '#F3F4F6', borderColor: '#D1D5DB', color: '#6B7280' }
                              : { backgroundColor: theme.colorBg, borderColor: theme.colorBorder, color: theme.colorText }
                          }
                        >
                          {t.content}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
            <ComposeBar sessionId={sessionId} />
          </>
        )}

        {activeTab === 'brief' && !theme.isUncategorized && (
          <div className="flex-1 overflow-y-auto">
            <div className="max-w-3xl mx-auto px-4 py-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-1">
                {theme.label} — ANDI Brief
              </h2>
              <div className="flex items-center gap-2 mb-6">
                <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-medium">
                  ANDI brief
                </span>
                <span className="text-xs text-gray-400">{themeSignals.length} signals analysed</span>
              </div>

              {!briefGenerated ? (
                <div className="border border-gray-200 rounded-xl p-6 bg-white text-center">
                  <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center mx-auto mb-3">
                    <span className="text-purple-600 text-lg">A</span>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">
                    ANDI is analysing signals in this theme. The brief will be available once enough discussions have taken place.
                  </p>
                  <button
                    onClick={handleGenerateBrief}
                    className="px-4 py-2 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-700 transition-colors"
                  >
                    Generate brief
                  </button>
                </div>
              ) : brief ? (
                <div className="flex flex-col gap-4">
                  {/* Signal stats */}
                  <div className="bg-white border border-gray-200 rounded-xl p-4">
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Signal summary</h3>
                    <p className="text-sm text-gray-700">
                      This theme contains <strong>{brief.signalCount} signals</strong> including {discussions.length} discussions and {tags.length} tags.
                    </p>
                  </div>

                  {/* Top tags */}
                  {brief.topTags.length > 0 && (
                    <div className="bg-white border border-gray-200 rounded-xl p-4">
                      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Top terms</h3>
                      <div className="flex flex-wrap gap-2">
                        {brief.topTags.map((tag) => (
                          <span
                            key={tag}
                            className="px-3 py-1 rounded-full text-xs border font-medium"
                            style={{ backgroundColor: theme.colorBg, borderColor: theme.colorBorder, color: theme.colorText }}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Representative voice */}
                  {brief.representativeVoice && (
                    <div className="bg-white border border-gray-200 rounded-xl p-4">
                      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Representative voice</h3>
                      <blockquote className="border-l-2 pl-3 text-sm text-gray-700 leading-relaxed italic" style={{ borderColor: theme.colorHex }}>
                        &ldquo;{brief.representativeVoice.content}&rdquo;
                      </blockquote>
                      <p className="mt-2 text-xs text-gray-400">Host · net score {brief.representativeVoice.netScore > 0 ? `+${brief.representativeVoice.netScore}` : brief.representativeVoice.netScore}</p>
                    </div>
                  )}

                  <button
                    onClick={handleGenerateBrief}
                    className="w-full py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-100 transition-colors"
                  >
                    Regenerate brief
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

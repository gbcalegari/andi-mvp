'use client'

import { useRouter } from 'next/navigation'
import { useANDI } from '@/context/ANDIContext'
import type { Theme } from '@/context/ANDIContext'

interface WordCloudProps {
  sessionId: string
}

export function WordCloud({ sessionId }: WordCloudProps) {
  const { signals, themes } = useANDI()
  const router = useRouter()

  const activeThemes = themes.filter(
    (t) => t.sessionId === sessionId && !t.isUncategorized && t.status === 'active',
  )

  // Collect all tags (direct tags + extracted tags from insights)
  const tagSignals = signals.filter(
    (s) => s.sessionId === sessionId && s.type === 'tag',
  )

  // Build frequency map (case-insensitive)
  const freq: Record<string, { count: number; themeId: string | null; text: string }> = {}
  for (const sig of tagSignals) {
    const key = sig.content.toLowerCase().trim()
    if (!freq[key]) {
      freq[key] = { count: 0, themeId: sig.themeId, text: sig.content.trim() }
    }
    freq[key].count++
    // If any instance of this tag is assigned to a theme, use that
    if (sig.themeId && !freq[key].themeId) {
      freq[key].themeId = sig.themeId
    }
  }

  const entries = Object.values(freq)
  const maxCount = Math.max(1, ...entries.map((e) => e.count))

  function getFontSizeClass(count: number): string {
    const ratio = count / maxCount
    if (ratio > 0.8) return 'text-xl font-semibold'
    if (ratio > 0.6) return 'text-lg font-medium'
    if (ratio > 0.4) return 'text-base'
    if (ratio > 0.2) return 'text-sm'
    return 'text-xs'
  }

  function getTheme(themeId: string | null): Theme | undefined {
    if (!themeId) return undefined
    return activeThemes.find((t) => t.id === themeId)
  }

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-400">
        <div className="text-4xl mb-3">☁️</div>
        <p className="text-sm">Start typing below — your tags will appear here.</p>
      </div>
    )
  }

  return (
    <div className="px-4 py-6 max-w-3xl mx-auto">
      <div className="flex flex-wrap gap-2 justify-center">
        {entries.map((entry) => {
          const theme = getTheme(entry.themeId)
          const fontClass = getFontSizeClass(entry.count)

          if (theme) {
            return (
              <button
                key={entry.text}
                onClick={() =>
                  router.push(`/sessions/${sessionId}/themes/${theme.id}`)
                }
                className={`px-3 py-1.5 rounded-full border font-medium transition-all hover:opacity-80 cursor-pointer ${fontClass}`}
                style={{
                  backgroundColor: theme.colorBg,
                  borderColor: theme.colorBorder,
                  color: theme.colorText,
                }}
              >
                {entry.text}
              </button>
            )
          }

          return (
            <span
              key={entry.text}
              className={`px-3 py-1.5 rounded-full border bg-gray-100 border-gray-200 text-gray-500 ${fontClass}`}
            >
              {entry.text}
            </span>
          )
        })}
      </div>

      {/* Legend */}
      {activeThemes.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-3 justify-center">
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <span className="w-2 h-2 rounded-full bg-gray-300 inline-block" />
            Uncategorized
          </div>
          {activeThemes.map((t) => (
            <div key={t.id} className="flex items-center gap-1.5 text-xs" style={{ color: t.colorText }}>
              <span
                className="w-2 h-2 rounded-full inline-block"
                style={{ backgroundColor: t.colorHex }}
              />
              {t.label}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

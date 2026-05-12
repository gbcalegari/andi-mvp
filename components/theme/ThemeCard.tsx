'use client'

import { useRouter } from 'next/navigation'
import { useANDI, type Theme } from '@/context/ANDIContext'

interface ThemeCardProps {
  sessionId: string
  theme: Theme
}

export function ThemeCard({ sessionId, theme }: ThemeCardProps) {
  const { signals } = useANDI()
  const router = useRouter()

  const themeSignals = signals.filter((s) => s.themeId === theme.id)
  const discussions = themeSignals.filter((s) => s.type === 'insight')

  const cardStyle = theme.isUncategorized
    ? {
        borderColor: '#D1D5DB',
        backgroundColor: '#F9FAFB',
      }
    : {
        borderColor: theme.colorBorder,
        backgroundColor: theme.colorBg,
      }

  const labelStyle = theme.isUncategorized
    ? { color: '#374151' }
    : { color: theme.colorText }

  return (
    <button
      onClick={() =>
        router.push(`/sessions/${sessionId}/themes/${theme.id}`)
      }
      className="w-full text-left border rounded-xl p-4 hover:opacity-80 transition-opacity"
      style={cardStyle}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 mb-1">
            {!theme.isUncategorized && (
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: theme.colorHex }}
              />
            )}
            <span className="font-semibold text-sm" style={labelStyle}>
              {theme.label}
            </span>
          </div>
          <div className="text-xs text-gray-500 flex gap-3 ml-4">
            <span>{themeSignals.length} signals</span>
            <span>{discussions.length} discussions</span>
          </div>
        </div>
        <span className="text-gray-400 text-sm">→</span>
      </div>
    </button>
  )
}

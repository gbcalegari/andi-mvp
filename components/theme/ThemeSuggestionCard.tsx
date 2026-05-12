'use client'

import { useState } from 'react'
import { useANDI, type ThemeSuggestion } from '@/context/ANDIContext'
import { showToast } from '@/components/ui/Toast'

interface ThemeSuggestionCardProps {
  sessionId: string
  suggestion: ThemeSuggestion
}

export function ThemeSuggestionCard({ sessionId, suggestion }: ThemeSuggestionCardProps) {
  const { activateTheme } = useANDI()
  const [label, setLabel] = useState(
    suggestion.label.charAt(0).toUpperCase() + suggestion.label.slice(1),
  )
  const [editing, setEditing] = useState(false)

  function handleActivate() {
    const assigned = activateTheme(sessionId, { ...suggestion, label })
    showToast(`"${label}" activated — ${assigned} existing signal${assigned !== 1 ? 's' : ''} assigned`)
  }

  const confidenceColour =
    suggestion.confidence === 'high'
      ? 'bg-emerald-100 text-emerald-700'
      : 'bg-amber-100 text-amber-700'

  return (
    <div className="border border-amber-200 bg-amber-50 rounded-xl p-4 flex flex-col gap-3">
      {/* Header row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs font-semibold text-amber-700 uppercase tracking-wide">
              ANDI suggestion
            </span>
            <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full ${confidenceColour}`}>
              {suggestion.confidence === 'high' ? 'High confidence' : 'Moderate'}
            </span>
          </div>

          {/* Editable theme name */}
          {editing ? (
            <input
              autoFocus
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              onBlur={() => setEditing(false)}
              onKeyDown={(e) => e.key === 'Enter' && setEditing(false)}
              className="text-sm font-semibold text-gray-900 border-b border-gray-400 bg-transparent outline-none w-full pb-0.5"
            />
          ) : (
            <button
              onClick={() => setEditing(true)}
              className="group flex items-center gap-1.5 text-left"
              title="Click to rename before activating"
            >
              <span className="text-sm font-semibold text-gray-900">{label}</span>
              <span className="text-xs text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
                rename
              </span>
            </button>
          )}
        </div>

        <button
          onClick={handleActivate}
          className="shrink-0 px-3 py-1.5 rounded-lg bg-gray-900 text-white text-xs font-medium hover:bg-gray-700 transition-colors"
        >
          Activate
        </button>
      </div>

      {/* ANDI rationale */}
      <p className="text-xs text-amber-800 italic">{suggestion.rationale}</p>

      {/* Matching terms */}
      <div className="flex flex-wrap gap-1.5">
        {suggestion.matchingTerms.map((term) => (
          <span
            key={term}
            className="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-200 text-amber-800 text-xs"
          >
            {term}
          </span>
        ))}
      </div>

      <p className="text-xs text-gray-500">
        {suggestion.signalCount} matching signal{suggestion.signalCount !== 1 ? 's' : ''}
      </p>
    </div>
  )
}

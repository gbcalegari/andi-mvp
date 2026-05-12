'use client'

import { useState, useCallback } from 'react'
import { wordCount } from '@/lib/utils'
import { useANDI } from '@/context/ANDIContext'
import { showToast } from '@/components/ui/Toast'

interface ComposeBarProps {
  sessionId: string
}

type Mode = 'tag' | 'insight'

export function ComposeBar({ sessionId }: ComposeBarProps) {
  const { addTag, addInsight } = useANDI()
  const [text, setText] = useState('')
  const [manualMode, setManualMode] = useState<Mode | null>(null)

  const count = wordCount(text)
  const autoMode: Mode = count >= 8 ? 'insight' : 'tag'
  const mode: Mode = manualMode ?? autoMode

  const showWarning = mode === 'tag' && count >= 8

  const handleSubmit = useCallback(() => {
    const trimmed = text.trim()
    if (!trimmed) return

    if (mode === 'tag') {
      addTag(sessionId, trimmed)
      showToast('Added to the word cloud')
    } else {
      addInsight(sessionId, trimmed)
      showToast('Your insight has been added')
    }
    setText('')
    setManualMode(null)
  }, [text, mode, sessionId, addTag, addInsight])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="border-t border-gray-200 bg-white px-4 py-3">
      <div className="max-w-3xl mx-auto">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Share a tag or insight…"
          rows={2}
          className="w-full resize-none rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent placeholder-gray-400"
        />

        {showWarning && (
          <p className="mt-1 text-xs text-amber-600">
            Your text will be added as a tag — no discussion will be created.
          </p>
        )}

        <div className="mt-2 flex items-center justify-between">
          {/* Mode toggle */}
          <div className="flex rounded-md border border-gray-200 overflow-hidden text-xs">
            <button
              onClick={() => setManualMode('tag')}
              className={`px-3 py-1.5 transition-colors ${
                mode === 'tag'
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-500 hover:bg-gray-50'
              }`}
            >
              Add to cloud
            </button>
            <button
              onClick={() => setManualMode('insight')}
              className={`px-3 py-1.5 transition-colors border-l border-gray-200 ${
                mode === 'insight'
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-500 hover:bg-gray-50'
              }`}
            >
              Start discussion
            </button>
          </div>

          <button
            onClick={handleSubmit}
            disabled={!text.trim()}
            className="px-4 py-1.5 rounded-md bg-gray-900 text-white text-xs font-medium disabled:opacity-40 hover:bg-gray-700 transition-colors"
          >
            {mode === 'tag' ? 'Add to cloud' : 'Start discussion'}
          </button>
        </div>
      </div>
    </div>
  )
}

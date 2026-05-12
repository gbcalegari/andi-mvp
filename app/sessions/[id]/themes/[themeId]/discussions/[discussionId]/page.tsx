'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useANDI } from '@/context/ANDIContext'
import { VoteButtons } from '@/components/ui/VoteButtons'
import { ReplyItem } from '@/components/discussion/ReplyItem'
import { timeAgo } from '@/lib/utils'

interface PageProps {
  params: {
    id: string
    themeId: string
    discussionId: string
  }
}

export default function DiscussionPage({ params }: PageProps) {
  const { id: sessionId, themeId, discussionId } = params
  const { signals, themes, replies, addReply } = useANDI()
  const router = useRouter()
  const [replyText, setReplyText] = useState('')

  const signal = signals.find((s) => s.id === discussionId)
  const theme = themes.find((t) => t.id === themeId)
  const discussionReplies = replies
    .filter((r) => r.discussionId === discussionId)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())

  if (!signal || !theme) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500 text-sm">
        Discussion not found.
      </div>
    )
  }

  function handleReply() {
    const trimmed = replyText.trim()
    if (!trimmed) return
    addReply(discussionId, trimmed)
    setReplyText('')
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 shrink-0">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <button
            onClick={() => router.push(`/sessions/${sessionId}/themes/${themeId}`)}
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
            <span className="text-sm text-gray-600 truncate">{theme.label}</span>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto pb-40">
        <div className="max-w-3xl mx-auto px-4 py-6">
          {/* Discussion */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 mb-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center text-xs font-medium text-gray-600">
                H
              </div>
              <div>
                <span className="text-sm font-medium text-gray-900">Host</span>
                <span className="text-xs text-gray-400 ml-2">{timeAgo(signal.createdAt)}</span>
              </div>
            </div>
            {signal.aiTitle && (
              <h1 className="text-base font-semibold text-gray-900 mb-2">{signal.aiTitle}</h1>
            )}
            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{signal.content}</p>
            <div className="mt-4">
              <VoteButtons targetId={signal.id} targetType="signal" netScore={signal.netScore} />
            </div>
          </div>

          {/* ANDI follow-up */}
          <div className="border border-purple-200 bg-purple-50 rounded-xl p-4 mb-6">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 rounded-full bg-purple-200 flex items-center justify-center text-xs font-semibold text-purple-700">
                A
              </div>
              <span className="text-xs font-semibold text-purple-700">ANDI</span>
            </div>
            <p className="text-sm text-purple-800 leading-relaxed">
              ANDI is listening — follow-up questions will appear as this discussion develops.
            </p>
          </div>

          {/* Replies */}
          {discussionReplies.length > 0 && (
            <div className="mb-6">
              <p className="text-xs font-medium text-gray-500 mb-3">
                {discussionReplies.length} {discussionReplies.length === 1 ? 'reply' : 'replies'}
              </p>
              <div className="flex flex-col gap-3">
                {discussionReplies.map((reply) => (
                  <ReplyItem key={reply.id} reply={reply} />
                ))}
              </div>
            </div>
          )}

          {discussionReplies.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-4">
              No replies yet — be the first to respond.
            </p>
          )}
        </div>
      </div>

      {/* Reply compose */}
      <div className="fixed bottom-0 left-0 right-0 border-t border-gray-200 bg-white px-4 py-3">
        <div className="max-w-3xl mx-auto flex gap-2">
          <textarea
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleReply()
              }
            }}
            placeholder="Write a reply…"
            rows={2}
            className="flex-1 resize-none rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent placeholder-gray-400"
          />
          <button
            onClick={handleReply}
            disabled={!replyText.trim()}
            className="px-4 py-2 rounded-lg bg-gray-900 text-white text-sm font-medium disabled:opacity-40 hover:bg-gray-700 transition-colors self-end"
          >
            Reply
          </button>
        </div>
      </div>
    </div>
  )
}

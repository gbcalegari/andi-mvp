'use client'

import { useRouter } from 'next/navigation'
import { useANDI, type Signal } from '@/context/ANDIContext'
import { VoteButtons } from '@/components/ui/VoteButtons'
import { timeAgo } from '@/lib/utils'

interface DiscussionRowProps {
  signal: Signal
  sessionId: string
  themeId: string
}

export function DiscussionRow({ signal, sessionId, themeId }: DiscussionRowProps) {
  const { replies } = useANDI()
  const router = useRouter()

  const replyCount = replies.filter((r) => r.discussionId === signal.id).length
  const title = signal.aiTitle ?? signal.content.split(' ').slice(0, 8).join(' ')
  const preview = signal.content.length > 100 ? signal.content.slice(0, 100) + '…' : signal.content

  return (
    <div
      className="border border-gray-200 rounded-xl p-4 bg-white hover:border-gray-300 transition-colors cursor-pointer"
      onClick={() =>
        router.push(
          `/sessions/${sessionId}/themes/${themeId}/discussions/${signal.id}`,
        )
      }
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-medium text-gray-600 shrink-0">
              H
            </div>
            <span className="text-xs text-gray-500">Host · {timeAgo(signal.createdAt)}</span>
          </div>
          <p className="text-sm font-semibold text-gray-900 mb-0.5 truncate">{title}</p>
          <p className="text-xs text-gray-500 leading-relaxed">{preview}</p>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <VoteButtons targetId={signal.id} targetType="signal" netScore={signal.netScore} size="sm" />
        <span className="text-xs text-gray-400">{replyCount} {replyCount === 1 ? 'reply' : 'replies'}</span>
      </div>
    </div>
  )
}

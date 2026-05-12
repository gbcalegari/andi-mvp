'use client'

import type { Reply } from '@/context/ANDIContext'
import { VoteButtons } from '@/components/ui/VoteButtons'
import { timeAgo } from '@/lib/utils'

interface ReplyItemProps {
  reply: Reply
}

export function ReplyItem({ reply }: ReplyItemProps) {
  return (
    <div className="border border-gray-100 rounded-xl p-4 bg-gray-50">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-5 h-5 rounded-full bg-gray-300 flex items-center justify-center text-xs font-medium text-gray-600 shrink-0">
          H
        </div>
        <span className="text-xs text-gray-500">Host · {timeAgo(reply.createdAt)}</span>
      </div>
      <p className="text-sm text-gray-800 leading-relaxed">{reply.content}</p>
      <div className="mt-2">
        <VoteButtons targetId={reply.id} targetType="reply" netScore={reply.netScore} size="sm" />
      </div>
    </div>
  )
}

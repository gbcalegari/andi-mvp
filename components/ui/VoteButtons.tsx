'use client'

import { useANDI } from '@/context/ANDIContext'

interface VoteButtonsProps {
  targetId: string
  targetType: 'signal' | 'reply'
  netScore: number
  size?: 'sm' | 'md'
}

export function VoteButtons({ targetId, targetType, netScore, size = 'md' }: VoteButtonsProps) {
  const { vote, getVote } = useANDI()
  const currentVote = getVote(targetId)

  const scoreDisplay =
    netScore > 0
      ? `+${netScore}`
      : netScore < 0
      ? `${netScore}`
      : '0'

  const scorePrefix =
    netScore > 0 ? '▲' : netScore < 0 ? '▼' : '●'

  const btnBase =
    size === 'sm'
      ? 'w-6 h-6 flex items-center justify-center rounded text-xs transition-colors'
      : 'w-7 h-7 flex items-center justify-center rounded text-sm transition-colors'

  return (
    <div className="flex items-center gap-1.5">
      <button
        onClick={() => vote(targetId, targetType, 'up')}
        className={`${btnBase} ${
          currentVote?.direction === 'up'
            ? 'bg-emerald-100 text-emerald-700'
            : 'text-gray-400 hover:bg-gray-100 hover:text-gray-600'
        }`}
        aria-label="Upvote"
      >
        ▲
      </button>
      <span
        className={`text-xs font-medium tabular-nums w-8 text-center ${
          netScore > 0
            ? 'text-emerald-600'
            : netScore < 0
            ? 'text-red-500'
            : 'text-gray-400'
        }`}
      >
        {scorePrefix} {scoreDisplay}
      </span>
      <button
        onClick={() => vote(targetId, targetType, 'down')}
        className={`${btnBase} ${
          currentVote?.direction === 'down'
            ? 'bg-red-100 text-red-600'
            : 'text-gray-400 hover:bg-gray-100 hover:text-gray-600'
        }`}
        aria-label="Downvote"
      >
        ▼
      </button>
    </div>
  )
}

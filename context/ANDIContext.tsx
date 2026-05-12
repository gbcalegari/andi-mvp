'use client'

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react'
import { generateId } from '@/lib/utils'
import { extractTags } from '@/lib/extract'
import { suggestThemes } from '@/lib/suggest'
import { getThemeColour } from '@/lib/colours'

// ── Types ──────────────────────────────────────────────────────────────────

export interface Session {
  id: string
  title: string
  prompt: string
  status: 'active' | 'closed'
}

export interface Signal {
  id: string
  sessionId: string
  type: 'tag' | 'insight'
  content: string
  themeId: string | null
  aiTitle: string | null
  extractedTags: string[]
  netScore: number
  createdAt: string
}

export interface Theme {
  id: string
  sessionId: string
  label: string
  status: 'suggested' | 'active'
  colorHex: string
  colorBg: string
  colorBorder: string
  colorText: string
  matchingTerms: string[]
  isUncategorized: boolean
}

export interface Reply {
  id: string
  discussionId: string
  content: string
  netScore: number
  createdAt: string
}

export interface Vote {
  id: string
  targetId: string
  targetType: 'signal' | 'reply'
  direction: 'up' | 'down'
}

export interface ThemeSuggestion {
  label: string
  matchingTerms: string[]
  signalCount: number
  confidence: 'high' | 'moderate'
  rationale: string
}

interface ANDIState {
  sessions: Session[]
  currentSessionId: string | null
  signals: Signal[]
  themes: Theme[]
  replies: Reply[]
  votes: Vote[]
}

interface ANDIContextValue extends ANDIState {
  setCurrentSession: (id: string) => void
  addTag: (sessionId: string, content: string) => void
  addInsight: (sessionId: string, content: string) => void
  activateTheme: (sessionId: string, suggestion: ThemeSuggestion) => number
  renameTheme: (themeId: string, newLabel: string) => void
  addReply: (discussionId: string, content: string) => void
  vote: (targetId: string, targetType: 'signal' | 'reply', direction: 'up' | 'down') => void
  getVote: (targetId: string) => Vote | undefined
  getThemeSuggestions: (sessionId: string) => ThemeSuggestion[]
  getUncategorizedTheme: (sessionId: string) => Theme | undefined
  generateBrief: (themeId: string) => BriefData
}

export interface BriefData {
  themeLabel: string
  signalCount: number
  topTags: string[]
  representativeVoice: Signal | null
}

// ── Initial data ───────────────────────────────────────────────────────────

const SEED_SESSION_ID = 'session-seed-001'
const UNCATEGORIZED_ID_PREFIX = 'uncategorized-'

function makeUncategorized(sessionId: string): Theme {
  return {
    id: `${UNCATEGORIZED_ID_PREFIX}${sessionId}`,
    sessionId,
    label: 'Uncategorized',
    status: 'active',
    colorHex: '#6B7280',
    colorBg: '#F9FAFB',
    colorBorder: '#D1D5DB',
    colorText: '#374151',
    matchingTerms: [],
    isUncategorized: true,
  }
}

const INITIAL_STATE: ANDIState = {
  sessions: [
    {
      id: SEED_SESSION_ID,
      title: 'Internal operations portal redesign',
      prompt:
        "We're redesigning the internal operations portal. Before we build anything, we want to hear from everyone who uses it — what works, what's broken, what you wish it could do.",
      status: 'active',
    },
  ],
  currentSessionId: null,
  signals: [],
  themes: [makeUncategorized(SEED_SESSION_ID)],
  replies: [],
  votes: [],
}

// ── Persistence ────────────────────────────────────────────────────────────

const STORAGE_KEY = 'andi-mvp-state'

function loadState(): ANDIState {
  if (typeof window === 'undefined') return INITIAL_STATE
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return INITIAL_STATE
    const saved = JSON.parse(raw) as ANDIState

    // Ensure uncategorized theme exists for each session
    const sessionIds = saved.sessions.map((s) => s.id)
    for (const sid of sessionIds) {
      const hasUncategorized = saved.themes.some(
        (t) => t.isUncategorized && t.sessionId === sid,
      )
      if (!hasUncategorized) {
        saved.themes.push(makeUncategorized(sid))
      }
    }
    return saved
  } catch {
    return INITIAL_STATE
  }
}

function saveState(state: ANDIState) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {}
}

// ── Context ────────────────────────────────────────────────────────────────

const ANDIContext = createContext<ANDIContextValue | null>(null)

export function ANDIProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ANDIState>(INITIAL_STATE)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setState(loadState())
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (hydrated) saveState(state)
  }, [state, hydrated])

  // Track how many active (non-uncategorized) themes exist per session for colour assignment
  const getActiveThemeCount = useCallback(
    (sessionId: string) =>
      state.themes.filter(
        (t) => t.sessionId === sessionId && !t.isUncategorized && t.status === 'active',
      ).length,
    [state.themes],
  )

  const setCurrentSession = useCallback((id: string) => {
    setState((prev) => ({ ...prev, currentSessionId: id }))
  }, [])

  const addTag = useCallback((sessionId: string, content: string) => {
    const tag: Signal = {
      id: generateId(),
      sessionId,
      type: 'tag',
      content: content.trim(),
      themeId: null,
      aiTitle: null,
      extractedTags: [],
      netScore: 0,
      createdAt: new Date().toISOString(),
    }
    setState((prev) => {
      // Check if newly created tag matches any active theme
      const activeThemes = prev.themes.filter(
        (t) => t.sessionId === sessionId && t.status === 'active' && !t.isUncategorized,
      )
      let assignedThemeId: string | null = null
      for (const theme of activeThemes) {
        if (
          theme.matchingTerms.some((term) =>
            content.toLowerCase().includes(term.toLowerCase()) ||
            term.toLowerCase().includes(content.toLowerCase()),
          )
        ) {
          assignedThemeId = theme.id
          break
        }
      }
      return { ...prev, signals: [...prev.signals, { ...tag, themeId: assignedThemeId }] }
    })
  }, [])

  const addInsight = useCallback((sessionId: string, content: string) => {
    const extracted = extractTags(content)
    const title = content.trim().split(/\s+/).slice(0, 8).join(' ') + (content.trim().split(/\s+/).length > 8 ? '...' : '')
    const uncategorizedId = `${UNCATEGORIZED_ID_PREFIX}${sessionId}`

    const insight: Signal = {
      id: generateId(),
      sessionId,
      type: 'insight',
      content: content.trim(),
      themeId: null,
      aiTitle: title,
      extractedTags: extracted,
      netScore: 0,
      createdAt: new Date().toISOString(),
    }

    setState((prev) => {
      // Check if insight matches an active theme
      const activeThemes = prev.themes.filter(
        (t) => t.sessionId === sessionId && t.status === 'active' && !t.isUncategorized,
      )
      let assignedThemeId: string | null = uncategorizedId
      for (const theme of activeThemes) {
        const allTerms = [content.toLowerCase(), ...extracted.map((e) => e.toLowerCase())]
        if (
          theme.matchingTerms.some((term) =>
            allTerms.some(
              (t) =>
                t.includes(term.toLowerCase()) ||
                term.toLowerCase().includes(t),
            ),
          )
        ) {
          assignedThemeId = theme.id
          break
        }
      }
      // Also add extracted tags as tag signals (grey pills)
      const tagSignals: Signal[] = extracted.map((term) => ({
        id: generateId(),
        sessionId,
        type: 'tag' as const,
        content: term,
        themeId: assignedThemeId !== uncategorizedId ? assignedThemeId : null,
        aiTitle: null,
        extractedTags: [],
        netScore: 0,
        createdAt: new Date().toISOString(),
      }))

      return {
        ...prev,
        signals: [...prev.signals, { ...insight, themeId: assignedThemeId }, ...tagSignals],
      }
    })
  }, [])

  const activateTheme = useCallback(
    (sessionId: string, suggestion: ThemeSuggestion): number => {
      let assignedCount = 0

      setState((prev) => {
        const colourIndex = prev.themes.filter(
          (t) => t.sessionId === sessionId && !t.isUncategorized && t.status === 'active',
        ).length
        const colour = getThemeColour(colourIndex)

        const newTheme: Theme = {
          id: generateId(),
          sessionId,
          label: suggestion.label,
          status: 'active',
          colorHex: colour.hex,
          colorBg: colour.bg,
          colorBorder: colour.border,
          colorText: colour.text,
          matchingTerms: suggestion.matchingTerms,
          isUncategorized: false,
        }

        // Retroactively assign matching signals
        const updatedSignals = prev.signals.map((signal) => {
          if (signal.sessionId !== sessionId) return signal
          const terms =
            signal.type === 'tag'
              ? [signal.content.toLowerCase(), ...signal.content.toLowerCase().split(/\s+/)]
              : signal.extractedTags.map((t) => t.toLowerCase())
          const matches = suggestion.matchingTerms.some((mt) =>
            terms.some(
              (t) =>
                t.includes(mt.toLowerCase()) ||
                mt.toLowerCase().includes(t),
            ),
          )
          if (matches) {
            assignedCount++
            return { ...signal, themeId: newTheme.id }
          }
          return signal
        })

        return {
          ...prev,
          themes: [...prev.themes, newTheme],
          signals: updatedSignals,
        }
      })

      return assignedCount
    },
    [],
  )

  const renameTheme = useCallback((themeId: string, newLabel: string) => {
    setState((prev) => ({
      ...prev,
      themes: prev.themes.map((t) =>
        t.id === themeId ? { ...t, label: newLabel } : t,
      ),
    }))
  }, [])

  const addReply = useCallback((discussionId: string, content: string) => {
    const reply: Reply = {
      id: generateId(),
      discussionId,
      content: content.trim(),
      netScore: 0,
      createdAt: new Date().toISOString(),
    }
    setState((prev) => ({ ...prev, replies: [...prev.replies, reply] }))
  }, [])

  const vote = useCallback(
    (targetId: string, targetType: 'signal' | 'reply', direction: 'up' | 'down') => {
      setState((prev) => {
        const existing = prev.votes.find(
          (v) => v.targetId === targetId && v.targetType === targetType,
        )

        let newVotes: Vote[]
        let scoreDelta = 0

        if (!existing) {
          // New vote
          newVotes = [
            ...prev.votes,
            { id: generateId(), targetId, targetType, direction },
          ]
          scoreDelta = direction === 'up' ? 1 : -1
        } else if (existing.direction === direction) {
          // Same direction → remove vote (toggle off)
          newVotes = prev.votes.filter((v) => v.id !== existing.id)
          scoreDelta = direction === 'up' ? -1 : 1
        } else {
          // Opposite direction → switch vote
          newVotes = prev.votes.map((v) =>
            v.id === existing.id ? { ...v, direction } : v,
          )
          scoreDelta = direction === 'up' ? 2 : -2
        }

        // Update net score on target
        const updatedSignals =
          targetType === 'signal'
            ? prev.signals.map((s) =>
                s.id === targetId ? { ...s, netScore: s.netScore + scoreDelta } : s,
              )
            : prev.signals
        const updatedReplies =
          targetType === 'reply'
            ? prev.replies.map((r) =>
                r.id === targetId ? { ...r, netScore: r.netScore + scoreDelta } : r,
              )
            : prev.replies

        return {
          ...prev,
          votes: newVotes,
          signals: updatedSignals,
          replies: updatedReplies,
        }
      })
    },
    [],
  )

  const getVote = useCallback(
    (targetId: string) => state.votes.find((v) => v.targetId === targetId),
    [state.votes],
  )

  const getThemeSuggestions = useCallback(
    (sessionId: string): ThemeSuggestion[] => {
      const activeMatchingTermsArr = state.themes
        .filter((t) => t.sessionId === sessionId && t.status === 'active' && !t.isUncategorized)
        .flatMap((t) => t.matchingTerms.map((m) => m.toLowerCase()))
      const suggestions = suggestThemes(state.signals, sessionId)
      // Filter out suggestions that are already covered by an active theme
      return suggestions.filter(
        (s) => !s.matchingTerms.some((t) => activeMatchingTermsArr.includes(t.toLowerCase())),
      )
    },
    [state.signals, state.themes],
  )

  const getUncategorizedTheme = useCallback(
    (sessionId: string) =>
      state.themes.find((t) => t.sessionId === sessionId && t.isUncategorized),
    [state.themes],
  )

  const generateBrief = useCallback(
    (themeId: string): BriefData => {
      const theme = state.themes.find((t) => t.id === themeId)
      const themeSignals = state.signals.filter((s) => s.themeId === themeId)
      const tags = themeSignals.filter((s) => s.type === 'tag')
      const insights = themeSignals.filter((s) => s.type === 'insight')

      // Top tags by frequency
      const tagFreq: Record<string, number> = {}
      for (const t of tags) {
        const key = t.content.toLowerCase()
        tagFreq[key] = (tagFreq[key] ?? 0) + 1
      }
      const topTags = Object.entries(tagFreq)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([t]) => t)

      const representativeVoice = insights.sort((a, b) => b.netScore - a.netScore)[0] ?? null

      return {
        themeLabel: theme?.label ?? '',
        signalCount: themeSignals.length,
        topTags,
        representativeVoice,
      }
    },
    [state.signals, state.themes],
  )

  const value: ANDIContextValue = {
    ...state,
    setCurrentSession,
    addTag,
    addInsight,
    activateTheme,
    renameTheme,
    addReply,
    vote,
    getVote,
    getThemeSuggestions,
    getUncategorizedTheme,
    generateBrief,
  }

  if (!hydrated) return null

  return <ANDIContext.Provider value={value}>{children}</ANDIContext.Provider>
}

export function useANDI(): ANDIContextValue {
  const ctx = useContext(ANDIContext)
  if (!ctx) throw new Error('useANDI must be used inside ANDIProvider')
  return ctx
}

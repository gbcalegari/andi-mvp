import type { Signal, ThemeSuggestion } from '@/context/ANDIContext'

function termRoot(term: string): string {
  return term.slice(0, 4)
}

function generateRationale(terms: string[], occurrences: number): string {
  const top = terms.slice(0, 2).join(' and ')
  return `${occurrences} signal${occurrences !== 1 ? 's' : ''} reference ${top} and related concepts.`
}

export function suggestThemes(
  signals: Signal[],
  sessionId: string,
): ThemeSuggestion[] {
  // Collect all terms — split multi-word tags into individual words too
  const termOccurrences: string[] = []

  for (const s of signals) {
    if (s.sessionId !== sessionId) continue
    if (s.type === 'tag') {
      // Split the tag content into individual words for matching
      const words = s.content
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length >= 4)
      termOccurrences.push(...words)
    } else {
      termOccurrences.push(...s.extractedTags.map((t) => t.toLowerCase()))
    }
  }

  if (termOccurrences.length === 0) return []

  // Group by 4-char root
  const groups: Record<string, string[]> = {}
  for (const term of termOccurrences) {
    const root = termRoot(term)
    if (!groups[root]) groups[root] = []
    groups[root].push(term)
  }

  const results: ThemeSuggestion[] = []

  for (const [, occurrences] of Object.entries(groups)) {
    const total = occurrences.length
    if (total < 2) continue

    const unique = Array.from(new Set(occurrences)).sort(
      (a, b) => b.length - a.length,
    )

    const confidence: ThemeSuggestion['confidence'] =
      total >= 5 ? 'high' : 'moderate'

    results.push({
      label: unique[0],
      matchingTerms: unique,
      signalCount: total,
      confidence,
      rationale: generateRationale(unique, total),
    })
  }

  // Most signals first
  return results.sort((a, b) => b.signalCount - a.signalCount)
}

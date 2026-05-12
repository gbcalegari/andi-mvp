const STOP_WORDS = new Set([
  'a','an','the','and','or','but','in','on','at','to','for',
  'of','with','by','from','is','are','was','were','be','been',
  'have','has','had','do','does','did','will','would','could',
  'should','may','might','i','we','you','they','it','this',
  'that','these','those','my','our','your','their','its',
  'not','no','so','if','as','up','out','just','about','into',
  'when','where','what','which','who','how','all','some','more',
  'also','than','then','can','get','use','need','want','make',
  'like','know','think','really','very','much','many','most',
])

export function extractTags(text: string): string[] {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .split(/\s+/)
    .filter(w => w.length > 3 && !STOP_WORDS.has(w))

  return Array.from(new Set(words)).sort((a, b) => b.length - a.length).slice(0, 4)
}

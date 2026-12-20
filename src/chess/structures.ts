import { CHESS_FAMILIES } from './course'

export interface Match { title: string; summary: string; lessonId: string; family: string }

const CENTRE = 'cdef'
/** Pawn squares on the c- to f-files, like "Pd4" or "pe6". The centre pawns decide the structure. */
function centre(board: string): Set<string> {
  const out = new Set<string>()
  board.split(' ')[0].split('/').forEach((row, r) => {
    let f = 0
    for (const ch of row) {
      if (/\d/.test(ch)) { f += Number(ch); continue }
      const file = 'abcdefgh'[f]
      if ((ch === 'P' || ch === 'p') && CENTRE.includes(file)) out.add(`${ch}${file}${8 - r}`)
      f++
    }
  })
  return out
}

const KNOWN = CHESS_FAMILIES.filter((f) => f.number > 0).flatMap((f) => f.scenes
  .filter((s) => s.skeleton && s.skeleton !== '8/8/8/8/8/8/8/8')
  .map((s) => ({ title: s.title, summary: s.summary, lessonId: s.lessons[0]?.id ?? '', family: f.title, pawns: centre(s.skeleton!) })))

/** The book structure this position most looks like, judged on the centre pawns. */
export function spotStructure(fen: string): Match | null {
  const now = centre(fen)
  if (now.size < 3) return null
  let best: (typeof KNOWN)[number] | null = null
  let bestScore = 0
  for (const k of KNOWN) {
    let both = 0
    k.pawns.forEach((p) => { if (now.has(p)) both++ })
    const score = both / (now.size + k.pawns.size - both)
    if (score > bestScore) { bestScore = score; best = k }
  }
  if (!best || bestScore < 0.75) return null
  return { title: best.title, summary: best.summary, lessonId: best.lessonId, family: best.family }
}

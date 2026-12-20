// Recall games built only from the author's own sentences. No AI, no internet: it picks the sentences
// that carry the most important words of today's reading and turns them into quick questions.
import type { Block, ReviewCard } from './types'

const STOP = new Set(`a about above after again against all also am an and any are aren't as at be because been before being below between both but by can can't cannot could couldn't did didn't do does doesn't doing don't down during each even ever every few for from further get gets getting got had hadn't has hasn't have haven't having he he'd he'll he's her here here's hers herself him himself his how how's however i i'd i'll i'm i've if in into is isn't it it's its itself just let's like make makes made many may me might more most much must mustn't my myself never no nor not now of off on once one only or other ought our ours ourselves out over own really same say said says see shan't she she'd she'll she's should shouldn't so some still such than that that's the their theirs them themselves then there there's these they they'd they'll they're they've thing things this those though through to too under until up upon us very was wasn't way we we'd we'll we're we've well were weren't what what's when when's where where's whether which while who who's whom why why's will with won't would wouldn't yet you you'd you'll you're you've your yours yourself yourselves back come comes go goes going know knew want wants take takes put puts tell told within without around across enough something someone anything everything nothing always often usually rather quite almost already yes two three first second new old good great little long right left another may shall since whose whatever whenever wherever i.e e.g`.split(/\s+/))

export const sentencesOf = (t: string) =>
  (t.match(/[^.!?…]+(?:[.!?…]+["”’)\]]*|$)/g) ?? [t]).map((s) => s.trim()).filter((s) => s.length > 1)

const wordList = (t: string) => t.toLowerCase().match(/[\p{L}][\p{L}'’-]*/gu) ?? []
const isContent = (w: string) => w.length >= 4 && !STOP.has(w.replace(/[’']s$/, '')) && !/^\d/.test(w)

export type RecallQ =
  | { kind: 'gap'; sentence: string; answer: string; options: string[] }
  | { kind: 'said'; options: string[]; answer: number }
  | { kind: 'order'; items: string[] }

function rng(seed: number) {
  let s = seed % 2147483647
  if (s <= 0) s += 2147483646
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}
function shuffle<T>(xs: T[], r: () => number): T[] {
  const a = [...xs]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}
const clip = (s: string, n: number) => (s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, '') + '…')

/** Builds the book-wide word rarity table once per book. */
export function bookIndex(blocks: Block[]) {
  const df = new Map<string, number>()
  // document = a run of ~20 blocks, so a word that appears all through the book counts as common
  for (let i = 0; i < blocks.length; i += 20) {
    const seen = new Set<string>()
    for (let j = i; j < Math.min(blocks.length, i + 20); j++) for (const w of wordList(blocks[j].t)) if (isContent(w)) seen.add(w)
    seen.forEach((w) => df.set(w, (df.get(w) ?? 0) + 1))
  }
  return { df, docs: Math.ceil(blocks.length / 20) }
}
export type BookIndex = ReturnType<typeof bookIndex>

interface Scored { text: string; block: number; score: number; key: string; keyScore: number }

/** Key sentences of a span, best first. Each one carries the word that matters most in it. */
export function keySentences(blocks: Block[], start: number, end: number, idx: BookIndex): Scored[] {
  const tf = new Map<string, number>()
  for (let i = start; i < end; i++) if (blocks[i].k === 'p') for (const w of wordList(blocks[i].t)) if (isContent(w)) tf.set(w, (tf.get(w) ?? 0) + 1)
  const weight = (w: string) => (tf.get(w) ?? 0) * Math.log(1 + idx.docs / (1 + (idx.df.get(w) ?? 0)))
  const out: Scored[] = []
  for (let i = start; i < end; i++) {
    if (blocks[i].k !== 'p') continue
    for (const s of sentencesOf(blocks[i].t)) {
      const ws = wordList(s)
      if (ws.length < 7 || ws.length > 40) continue
      if (/^["“]?(chapter|figure|table|page|see)\b/i.test(s) || /https?:|www\.|@/.test(s)) continue
      const content = ws.filter(isContent)
      if (content.length < 3) continue
      let best = ''
      let bestW = 0
      for (const w of content) { const wt = weight(w); if (wt > bestW) { bestW = wt; best = w } }
      const score = content.reduce((n, w) => n + weight(w), 0) / Math.sqrt(ws.length)
      out.push({ text: s, block: i, score, key: best, keyScore: bestW })
    }
  }
  return out.sort((a, b) => b.score - a.score)
}

/** The word as it appears in the sentence (keeps capitals). */
function surface(sentence: string, lower: string) {
  const m = new RegExp(`(^|[^\\p{L}])(${lower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?=[^\\p{L}]|$)`, 'iu').exec(sentence)
  return m ? m[2] : lower
}

export function blank(sentence: string, word: string) {
  return sentence.replace(new RegExp(`(^|[^\\p{L}])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=[^\\p{L}]|$)`, 'iu'), '$1_____')
}

/** Three wrong answers that look like real choices: other important words from the same reading. */
function distractors(answer: string, pool: string[], r: () => number) {
  const a = answer.toLowerCase()
  const cands = pool.filter((w) => w !== a && !w.startsWith(a.slice(0, 4)) && !a.startsWith(w.slice(0, 4)))
  const near = cands.filter((w) => Math.abs(w.length - a.length) <= 3)
  const pick = shuffle(near.length >= 3 ? near : cands, r).slice(0, 3)
  const cap = /^\p{Lu}/u.test(answer)
  return pick.map((w) => (cap ? w[0].toUpperCase() + w.slice(1) : w))
}

/** 3 or 4 recall questions for one Sitting. */
export function buildRecall(blocks: Block[], start: number, end: number, idx: BookIndex, seed: number): RecallQ[] {
  const r = rng(seed)
  const keys = keySentences(blocks, start, end, idx)
  if (!keys.length) return []
  const pool = [...new Set(keys.map((k) => k.key).concat(keys.flatMap((k) => wordList(k.text).filter(isContent))))].slice(0, 60)
  const qs: RecallQ[] = []
  const used = new Set<string>()

  // 1-2 fill the gap
  for (const k of keys) {
    if (qs.length >= 2) break
    if (!k.key || used.has(k.key) || k.text.length > 260) continue
    const ans = surface(k.text, k.key)
    const wrong = distractors(ans, pool, r)
    if (wrong.length < 2) continue
    used.add(k.key)
    qs.push({ kind: 'gap', sentence: blank(k.text, ans), answer: ans, options: shuffle([ans, ...wrong], r) })
  }

  // was it said: one real line from today, two from elsewhere in the book
  const real = keys.find((k) => !qs.some((q) => q.kind === 'gap' && q.sentence === blank(k.text, surface(k.text, k.key))) && k.text.length < 200) ?? keys[0]
  const far: string[] = []
  for (let tries = 0; tries < 60 && far.length < 2; tries++) {
    const i = Math.floor(r() * blocks.length)
    if (i >= start - 40 && i < end + 40) continue
    if (blocks[i].k !== 'p') continue
    const ss = sentencesOf(blocks[i].t).filter((s) => { const n = wordList(s).length; return n >= 7 && n <= 40 && Math.abs(s.length - real.text.length) < 90 })
    if (ss.length) far.push(ss[Math.floor(r() * ss.length)])
  }
  if (far.length === 2) {
    const opts = shuffle([real.text, ...far], r).map((s) => clip(s, 170))
    qs.push({ kind: 'said', options: opts, answer: opts.indexOf(clip(real.text, 170)) })
  }

  // put in order: the opening idea of three paragraphs, spread through the Sitting
  const paras = []
  for (let i = start; i < end; i++) if (blocks[i].k === 'p' && wordList(blocks[i].t).length >= 25) paras.push(i)
  if (paras.length >= 4) {
    const picks = [paras[0], paras[Math.floor(paras.length / 2)], paras[paras.length - 1]]
    const items = picks.map((i) => {
      const best = keys.filter((k) => k.block === i)[0]
      return clip(best?.text ?? sentencesOf(blocks[i].t)[0], 110)
    })
    if (new Set(items).size === 3) qs.push({ kind: 'order', items })
  }
  return qs
}

/* ------------------------------------------------------------- Daily Review */

export const REVIEW_STEPS = [1, 3, 7, 21, 60]

/** A highlight becomes a fill-the-gap card when it has a strong word; otherwise a plain "remember this" card. */
export function cardFromHighlight(bookId: string, id: string, text: string, blocks: Block[] | null, idx: BookIndex | null, due: string): ReviewCard {
  if (blocks && idx) {
    const ws = wordList(text).filter(isContent)
    let best = ''
    let bw = 0
    for (const w of ws) { const wt = Math.log(1 + idx.docs / (1 + (idx.df.get(w) ?? 0))) * (w.length > 5 ? 1.2 : 1); if (wt > bw) { bw = wt; best = w } }
    if (best && text.length < 320) {
      const ans = surface(text, best)
      const pool = [...idx.df.keys()].filter((w) => w.length >= 4 && (idx.df.get(w) ?? 0) >= 2 && (idx.df.get(w) ?? 0) <= idx.docs / 3)
      const r = rng(text.length * 31 + best.length)
      const wrong = distractors(ans, shuffle(pool, r).slice(0, 80), r)
      if (wrong.length >= 2) return { id, bookId, kind: 'gap', text, answer: ans, options: shuffle([ans, ...wrong], r), due, step: 0 }
    }
  }
  return { id, bookId, kind: 'highlight', text, due, step: 0 }
}

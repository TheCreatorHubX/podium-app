// Study Desk logic: pure functions only. Planning to an exam date, definitions found in the material,
// key points for the recall check, practice-test questions, and state changes.
import { addDays, dayKey, type PodiumState } from '../lib/store'
import { isSkipped, planSittings, type Prep, type Sitting } from '../reading/plan'
import { blank, buildRecall, cardFromHighlight, keySentences, sentencesOf, type BookIndex, type RecallQ } from '../reading/recall'
import { WPM, type Block } from '../reading/types'
import { STUDY_WPM, type Course, type Material, type StudyCard, type StudyState } from './types'

/* ------------------------------------------------------------------ plan */

export function daysBetween(a: string, b: string) {
  const [y1, m1, d1] = a.split('-').map(Number)
  const [y2, m2, d2] = b.split('-').map(Number)
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000)
}

/** Days from today to the exam (0 = exam is today), or null. */
export const daysToExam = (c: Course) => (c.examDate ? daysBetween(dayKey(), c.examDate) : null)

export function remainingWords(m: Material) {
  let n = 0
  for (const c of m.chapters) {
    if (isSkipped(c) || c.end <= m.readUpTo) continue
    if (m.readUpTo <= c.start) n += c.words
    else n += Math.round(c.words * (c.end - m.readUpTo) / Math.max(1, c.end - c.start))
  }
  return n
}
export const totalWords = (m: Material) => m.chapters.reduce((n, c) => n + c.words, 0)
export const courseRemaining = (c: Course) => c.materials.reduce((n, m) => n + remainingWords(m), 0)
export const courseTotal = (c: Course) => c.materials.reduce((n, m) => n + totalWords(m), 0)
export function coursePercent(c: Course) {
  const t = courseTotal(c)
  return t ? Math.round(((t - courseRemaining(c)) / t) * 100) : 0
}

/** The last days before an exam are for revision, not new reading. */
export function revisionDays(left: number) {
  if (left <= 3) return Math.max(0, left)
  return Math.min(7, Math.max(2, Math.round(left * 0.2)))
}

export interface CoursePlan {
  /** minutes of new reading a day */
  minutes: number
  daysLeft: number | null
  /** reading days left before revision starts */
  readingDays: number | null
  revision: boolean
  remaining: number
  /** true when the reading cannot fit before revision at a sane daily load */
  tight: boolean
}

export function coursePlan(c: Course): CoursePlan {
  const remaining = courseRemaining(c)
  const left = daysToExam(c)
  if (left === null || left < 0) return { minutes: c.minutes, daysLeft: left, readingDays: null, revision: false, remaining, tight: false }
  const rev = revisionDays(left)
  const readingDays = Math.max(0, left - rev)
  const revision = remaining === 0 || readingDays === 0
  const need = remaining / STUDY_WPM / Math.max(1, readingDays)
  const minutes = Math.min(180, Math.max(10, Math.ceil(need / 5) * 5))
  return { minutes, daysLeft: left, readingDays, revision, remaining, tight: need > 120 }
}

/** The material that today's Study Block comes from: the first one with reading left. */
export const nextMaterial = (c: Course) => c.materials.find((m) => remainingWords(m) > 0)

export function planBlock(m: Material, prep: Prep, minutes: number): Sitting | null {
  return planSittings(m, prep, (minutes * STUDY_WPM) / WPM)[0] ?? null
}
export const studyMinutesFor = (words: number) => Math.max(1, Math.round(words / STUDY_WPM))

/* ------------------------------------------------------------------ definitions */

export interface Term { term: string; def: string; block: number }

const NOT_TERM = /^(it|this|that|these|those|they|he|she|we|you|i|there|here|what|which|who|one|such|its|their|his|her|our|each|all|some|many|most|another|other|following)\b/i
const CUE = /^(.{2,60}?)\s+(?:is|are|was|were|can be|may be)\s+(?:defined as|described as|known as|referred to as|termed|called)\s+(.{12,})$/i
const CUE2 = /^(.{2,60}?)\s+(?:refers? to|means|denotes|is the term for|is the name given to)\s+(.{12,})$/i
const CUE3 = /^(.{2,45}?)\s+(?:is|are)\s+((?:an?|the)\s+(?:process|type|form|kind|set|branch|study|state|principle|doctrine|rule|method|measure|body|act|system|condition|ability|right|duty|theory|concept|practice|technique|tendency|amount|number|ratio|rate|unit|organ|structure|reaction|function|science|art|field|situation|agreement|offence|tort|crime|remedy|relationship|instrument)\b.{8,})$/i
const COLON = /^([^:–—.]{2,50}?)\s*(?::|–|—|\s-\s)\s*(.{15,})$/

function tidyTerm(t: string) {
  return t.replace(/^["“'‘(]+|["”'’),]+$/g, '').replace(/^(the|a|an)\s+/i, '').replace(/^\d+[.)]\s*/, '').trim()
}
function okTerm(t: string) {
  const w = t.split(/\s+/)
  return w.length <= 6 && /\p{L}{3}/u.test(t) && !NOT_TERM.test(t) && !/\b(and|or|of|to|in|for|with|by)$/i.test(t) && t.length <= 60
}
const tidyDef = (d: string) => { const s = d.trim().replace(/\s+/g, ' '); return s.length > 320 ? s.slice(0, 320).replace(/\s+\S*$/, '') + '…' : s }

/** Definitions written in the material: "X is defined as…", "X refers to…", "X: …" (slides). */
export function findTerms(blocks: Block[], start: number, end: number): Term[] {
  const out: Term[] = []
  const seen = new Set<string>()
  const push = (term: string, def: string, block: number) => {
    const t = tidyTerm(term)
    const key = t.toLowerCase()
    if (!okTerm(t) || seen.has(key) || def.split(/\s+/).length < 4) return
    seen.add(key)
    out.push({ term: t[0].toUpperCase() + t.slice(1), def: tidyDef(def), block })
  }
  for (let i = start; i < end; i++) {
    const b = blocks[i]
    if (b.k !== 'p') continue
    const whole = b.t.trim()
    const c = COLON.exec(whole)
    if (c && whole.split(/\s+/).length <= 70) { push(c[1], c[2], i); continue }
    for (const s of sentencesOf(whole)) {
      const m = CUE.exec(s) ?? CUE2.exec(s) ?? CUE3.exec(s)
      if (m) push(m[1], m[2], i)
    }
  }
  return out
}

/* ------------------------------------------------------------------ recall check */

const LONG = (t: string) => (t.toLowerCase().match(/[\p{L}][\p{L}'’-]{4,}/gu) ?? []).filter((w) => !/^(which|there|their|these|those|would|could|should|about|after|before|other|where|while|being|might|every|under|whose)$/.test(w))

export interface KeyPoint { text: string; block: number; auto: boolean }

/** The five points that carry the most of today's reading, in reading order. */
export function keyPoints(blocks: Block[], start: number, end: number, idx: BookIndex, blurt: string): KeyPoint[] {
  const ks = keySentences(blocks, start, end, idx)
  const picked: typeof ks = []
  const blocksUsed = new Set<number>()
  const textsUsed = new Set<string>()
  for (const k of ks) {
    if (picked.length >= 5) break
    const norm = k.text.toLowerCase().replace(/\W+/g, '')
    if (blocksUsed.has(k.block) || textsUsed.has(norm) || k.text.length > 280) continue
    blocksUsed.add(k.block); textsUsed.add(norm); picked.push(k)
  }
  const said = new Set(LONG(blurt).map((w) => w.slice(0, 5)))
  return picked.sort((a, b) => a.block - b.block).map((k) => {
    const ws = [...new Set(LONG(k.text).map((w) => w.slice(0, 5)))]
    const hit = ws.filter((w) => said.has(w)).length
    return { text: k.text, block: k.block, auto: hit >= 2 && hit / Math.max(1, ws.length) >= 0.35 }
  })
}

/* ------------------------------------------------------------------ questions */

export type StudyQ = RecallQ | { kind: 'term'; def: string; answer: string; options: string[] }

function rng(seed: number) {
  let s = seed % 2147483647
  if (s <= 0) s += 2147483646
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}
export function shuffle<T>(xs: T[], r: () => number = Math.random): T[] {
  const a = [...xs]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}

/** "Which term is this?" from a definition, with other terms of the course as wrong answers. */
export function termQuestion(t: { term: string; def: string }, others: string[], r: () => number): StudyQ | null {
  const wrong = shuffle([...new Set(others.filter((o) => o.toLowerCase() !== t.term.toLowerCase()))], r).slice(0, 3)
  if (wrong.length < 2) return null
  // hide the term if the definition repeats it
  const def = t.def.replace(new RegExp(t.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '_____')
  return { kind: 'term', def, answer: t.term, options: shuffle([t.term, ...wrong], r) }
}

/** Questions for one Study Block: up to 2 term questions, then the reading's own recall games. */
export function blockQuestions(blocks: Block[], start: number, end: number, idx: BookIndex, terms: Term[], courseTerms: string[], seed: number): StudyQ[] {
  const r = rng(seed)
  const qs: StudyQ[] = []
  for (const t of shuffle(terms, r)) {
    if (qs.length >= 2) break
    const q = termQuestion(t, [...terms.map((x) => x.term), ...courseTerms], r)
    if (q) qs.push(q)
  }
  return [...qs, ...buildRecall(blocks, start, end, idx, seed)].slice(0, 5)
}

/** A practice-test question set across everything studied: interleaved topics and terms. */
export function testQuestions(spans: { blocks: Block[]; idx: BookIndex; start: number; end: number; topic: string }[], terms: { term: string; def: string }[], n: number, seed: number) {
  const r = rng(seed)
  const pool: { q: StudyQ; topic: string }[] = []
  spans.forEach((s, k) => buildRecall(s.blocks, s.start, s.end, s.idx, seed + k * 31).filter((q) => q.kind !== 'order').forEach((q) => pool.push({ q, topic: s.topic })))
  const names = terms.map((t) => t.term)
  shuffle(terms, r).slice(0, Math.ceil(n / 3)).forEach((t) => { const q = termQuestion(t, names, r); if (q) pool.push({ q, topic: '||Key terms' }) })
  // spread across topics: take one from each topic in turn
  const byTopic = new Map<string, { q: StudyQ; topic: string }[]>()
  shuffle(pool, r).forEach((p) => byTopic.set(p.topic, [...(byTopic.get(p.topic) ?? []), p]))
  const out: { q: StudyQ; topic: string }[] = []
  while (out.length < n && [...byTopic.values()].some((l) => l.length)) for (const l of byTopic.values()) { const p = l.shift(); if (p && out.length < n) out.push(p) }
  return shuffle(out, r)
}

/* ------------------------------------------------------------------ cards */

export function termCard(courseId: string, materialId: string, topic: number, t: Term): StudyCard {
  return { id: `t-${materialId}-${t.term.toLowerCase().replace(/\W+/g, '-')}`, courseId, materialId, topic, kind: 'term', front: t.term, back: t.def, due: addDays(dayKey(), 1), step: 0 }
}

/** A sentence to remember: a fill-the-gap card when it has a strong word, else a plain recall card. */
export function sentenceCard(id: string, courseId: string, materialId: string, topic: number, text: string, blocks: Block[] | null, idx: BookIndex | null, due: string, kind: 'gap' | 'point' = 'gap'): StudyCard {
  const rc = cardFromHighlight(materialId, id, text, blocks, idx, due)
  if (rc.kind === 'gap' && rc.answer) return { id, courseId, materialId, topic, kind, front: text, back: text, answer: rc.answer, options: rc.options, due, step: 0 }
  return { id, courseId, materialId, topic, kind: 'point', front: text, back: text, due, step: 0 }
}
export { blank }

export const dueStudyCards = (st: StudyState, courseId?: string | null) => {
  const today = dayKey()
  return st.cards.filter((c) => c.due <= today && (!courseId || c.courseId === courseId))
}

/* ------------------------------------------------------------------ state changes */

const withStudy = (s: PodiumState, fn: (st: StudyState) => StudyState): PodiumState => ({ ...s, study: fn(s.study) })

export function addCourse(s: PodiumState, c: Course): PodiumState {
  return withStudy(s, (st) => ({ ...st, introSeen: true, courses: [...st.courses, c], current: c.id }))
}
export function patchCourse(s: PodiumState, id: string, fn: (c: Course) => Course): PodiumState {
  return withStudy(s, (st) => ({ ...st, courses: st.courses.map((c) => (c.id === id ? fn(c) : c)) }))
}
export function patchMaterial(s: PodiumState, courseId: string, id: string, fn: (m: Material) => Material): PodiumState {
  return patchCourse(s, courseId, (c) => ({ ...c, materials: c.materials.map((m) => (m.id === id ? fn(m) : m)) }))
}
export function removeMaterial(s: PodiumState, courseId: string, id: string): PodiumState {
  const n = patchCourse(s, courseId, (c) => ({ ...c, materials: c.materials.filter((m) => m.id !== id) }))
  return withStudy(n, (st) => ({ ...st, cards: st.cards.filter((x) => x.materialId !== id) }))
}
export function removeCourse(s: PodiumState, id: string): PodiumState {
  return withStudy(s, (st) => {
    const courses = st.courses.filter((c) => c.id !== id)
    return { ...st, courses, cards: st.cards.filter((x) => x.courseId !== id), current: st.current === id ? courses[0]?.id ?? null : st.current }
  })
}
export function addStudyCards(st: StudyState, cards: StudyCard[]): StudyState {
  const have = new Set(st.cards.map((c) => c.id))
  return { ...st, cards: [...st.cards, ...cards.filter((c) => !have.has(c.id) && (have.add(c.id), true))] }
}

export const REVIEW_STEPS = [1, 3, 7, 14, 30, 60]
/** Right moves a card further out (but never past the exam); wrong brings it back tomorrow. */
export function gradeCard(c: StudyCard, ok: boolean, exam: string | null): StudyCard {
  const today = dayKey()
  if (!ok) return { ...c, step: 0, due: addDays(today, 1) }
  const step = Math.min(c.step + 1, REVIEW_STEPS.length - 1)
  let due = addDays(today, REVIEW_STEPS[step])
  // before an exam every card comes back at least once more in the last days
  if (exam && exam > today && due >= exam) due = addDays(exam, -1) > today ? addDays(exam, -1) : addDays(today, 1)
  return { ...c, step, due }
}

export const niceShort = (key: string) => new Date(key + 'T12:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short' })

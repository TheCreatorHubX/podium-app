import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export const BREATH_MAX = 25
const BREATH_RECHARGE_MS = 20 * 60 * 1000 // 1 Breath every 20 minutes
const STORAGE_KEY = 'podium:v1'

export type DayMark = 'done' | 'understudy'

export interface LessonRecord {
  bestAccuracy: number
  times: number
  gold?: boolean
}

export interface TakeRecord {
  id: string
  at: number
  prompt: string
  seconds: number
  wpm: number
  fillers: number
  hedges: number
  clarity: number
  delivery: number
  structure: number | null
  presence: number | null
  rehearsal?: string
  /** Recorded without a transcript, so word counts mean nothing. */
  noText?: boolean
}

export interface CueProgress {
  day: string
  xp: number
  lessons: number
  speakSeconds: number
  claimed: boolean
}

export interface ChessState {
  introSeen: boolean
  startRating: number | null
  goal: number
  ratings: { day: string; rating: number }[]
  spotterBest: number
  spotterRuns: number
  daily: Record<string, boolean>
  games: { played: number; won: number; drawn: number; lost: number }
  /** Where they said they are when they joined the chess wing. */
  level: 'new' | 'casual' | 'rated' | null
  /** Podium rating from rated games against Ayọ̀. null until the first one. */
  elo: number | null
  eloGames: number
}

export type Wing = 'stage' | 'chess' | 'reading'

import type { ReadingState } from '../reading/types'
import { initialStudy, type StudyState } from '../study/types'
import { initialShelf, type ShelfState } from '../shelf/types'
export const initialReading: ReadingState = { introSeen: false, pace: 10, books: [], review: [], secondsByDay: {}, wordsByDay: {}, reviewedDay: null, font: 19, serif: true }

export interface PodiumState {
  onboarded: boolean
  name: string
  goal: string
  dailyGoalXp: number
  streakTarget: number
  theme: 'dark' | 'light'
  xp: number
  stars: number
  breath: number
  breathUpdatedAt: number
  streak: number
  lastStreakDay: string | null
  days: Record<string, DayMark>
  understudies: number
  freezeFreeRun: number
  xpByDay: Record<string, number>
  lessons: Record<string, LessonRecord>
  takes: TakeRecord[]
  cues: CueProgress
  personalBests: { fewestFillersPerMin: number | null; longestTakeSecs: number }
  chess: ChessState
  reading: ReadingState
  study: StudyState
  /** Your Lessons: HTML lessons added as files */
  shelf: ShelfState
  focus: Wing
}

export function dayKey(d = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function addDays(key: string, n: number): string {
  const [y, m, d] = key.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  date.setDate(date.getDate() + n)
  return dayKey(date)
}

function freshCues(): CueProgress {
  return { day: dayKey(), xp: 0, lessons: 0, speakSeconds: 0, claimed: false }
}

const initial: PodiumState = {
  onboarded: false,
  name: '',
  goal: '',
  dailyGoalXp: 20,
  streakTarget: 7,
  theme: 'dark',
  xp: 0,
  stars: 100,
  breath: BREATH_MAX,
  breathUpdatedAt: Date.now(),
  streak: 0,
  lastStreakDay: null,
  days: {},
  understudies: 1,
  freezeFreeRun: 0,
  xpByDay: {},
  lessons: {},
  takes: [],
  cues: freshCues(),
  personalBests: { fewestFillersPerMin: null, longestTakeSecs: 0 },
  chess: { introSeen: false, startRating: null, goal: 0, ratings: [], spotterBest: 0, spotterRuns: 0, daily: {}, games: { played: 0, won: 0, drawn: 0, lost: 0 }, level: null, elo: null, eloGames: 0 },
  reading: initialReading,
  study: initialStudy,
  shelf: initialShelf,
  focus: 'stage',
}

function load(): PodiumState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initial
    const saved = JSON.parse(raw)
    return { ...initial, ...saved, chess: { ...initial.chess, ...(saved.chess ?? {}) }, reading: { ...initialReading, ...(saved.reading ?? {}) }, study: { ...initialStudy, ...(saved.study ?? {}) }, shelf: { ...initialShelf, ...(saved.shelf ?? {}) } }
  } catch {
    return initial
  }
}

/** Bring the state up to today: recharge Breath, reset daily cues, apply Understudies or break the streak. */
export function reconcile(s: PodiumState, now = Date.now()): PodiumState {
  const next = { ...s, days: { ...s.days } }
  // Breath recharge
  if (next.breath < BREATH_MAX) {
    const gained = Math.floor((now - next.breathUpdatedAt) / BREATH_RECHARGE_MS)
    if (gained > 0) {
      next.breath = Math.min(BREATH_MAX, next.breath + gained)
      next.breathUpdatedAt = next.breath >= BREATH_MAX ? now : next.breathUpdatedAt + gained * BREATH_RECHARGE_MS
    }
  } else {
    next.breathUpdatedAt = now
  }
  const today = dayKey(new Date(now))
  if (next.cues.day !== today) next.cues = freshCues()
  // Streak: every missed day between lastStreakDay and yesterday needs an Understudy
  if (next.lastStreakDay && next.streak > 0) {
    let cursor = addDays(next.lastStreakDay, 1)
    const yesterday = addDays(today, -1)
    while (cursor <= yesterday) {
      if (next.understudies > 0) {
        next.understudies -= 1
        next.days[cursor] = 'understudy'
        next.lastStreakDay = cursor
        next.freezeFreeRun = 0
      } else {
        next.streak = 0
        next.freezeFreeRun = 0
        break
      }
      cursor = addDays(cursor, 1)
    }
  }
  return next
}

export const STREAK_MILESTONES = [3, 7, 14, 30, 50, 100, 150, 200, 365]

export interface LessonResult {
  lessonId: string
  xp: number
  accuracy: number
  seconds: number
  correct: number
  total: number
  speakSeconds: number
  streakExtended: boolean
  newStreak: number
  milestone: number | null
  gold: boolean
  fillerNote?: string
}

interface Ctx {
  state: PodiumState
  update: (fn: (s: PodiumState) => PodiumState) => void
  spendBreath: () => boolean
  refundBreath: (n: number) => void
  finishLesson: (r: Omit<LessonResult, 'streakExtended' | 'newStreak' | 'milestone'>) => LessonResult
  addTake: (t: TakeRecord) => { streakExtended: boolean; newStreak: number; milestone: number | null }
  claimCues: () => void
  /** XP from practice outside a lesson (Daily Position, Structure Spotter). Counts toward the streak. */
  practice: (xp: number, change?: (s: PodiumState) => PodiumState) => { streakExtended: boolean; newStreak: number; milestone: number | null }
  reset: () => void
}

const StoreContext = createContext<Ctx | null>(null)

function creditDay(s: PodiumState, xp: number, lessons: number, speakSeconds: number) {
  const today = dayKey()
  const alreadyToday = s.lastStreakDay === today
  const next: PodiumState = {
    ...s,
    xp: s.xp + xp,
    xpByDay: { ...s.xpByDay, [today]: (s.xpByDay[today] ?? 0) + xp },
    cues: {
      ...s.cues,
      xp: s.cues.xp + xp,
      lessons: s.cues.lessons + lessons,
      speakSeconds: s.cues.speakSeconds + speakSeconds,
    },
  }
  let milestone: number | null = null
  if (!alreadyToday) {
    next.streak = s.streak + 1
    next.lastStreakDay = today
    next.days = { ...s.days, [today]: 'done' }
    next.freezeFreeRun = s.freezeFreeRun + 1
    if (STREAK_MILESTONES.includes(next.streak)) {
      milestone = next.streak
      next.stars += 20
      next.understudies = Math.min(2, next.understudies + 1)
    }
  }
  return { next, streakExtended: !alreadyToday, milestone }
}

import { track } from './cloud'

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PodiumState>(() => reconcile(load()))

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    document.documentElement.dataset.theme = state.theme
  }, [state])

  useEffect(() => {
    const t = setInterval(() => setState((s) => reconcile(s)), 60_000)
    return () => clearInterval(t)
  }, [])

  const update = useCallback((fn: (s: PodiumState) => PodiumState) => setState(fn), [])

  const value = useMemo<Ctx>(() => ({
    state,
    update,
    spendBreath: () => {
      if (state.breath <= 0) { track('out_of_breath'); return false }
      setState((s) => ({ ...s, breath: Math.max(0, s.breath - 1), breathUpdatedAt: s.breath >= BREATH_MAX ? Date.now() : s.breathUpdatedAt }))
      return true
    },
    refundBreath: (n) => setState((s) => ({ ...s, breath: Math.min(BREATH_MAX, s.breath + n) })),
    finishLesson: (r) => {
      const { next, streakExtended, milestone } = creditDay(state, r.xp, 1, r.speakSeconds)
      const prev = state.lessons[r.lessonId]
      next.lessons = {
        ...state.lessons,
        [r.lessonId]: {
          bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, r.accuracy),
          times: (prev?.times ?? 0) + 1,
          gold: prev?.gold || r.gold,
        },
      }
      setState(next)
      track('lesson_complete', { lessonId: r.lessonId, accuracy: r.accuracy, seconds: r.seconds, xp: r.xp, correct: r.correct, total: r.total, speakSeconds: r.speakSeconds, repeat: !!prev })
      return { ...r, streakExtended, newStreak: next.streak, milestone }
    },
    addTake: (t) => {
      const xp = 15 + Math.round(t.seconds / 10)
      const { next, streakExtended, milestone } = creditDay(state, xp, 0, t.seconds)
      const perMin = t.fillers / Math.max(t.seconds / 60, 0.25)
      const pb = next.personalBests
      next.personalBests = {
        fewestFillersPerMin: t.seconds >= 30 && !t.noText && (pb.fewestFillersPerMin === null || perMin < pb.fewestFillersPerMin) ? perMin : pb.fewestFillersPerMin,
        longestTakeSecs: Math.max(pb.longestTakeSecs, t.seconds),
      }
      next.takes = [t, ...state.takes].slice(0, 50)
      setState(next)
      track('take_saved', { seconds: t.seconds, ...(t.noText ? {} : { wpm: t.wpm, fillers: t.fillers, hedges: t.hedges, clarity: t.clarity, delivery: t.delivery }), structure: t.structure, presence: t.presence, rehearsal: t.rehearsal ?? null })
      return { streakExtended, newStreak: next.streak, milestone }
    },
    practice: (xp, change) => {
      const { next, streakExtended, milestone } = creditDay(change ? change(state) : state, xp, 0, 0)
      setState(next)
      return { streakExtended, newStreak: next.streak, milestone }
    },
    claimCues: () => { track('cues_claimed'); return setState((s) => ({ ...s, stars: s.stars + 25, cues: { ...s.cues, claimed: true } })) },
    reset: () => { localStorage.removeItem(STORAGE_KEY); setState({ ...initial, breathUpdatedAt: Date.now(), cues: freshCues() }) },
  }), [state, update])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore(): Ctx {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore outside StoreProvider')
  return ctx
}

export function dailyCues(s: PodiumState) {
  if (s.focus === 'reading') {
    const today = dayKey()
    const r = s.reading ?? initialReading
    const sat = r.books.reduce((n, b) => n + b.sittings.filter((x) => x.day === today).length, 0)
      + (s.study?.courses ?? []).reduce((n, c) => n + c.materials.reduce((k, m) => k + m.sessions.filter((x) => x.day === today).length, 0), 0)
      + (s.shelf?.files ?? []).reduce((n, f) => n + f.sittings.filter((x) => x.day === today).length, 0)
    return [
      { id: 'xp', label: `Earn ${s.dailyGoalXp} XP`, value: s.cues.xp, target: s.dailyGoalXp },
      { id: 'sitting', label: 'Finish a Sitting, Study Block or lesson', value: sat, target: 1 },
      { id: 'minutes', label: `Read for ${r.pace} minutes`, value: Math.floor(((r.secondsByDay[today] ?? 0) + (s.study?.secondsByDay[today] ?? 0) + (s.shelf?.secondsByDay[today] ?? 0)) / 60), target: r.pace, unit: 'm' },
    ] as { id: string; label: string; value: number; target: number; unit?: string }[]
  }
  const third = s.focus === 'chess'
    ? { id: 'daily', label: 'Solve Today’s Position', value: s.chess.daily[dayKey()] ? 1 : 0, target: 1 }
    : { id: 'speak', label: 'Speak for 2 minutes', value: Math.round(s.cues.speakSeconds), target: 120, unit: 's' }
  return [
    { id: 'xp', label: `Earn ${s.dailyGoalXp} XP`, value: s.cues.xp, target: s.dailyGoalXp },
    { id: 'lessons', label: 'Finish 2 lessons', value: s.cues.lessons, target: 2 },
    third,
  ] as { id: string; label: string; value: number; target: number; unit?: string }[]
}

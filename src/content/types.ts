import type { CharacterId } from '../components/Characters'

export type Exercise =
  | { type: 'learn'; title: string; body: string; example?: string; character: CharacterId }
  | { type: 'choice'; prompt: string; options: string[]; answer: number; explain: string; character?: CharacterId }
  | { type: 'match'; prompt: string; pairs: [string, string][] }
  | { type: 'order'; prompt: string; items: string[]; explain: string }
  | { type: 'speak-line'; prompt: string; line: string; character: CharacterId; tip?: string }
  | { type: 'speak-open'; prompt: string; topic: string; seconds: number; think: number; checklist: string[]; character: CharacterId }
  | { type: 'write'; mode: 'cut' | 'hedge' | 'free'; prompt: string; start?: string; maxWords?: number; minWords?: number; model: string; character: CharacterId }
  | { type: 'breathe'; prompt: string; cycles: number }
  | { type: 'camera'; prompt: string; instruction: string; seconds: number; checklist: string[]; character: CharacterId }
  | { type: 'speak-pace'; prompt: string; passage: string; min: number; max: number; character: CharacterId }

export interface Lesson {
  id: string
  title: string
  exercises: Exercise[]
}

export interface Scene {
  id: string
  number: number
  title: string
  summary: string
  lessons: Lesson[]
}

export interface Act {
  id: string
  number: number
  title: string
  source: string
  scenes: Scene[]
  rehearsal?: { prompt: string; seconds: number }
}

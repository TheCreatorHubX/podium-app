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
  // Chess wing. A position is a FEN, or a line of moves played from the start.
  | { type: 'c-learn'; title: string; body: string; pos?: Pos; character?: CharacterId }
  | { type: 'c-tap'; prompt: string; pos: Pos; answer: string[]; explain: string; any?: boolean; character?: CharacterId }
  | { type: 'c-choice'; prompt: string; pos?: Pos; options: string[]; answer: number; explain: string; optionArrows?: string[]; character?: CharacterId }
  | { type: 'c-move'; prompt: string; pos: Pos; solution: string[]; alts?: string[]; explain: string; character?: CharacterId }

export interface Pos {
  fen?: string
  line?: string
  flip?: boolean
  /** "d4 e6:bad c5:good" (default tone is key/amber) */
  marks?: string
  /** "d4d5 f3e5:good" */
  arrows?: string
}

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
  /** Chess wing: pawns-only diagram of the structure */
  skeleton?: string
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

// The steps of an edit, in the order the person meets them. Each one ends with something for them to approve.
import { listen } from './brain'
import { loudness, makeCut, SPEED, type Cut } from './cut'
import { changeCut, firstLook, makePlan, makeScene, readNotes, type Plan } from './direct'
import { keep, type Project } from './project'
import { film, findSpeaker, type PlacedScene } from './reel'
import type { Progress } from './scene'
import { buildSound, cleanSound, RATE, readSound, toWav, type Hit } from './sound'

export interface Open { project: Project; file: Blob; sound: Float32Array }
export const LONGEST = 180

/** Listens to a new video and comes back with two questions and a first cut. */
export async function begin(file: File, onProgress: Progress, signal: AbortSignal): Promise<Open> {
  onProgress('Opening your video')
  const raw = await readSound(file, signal)
  if (raw.length > LONGEST * RATE) throw new Error(`That video is ${Math.ceil(raw.length / RATE / 60)} minutes long. For now, choose one under 3 minutes.`)
  onProgress('Loading the sound cleaner. The first time uses about 10 MB of data')
  const sound = await cleanSound(raw, onProgress, signal)
  onProgress('Listening to what you say')
  const heard = await listen(toWav(sound), signal)
  onProgress('Finding the stumbles and the big idea')
  const look = await firstLook(heard, signal)
  look.fixes.forEach((f) => { heard[f.word].text = f.text })
  const project: Project = {
    name: file.name, step: 'questions', heard, look, answers: [], extra: '', drops: look.drops, scenes: [], todo: {},
    settings: { captions: true, sounds: 1, zoom: 1 },
  }
  await Promise.all([keep('file', file), keep('sound', sound), keep('project', project)])
  return { project, file, sound }
}

let quiet: { of: Float32Array; loud: Float32Array } | undefined
export function cutOf({ project, sound }: Open): Cut {
  if (quiet?.of !== sound) quiet = { of: sound, loud: loudness(sound, RATE) }
  return makeCut(project.heard, project.drops, quiet.loud)
}

export async function roughCut(o: Open, view: HTMLCanvasElement, onProgress: Progress, signal: AbortSignal) {
  const cut = cutOf(o)
  onProgress('Tightening the sound')
  return film({ file: o.file, cut, sound: await buildSound(o.sound, cut.pieces, [], 0, signal), secs: cut.secs }, view, onProgress, signal)
}

export async function askForCut({ project }: Open, request: string, onProgress: Progress, signal: AbortSignal) {
  onProgress('Changing the cut')
  return changeCut(project.heard, project.drops, request, signal)
}

export async function planIt(o: Open, onProgress: Progress, signal: AbortSignal, request?: string) {
  const cut = cutOf(o), { look, answers, extra, plan } = o.project
  onProgress(request ? 'Changing the plan' : 'Planning the animation')
  const answered = [...look.questions.map((q, i) => `${q.ask} ${answers[i] || 'You decide.'}`), extra && `They also said: ${extra}`].filter(Boolean).join('\n')
  return makePlan(cut.words, cut.secs, look.about, answered, signal, request && plan ? { plan, request } : undefined)
}

/** Gives every planned scene its exact place in the finished video. */
export function placed(plan: Plan, cut: Cut): Omit<PlacedScene, 'code'>[] {
  return plan.beats.map((b, i) => {
    const from = i === 0 && b.first === 0 ? 0 : Math.max(0, cut.words[b.first].from - 0.15)
    const next = plan.beats[i + 1]
    const limit = next ? cut.words[next.first].from - 0.15 : cut.secs
    let to = Math.min(cut.words[b.last].to + 0.4, limit)
    if (limit - to < 0.8) to = limit
    const cues = cut.words.slice(b.first, b.last + 1).map((w) => ({ word: w.text, at: +(w.from - from).toFixed(2) }))
    return { full: b.kind === 'full', from, to, secs: to - from, cues }
  })
}

/** The opening ends where a scene does, between 9 and 15 seconds in. */
export function opening(plan: Plan, cut: Cut) {
  const spots = placed(plan, cut)
  const end = spots.map((s) => s.to).filter((t) => t >= 9 && t <= 15).at(-1) ?? Math.min(14, cut.secs)
  const secs = cut.secs - end < 2 ? cut.secs : end
  return { secs, count: spots.filter((s) => s.from < secs - 0.1).length }
}

/** Draws every scene that is missing or has a change waiting, two at a time, saving each as it lands. */
export async function drawScenes(o: Open, count: number, onProgress: Progress, signal: AbortSignal) {
  const { project } = o, plan = project.plan!, cut = cutOf(o), spots = placed(plan, cut)
  if (!project.layout) {
    onProgress('Finding you in the frame')
    project.layout = await findSpeaker(o.file, cut, project.settings.zoom)
  }
  const jobs = spots.slice(0, count).map((_, i) => i).filter((i) => !project.scenes[i] || project.todo[i])
  const total = jobs.length, state = new Map<number, string>()
  let done = 0
  const show = () => onProgress(`Animating: ${done} of ${total} scenes ready. ${[...state].map(([i, s]) => `Scene ${i + 1} is ${s}`).join('. ')}`, total ? done / total : 1)
  // If one scene fails, the other stops too.
  const half = new AbortController()
  const pass = () => half.abort(signal.reason)
  signal.addEventListener('abort', pass)
  const worker = async () => {
    for (let i = jobs.shift(); i !== undefined; i = jobs.shift()) {
      const n = i
      project.scenes[n] = await makeScene({
        plan, index: n, words: cut.words, scene: spots[n], layout: project.layout!, note: project.todo[n], old: project.scenes[n],
      }, (s) => { state.set(n, s); show() }, half.signal)
      delete project.todo[n]
      state.delete(n)
      done++
      show()
      await keep('project', project)
    }
  }
  try { await Promise.all([worker(), worker()]) } catch (e) { half.abort(e); throw e } finally { signal.removeEventListener('abort', pass) }
}

export async function filmIt(o: Open, count: number, secs: number, view: HTMLCanvasElement, onProgress: Progress, signal: AbortSignal) {
  const { project } = o, plan = project.plan!, cut = cutOf(o), { settings } = project
  const scenes = placed(plan, cut).slice(0, count).map((s, i) => ({ ...s, code: project.scenes[i] }))
  const hits: Hit[] = plan.beats.slice(0, count).flatMap((b, i) => [
    ...(scenes[i].full && scenes[i].from > 0.3 ? [{ at: scenes[i].from + 0.12, kind: 'whoosh' as const }] : []),
    ...b.sounds.map((s) => ({ at: cut.words[s.word].from, kind: s.kind })),
  ])
  onProgress('Mixing the sound')
  const sound = await buildSound(o.sound, cut.pieces, hits, settings.sounds, signal)
  return film({ file: o.file, cut, sound, secs, dress: { scenes, captions: settings.captions, zoom: settings.zoom, layout: project.layout! } }, view, onProgress, signal)
}

/** Reads what they asked for and marks the scenes to redraw. */
export async function takeNotes({ project }: Open, count: number, request: string, onProgress: Progress, signal: AbortSignal) {
  onProgress('Reading your notes')
  const n = await readNotes(project.plan!, count, project.settings, request, signal)
  const within = (v: number, lo: number, hi: number, or: number) => Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : or
  const zoom = within(n.zoom, 0.85, 1.3, 1)
  const todo = { ...project.todo }
  for (const s of n.scenes) if (s.scene >= 0 && s.scene < count) todo[s.scene] = s.note
  return {
    reply: n.reply, todo, settings: { captions: n.captions, sounds: within(n.sounds, 0, 1.5, 1), zoom },
    layout: zoom === project.settings.zoom ? project.layout : undefined,
  }
}

export const trimmed = ({ sound }: Open, cut: Cut) => Math.max(0, sound.length / RATE - cut.secs * SPEED)

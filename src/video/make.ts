// The steps from a spoken line to a scene that has been checked and improved.
import { askGemini, codeFrom, type Turn } from './brain'
import { brief, review } from './brief'
import { contactSheet, type Progress, type Scene } from './scene'

/** Length and rough word times for a line. The full editor will use the real times from the recording. */
export function plan(line: string): Omit<Scene, 'code'> {
  const words = line.split(/\s+/)
  return {
    line,
    secs: Math.min(10, Math.max(5, words.length / 2.7 + 2)),
    cues: words.map((word, i) => ({ word, at: +(0.3 + i / 2.7).toFixed(2) })),
  }
}

export async function inventScene(key: string, line: string, idea: string, view: HTMLCanvasElement, onProgress: Progress, signal: AbortSignal) {
  const base = plan(line)
  const first: Turn = { role: 'user', text: brief(line, idea, base.secs, base.cues) }
  const ask = async (turns: Turn[], label: string) => {
    const from = Date.now()
    const tick = setInterval(() => onProgress(`${label}, ${Math.round((Date.now() - from) / 1000)} seconds`), 1000)
    onProgress(label)
    try { return await askGemini(key, turns, signal) } finally { clearInterval(tick) }
  }

  const draft = await ask([first], 'Inventing the scene')
  const scene: Scene = { ...base, code: codeFrom(draft) }
  onProgress('Checking how it looks')
  let picture: string | undefined
  let fault: string | undefined
  try { picture = await contactSheet(scene, view) } catch (e) { fault = (e as Error).message }
  signal.throwIfAborted()

  try {
    const second = await ask([first, { role: 'model', text: draft }, { role: 'user', text: review(fault), picture }], fault ? 'Fixing the scene' : 'Looking at it and improving it')
    const better: Scene = { ...base, code: codeFrom(second) }
    onProgress('Checking how it looks')
    await contactSheet(better, view)
    return { scene: better, note: '' }
  } catch (e) {
    if (signal.aborted || fault) throw e
    return { scene, note: `The second pass did not work, so this is the first version. (${(e as Error).message})` }
  }
}

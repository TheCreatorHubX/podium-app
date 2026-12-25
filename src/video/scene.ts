// Turns the code of an animated scene into still pictures (to check it) and into a finished mp4, all on this device.
import { BufferTarget, CanvasSource, Mp4OutputFormat, Output } from 'mediabunny'
import type { Cue } from './brief'

export const FPS = 30
export interface Scene { line: string; secs: number; cues: Cue[]; code: string }
export type Progress = (stage: string, part?: number) => void

const FONTS = [['Clash', '600', 'clash-600'], ['Mont', '500', 'mont-500'], ['Mont', '700', 'mont-700']] as const
let fonts: Promise<[string, string, ArrayBuffer][]> | undefined
const loadFonts = () => fonts ??= Promise.all(FONTS.map(async ([name, weight, file]): Promise<[string, string, ArrayBuffer]> => {
  const res = await fetch(`/video/${file}.woff2`)
  if (!res.ok) throw new Error('The lettering did not load. Check your connection and try again.')
  return [name, weight, await res.arrayBuffer()]
})).catch((e) => { fonts = undefined; throw e })

interface Waiting { ok: (b: ImageBitmap) => void; no: (e: Error) => void; timer: number }

/** One scene, open in its own worker. */
class Stage {
  private worker = new Worker(new URL('./stage.worker.ts', import.meta.url), { type: 'module' })
  private waiting = new Map<number, Waiting>()
  private count = 0

  constructor() {
    this.worker.onmessage = ({ data }) => {
      const w = this.waiting.get(data.id)
      if (!w) return
      this.waiting.delete(data.id)
      clearTimeout(w.timer)
      if (data.error) w.no(new Error(data.error)); else w.ok(data.picture)
    }
    this.worker.onerror = (e) => this.close(e.message || 'the scene could not start')
  }

  static async open(s: Scene) {
    const stage = new Stage()
    try {
      await stage.send({ fonts: await loadFonts() })
      await stage.send({ code: s.code, secs: s.secs, cues: s.cues })
      return stage
    } catch (e) { stage.close(); throw e }
  }

  frame(t: number) { return this.send({ t }) }

  close(why = 'stopped') {
    this.worker.terminate()
    for (const w of this.waiting.values()) { clearTimeout(w.timer); w.no(new Error(why)) }
    this.waiting.clear()
  }

  private send(m: object) {
    return new Promise<ImageBitmap>((ok, no) => {
      const id = ++this.count
      const timer = window.setTimeout(() => this.close('one frame took too long to draw'), 15000)
      this.waiting.set(id, { ok, no, timer })
      this.worker.postMessage({ ...m, id })
    })
  }
}

/** Eight frames on one sheet, for the second look. Throws if the scene is broken. */
export async function contactSheet(s: Scene, view: HTMLCanvasElement) {
  const stage = await Stage.open(s)
  const sheet = Object.assign(document.createElement('canvas'), { width: 1440, height: 1280 })
  const x = sheet.getContext('2d')!
  const shown = view.getContext('2d')!
  try {
    for (let i = 0; i < 8; i++) {
      const b = await stage.frame(s.secs * (i + 0.5) / 8)
      x.drawImage(b, (i % 4) * 360, (i >> 2) * 640, 360, 640)
      shown.drawImage(b, 0, 0)
      b.close()
    }
  } finally { stage.close() }
  return sheet.toDataURL('image/jpeg', 0.85)
}

export async function filmScene(s: Scene, view: HTMLCanvasElement, onProgress: Progress, signal: AbortSignal) {
  const stage = await Stage.open(s)
  const target = new BufferTarget()
  const output = new Output({ format: new Mp4OutputFormat(), target })
  const source = new CanvasSource(view, { codec: 'avc', bitrate: 12e6 })
  output.addVideoTrack(source, { frameRate: FPS })
  const shown = view.getContext('2d')!
  const total = Math.round(s.secs * FPS)
  try {
    await output.start()
    for (let i = 0; i < total; i++) {
      signal.throwIfAborted()
      const b = await stage.frame(i / FPS)
      shown.drawImage(b, 0, 0)
      b.close()
      await source.add(i / FPS, 1 / FPS)
      onProgress(`Drawing it on this device, ${Math.round(i / total * 100)}%`, i / total)
    }
    await output.finalize()
  } catch (e) {
    await output.cancel().catch(() => {})
    throw e
  } finally { stage.close() }
  return new Blob([target.buffer!], { type: 'video/mp4' })
}

// Opens the code of an animated scene in its own worker and turns it into pictures, all on this device.
import type { Camera } from './stage.worker'

export const W = 1080
export const H = 1920
export const FPS = 30
export interface Cue { word: string; at: number }
/** `full` scenes fill the frame. The others put pictures behind and in front of the speaker. */
export interface Scene { code: string; full: boolean; secs: number; cues: Cue[] }
export interface Look { full?: ImageBitmap; behind?: ImageBitmap; front?: ImageBitmap; camera?: Camera }
export type Progress = (stage: string, part?: number) => void
/** Where the speaker is in the frame, so scenes can keep clear of the face. */
export interface Layout { face: { x: number; y: number; r: number }; shoulders: number }

export const canvas = (w: number, h: number) => Object.assign(document.createElement('canvas'), { width: w, height: h })
export const smooth = (a: number, b: number, x: number) => { const p = Math.min(1, Math.max(0, (x - a) / (b - a))); return p * p * (3 - 2 * p) }

const FONTS = [['Clash', '600', 'clash-600'], ['Mont', '500', 'mont-500'], ['Mont', '700', 'mont-700']] as const
let fonts: Promise<[string, string, ArrayBuffer][]> | undefined
export const loadFonts = () => fonts ??= Promise.all(FONTS.map(async ([name, weight, file]): Promise<[string, string, ArrayBuffer]> => {
  const res = await fetch(`/video/${file}.woff2`)
  if (!res.ok) throw new Error('The lettering did not load. Check your connection and try again.')
  const bytes = await res.arrayBuffer()
  document.fonts.add(await new FontFace(name, bytes, { weight }).load())
  return [name, weight, bytes]
})).catch((e) => { fonts = undefined; throw e })

export class Stage {
  private worker = new Worker(new URL('./stage.worker.ts', import.meta.url), { type: 'module' })
  private waiting = new Map<number, { ok: (l: Look) => void; no: (e: Error) => void; timer: number }>()
  private count = 0

  private constructor() {
    this.worker.onmessage = ({ data }) => {
      const w = this.waiting.get(data.id)
      if (!w) return
      this.waiting.delete(data.id)
      clearTimeout(w.timer)
      if (data.error) w.no(new Error(data.error)); else w.ok(data)
    }
    this.worker.onerror = (e) => this.close(e.message || 'the scene could not start')
  }

  static async open(s: Scene) {
    const stage = new Stage()
    try {
      await stage.send({ fonts: await loadFonts() })
      await stage.send({ code: s.code, secs: s.secs, cues: s.cues, full: s.full })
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
    return new Promise<Look>((ok, no) => {
      const id = ++this.count
      const timer = window.setTimeout(() => this.close('one frame took too long to draw'), 15000)
      this.waiting.set(id, { ok, no, timer })
      this.worker.postMessage({ ...m, id })
    })
  }
}

export const wipe = (l: Look) => { l.full?.close(); l.behind?.close(); l.front?.close() }

/** Eight frames on one sheet, so the AI can see its own work. Throws if the scene is broken or far too slow.
 *  The speaker is drawn as a plain grey shape: pictures of the person are never sent. */
export async function contactSheet(s: Scene, at: Layout) {
  const stage = await Stage.open(s)
  const sheet = canvas(1440, 1280)
  const x = sheet.getContext('2d')!
  try {
    await stage.frame(0).then(wipe)
    const start = performance.now()
    for (let i = 0; i < 8; i++) {
      const look = await stage.frame(s.secs * (i + 0.5) / 8)
      x.save()
      x.translate((i % 4) * 360, (i >> 2) * 640)
      x.scale(1 / 3, 1 / 3)
      x.beginPath(); x.rect(0, 0, W, H); x.clip()
      if (look.full) x.drawImage(look.full, 0, 0)
      else {
        x.fillStyle = '#D8CBB8'; x.fillRect(0, 0, W, H)
        if (look.behind) x.drawImage(look.behind, 0, 0)
        const { zoom, x: dx, y: dy } = look.camera!, { face, shoulders } = at
        x.save()
        x.translate(face.x + dx, face.y + dy); x.scale(zoom, zoom); x.translate(-face.x, -face.y)
        x.fillStyle = '#6F7278'
        x.beginPath(); x.ellipse(face.x, face.y, face.r * 0.8, face.r, 0, 0, 7); x.fill()
        x.beginPath(); x.roundRect(face.x - shoulders / 2, face.y + face.r * 1.25, shoulders, H * 1.5, 160); x.fill()
        x.fillRect(face.x - face.r * 0.4, face.y, face.r * 0.8, face.r * 1.6)
        x.restore()
        if (look.front) x.drawImage(look.front, 0, 0)
      }
      x.restore()
      wipe(look)
    }
    const each = (performance.now() - start) / 8
    if (each > 900) throw new Error(`each frame takes ${Math.round(each)} ms to draw, which is far too slow; draw fewer or simpler shapes`)
  } finally { stage.close() }
  return sheet.toDataURL('image/jpeg', 0.85)
}

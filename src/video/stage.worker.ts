// Runs one animated scene away from the page, so a slow or broken scene can be stopped without freezing the app.
import * as kit from './kit'

const { W, H, ...helpers } = kit
const names = Object.keys(helpers)
const post = self.postMessage.bind(self) as (m: unknown, transfer?: Transferable[]) => void
type Paint = (ctx: OffscreenCanvasRenderingContext2D, t: number) => void
export interface Camera { zoom: number; x: number; y: number }

// Scenes only draw. Take away the ways out before any of their code runs.
for (const name of ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'WebTransport', 'indexedDB', 'caches', 'importScripts', 'Worker', 'BroadcastChannel'])
  Object.defineProperty(self, name, { value: undefined })

const PARTS = ['draw', 'behind', 'front', 'camera'] as const
let made: { draw?: Paint; behind?: Paint; front?: Paint; camera?: (t: number) => Partial<Camera> } = {}
const layers = new Map<string, OffscreenCanvas>()

function paint(name: string, how: Paint, t: number, solid: boolean) {
  let canvas = layers.get(name)
  if (!canvas) layers.set(name, canvas = new OffscreenCanvas(W, H))
  const ctx = canvas.getContext('2d')!
  canvas.width = W // clears the frame and everything the last one left set
  if (solid) { ctx.fillStyle = '#1C0203'; ctx.fillRect(0, 0, W, H) }
  how(ctx, t)
  return canvas.transferToImageBitmap()
}

const num = (v: unknown, or: number, lo: number, hi: number) => Number.isFinite(v) ? Math.min(hi, Math.max(lo, v as number)) : or

interface Ask { id: number; fonts?: [string, string, ArrayBuffer][]; code?: string; secs?: number; cues?: unknown; full?: boolean; t?: number }

self.onmessage = async ({ data: m }: MessageEvent<Ask>) => {
  try {
    if (m.fonts) {
      const set = (self as unknown as { fonts: FontFaceSet }).fonts
      for (const [name, weight, bytes] of m.fonts) set.add(await new FontFace(name, bytes, { weight }).load())
      return post({ id: m.id })
    }
    if (m.code) {
      const back = PARTS.map((p) => `${p}:typeof ${p}==='function'?${p}:undefined`).join(',')
      made = new Function('W', 'H', 'D', 'CUES', ...names, `"use strict";${m.code}\n;return {${back}};`)(W, H, m.secs, m.cues, ...Object.values(helpers))
      if (m.full ? !made.draw : !made.behind && !made.front) throw new Error(m.full ? 'function draw(ctx, t) is missing' : 'function behind(ctx, t) and function front(ctx, t) are missing')
      return post({ id: m.id })
    }
    const t = m.t!
    if (made.draw) { const full = paint('full', made.draw, t, true); return post({ id: m.id, full }, [full]) }
    const behind = made.behind && paint('behind', made.behind, t, false)
    const front = made.front && paint('front', made.front, t, false)
    const c = made.camera?.(t) ?? {}
    const camera: Camera = { zoom: num(c.zoom, 1, 0.92, 1.7), x: num(c.x, 0, -300, 300), y: num(c.y, 0, -300, 300) }
    post({ id: m.id, behind, front, camera }, [behind, front].filter((b) => !!b))
  } catch (e) {
    post({ id: m.id, error: String((e as Error)?.message ?? e) })
  }
}

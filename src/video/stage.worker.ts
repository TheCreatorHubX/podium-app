// Runs one animated scene away from the page, so a slow or broken scene can be stopped without freezing the app.
import * as kit from './kit'

const { W, H, ...helpers } = kit
const names = Object.keys(helpers)
const post = self.postMessage.bind(self) as (m: unknown, transfer?: Transferable[]) => void
let canvas: OffscreenCanvas
let ctx: OffscreenCanvasRenderingContext2D
let draw: (ctx: OffscreenCanvasRenderingContext2D, t: number) => void

interface Ask { id: number; fonts?: [string, string, ArrayBuffer][]; code?: string; secs?: number; cues?: unknown; t?: number }

self.onmessage = async ({ data: m }: MessageEvent<Ask>) => {
  try {
    if (m.fonts) {
      const set = (self as unknown as { fonts: FontFaceSet }).fonts
      for (const [name, weight, bytes] of m.fonts) set.add(await new FontFace(name, bytes, { weight }).load())
      canvas = new OffscreenCanvas(W, H)
      ctx = canvas.getContext('2d', { alpha: false })!
      return post({ id: m.id })
    }
    if (m.code) {
      const make = new Function('W', 'H', 'D', 'CUES', ...names, `"use strict";${m.code}\n;return draw;`)
      draw = make(W, H, m.secs, m.cues, ...Object.values(helpers))
      return post({ id: m.id })
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
    ctx.shadowBlur = 0
    ctx.fillStyle = '#1C0203'
    ctx.fillRect(0, 0, W, H)
    ctx.save()
    draw(ctx, m.t!)
    ctx.restore()
    const picture = canvas.transferToImageBitmap()
    post({ id: m.id, picture }, [picture])
  } catch (e) {
    post({ id: m.id, error: String((e as Error)?.message ?? e) })
  }
}

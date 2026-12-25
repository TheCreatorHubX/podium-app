// Edits a clip of someone talking on this device: cuts them out, puts them in the studio room,
// and places a word behind them and the rolling star in front. The clip is never uploaded.
import { ALL_FORMATS, BlobSource, BufferTarget, Conversion, Input, Mp4OutputFormat, Output, type VideoSample } from 'mediabunny'
import { FilesetResolver, ImageSegmenter } from '@mediapipe/tasks-vision'
import wasmLoaderPath from '@mediapipe/tasks-vision/vision_wasm_internal.js?url'
import wasmBinaryPath from '@mediapipe/tasks-vision/vision_wasm_internal.wasm?url'
import { H, W, star } from './kit'
import type { Progress } from './scene'

const LIMIT = 10
const MASK = 256
const drawStar = star as (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rot: number) => void
const canvas = (w: number, h: number) => Object.assign(document.createElement('canvas'), { width: w, height: h })
const smooth = (a: number, b: number, x: number) => { const p = Math.min(1, Math.max(0, (x - a) / (b - a))); return p * p * (3 - 2 * p) }

interface Tools { cutter: ImageSegmenter; ranOn: string; room: HTMLImageElement }
let tools: Promise<Tools> | undefined

async function load(): Promise<Tools> {
  const room = new Image()
  room.src = '/video/room.jpg'
  const [model] = await Promise.all([
    fetch('/video/person-v1.tflite').then((r) => { if (!r.ok) throw new Error('The cutout tool did not load.'); return r.arrayBuffer() }),
    room.decode(),
    new FontFace('Clash', 'url(/video/clash-600.woff2)', { weight: '600' }).load().then((f) => document.fonts.add(f)),
  ])
  const files = { ...await FilesetResolver.forVisionTasks(''), wasmLoaderPath, wasmBinaryPath }
  const open = async (delegate: 'GPU' | 'CPU') => {
    const cutter = await ImageSegmenter.createFromOptions(files, {
      baseOptions: { modelAssetBuffer: new Uint8Array(model.slice(0)), delegate },
      runningMode: 'VIDEO', outputConfidenceMasks: true, outputCategoryMask: false,
    })
    // Some phones accept the graphics chip and then fail on the first frame, so try one now.
    const probe = canvas(MASK, MASK)
    probe.getContext('2d')!.drawImage(room, 0, 0, MASK, MASK)
    cutter.segmentForVideo(probe, 1, (r) => { r.confidenceMasks!.at(-1)!.getAsFloat32Array() })
    return cutter
  }
  try { return { cutter: await open('GPU'), ranOn: 'graphics chip', room } }
  catch { return { cutter: await open('CPU'), ranOn: 'main processor', room } }
}

let clock = 1 // the cutter needs times that only ever go up, across clips too

export async function editClip(file: File, word: string, onProgress: Progress, signal: AbortSignal) {
  onProgress('Loading the tools. The first time uses about 15 MB of data')
  tools ??= load().catch((e) => { tools = undefined; throw e })
  const { cutter, ranOn, room } = await tools
  signal.throwIfAborted()

  using input = new Input({ formats: ALL_FORMATS, source: new BlobSource(file) })
  const track = await input.getPrimaryVideoTrack()
  if (!track) throw new Error('I could not find a picture in that file.')
  const secs = Math.min(LIMIT, await input.computeDuration())

  const small = canvas(MASK, MASK), sx = small.getContext('2d', { willReadFrequently: true })!
  const mask = canvas(MASK, MASK), mx = mask.getContext('2d')!
  const person = canvas(W, H), px = person.getContext('2d')!
  const out = canvas(W, H), ox = out.getContext('2d', { alpha: false })!
  const start = clock + 1
  let soft: Float32Array | undefined
  let alpha: ImageData

  const process = (sample: VideoSample) => {
    const t = sample.timestamp
    sample.draw(sx, 0, 0, MASK, MASK)
    clock = Math.max(clock + 1, start + Math.round(t * 1000))
    cutter.segmentForVideo(small, clock, (r) => {
      const m = r.confidenceMasks!.at(-1)!
      const v = m.getAsFloat32Array()
      if (!soft) { soft = Float32Array.from(v); mask.width = m.width; mask.height = m.height; alpha = new ImageData(m.width, m.height) }
      for (let i = 0; i < v.length; i++) { soft[i] = soft[i] * 0.35 + v[i] * 0.65; alpha.data[i * 4 + 3] = 255 * smooth(0.3, 0.75, soft[i]) }
      mx.putImageData(alpha, 0, 0)
    })
    const vw = sample.displayWidth, vh = sample.displayHeight
    const k = Math.max(W / vw, H / vh) * 1.35 * (1 + 0.05 * Math.min(1, t / LIMIT))
    const w = vw * k, h = vh * k, x = (W - w) / 2, y = (H - h) * 0.72
    px.globalCompositeOperation = 'copy'
    sample.draw(px, x, y, w, h)
    px.globalCompositeOperation = 'destination-in'
    px.imageSmoothingQuality = 'high'
    px.drawImage(mask, x, y, w, h)

    const z = 1.25 + 0.05 * t / LIMIT
    ox.drawImage(room, (W - W * z) / 2, (H - H * z) * 0.25, W * z, H * z)
    const p = 1 - Math.pow(1 - Math.min(1, Math.max(0, (t - 0.4) / 0.8)), 4)
    if (p > 0 && word) {
      ox.font = '600 330px Clash'
      ox.font = `600 ${330 * Math.min(1, 960 / ox.measureText(word).width)}px Clash`
      ox.textAlign = 'center'
      ox.globalAlpha = p
      ox.fillStyle = '#FCB040'
      ox.fillText(word, W / 2, 560 + 120 * (1 - p))
      ox.globalAlpha = 1
    }
    ox.drawImage(person, 0, 0)
    drawStar(ox, 70, H - 150, 250, t * 0.7)
    return out
  }

  const target = new BufferTarget()
  const job = await Conversion.init({
    input, output: new Output({ format: new Mp4OutputFormat(), target }), trim: { start: 0, end: secs },
    video: { codec: 'avc', bitrate: 9e6, frameRate: 30, forceTranscode: true, processedWidth: W, processedHeight: H, process },
  })
  if (!job.isValid) throw new Error(`This phone could not open the clip (${job.discardedTracks.map((d) => d.reason).join(', ')}).`)
  const lostSound = job.discardedTracks.some((d) => d.track.type === 'audio')
  job.onProgress = (p) => onProgress(`Editing on this device, ${Math.round(p * 100)}%`, p)
  const stop = () => void job.cancel()
  signal.addEventListener('abort', stop)
  try { await job.execute() } finally { signal.removeEventListener('abort', stop) }
  return { video: new Blob([target.buffer!], { type: 'video/mp4' }), secs, ranOn, lostSound, size: `${track.displayWidth} x ${track.displayHeight}` }
}

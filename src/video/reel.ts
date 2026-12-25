// Films the video on this device: the cut footage, the person cut out and set in the studio room, the scenes, captions and sound.
import { ALL_FORMATS, AudioSample, AudioSampleSource, BlobSource, BufferTarget, canEncodeAudio, CanvasSource, Input, Mp4OutputFormat, Output, VideoSampleSink, type VideoSample } from 'mediabunny'
import { FilesetResolver, ImageSegmenter } from '@mediapipe/tasks-vision'
import wasmLoaderPath from '@mediapipe/tasks-vision/vision_wasm_internal.js?url'
import wasmBinaryPath from '@mediapipe/tasks-vision/vision_wasm_internal.wasm?url'
import type { Word } from './brain'
import { sourceTime, type Cut } from './cut'
import { star } from './kit'
import { canvas, FPS, H, loadFonts, smooth, Stage, W, wipe, type Layout, type Look, type Progress, type Scene } from './scene'
import { RATE } from './sound'
import type { Camera } from './stage.worker'

const MASK = 256
const drawStar = star as (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rot: number) => void

export interface PlacedScene extends Scene { from: number; to: number }
export interface Film {
  file: Blob; cut: Cut; sound: Float32Array
  /** Left out for the rough cut, which shows the plain footage at a small size. */
  dress?: { scenes: PlacedScene[]; captions: boolean; zoom: number; layout: Layout }
  secs: number
}

interface Tools { cutter: ImageSegmenter; room: HTMLImageElement }
let tools: Promise<Tools> | undefined

async function load(): Promise<Tools> {
  const room = new Image()
  room.src = '/video/room.jpg'
  const [model] = await Promise.all([
    fetch('/video/person-v1.tflite').then((r) => { if (!r.ok) throw new Error('The cutout tool did not load.'); return r.arrayBuffer() }),
    room.decode(),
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
  try { return { cutter: await open('GPU'), room } } catch { return { cutter: await open('CPU'), room } }
}

let lastTick = 1 // the cutter needs times that only ever go up, across videos too

/** Averages each point with its neighbours, which rounds off the jagged edge the small mask leaves. */
function soften(m: Float32Array, wide: number) {
  for (const step of [1, wide]) {
    const from = m.slice()
    for (let i = step; i < m.length - step; i++) m[i] = (from[i - step] + 2 * from[i] + from[i + step]) / 4
  }
  return m
}

/** Finds the person in a frame. Keeps a little of the previous frame so the edge does not flicker. */
function finder(cutter: ImageSegmenter) {
  const small = canvas(MASK, MASK), sx = small.getContext('2d', { willReadFrequently: true })!
  let soft: Float32Array = new Float32Array(0)
  let wide = MASK
  return {
    find(sample: VideoSample, fresh: boolean) {
      sample.draw(sx, 0, 0, MASK, MASK)
      cutter.segmentForVideo(small, lastTick += 33, (r) => {
        const m = r.confidenceMasks!.at(-1)!, v = soften(soften(m.getAsFloat32Array().slice(), m.width), m.width)
        if (fresh || soft.length !== v.length) soft = v
        else for (let i = 0; i < v.length; i++) soft[i] = soft[i] * 0.35 + v[i] * 0.65
        wide = m.width
      })
      return { soft, wide, tall: soft.length / wide }
    },
  }
}

const BASE = 1.3
/** Where the footage sits in the frame for a given zoom. */
function place(sample: VideoSample, zoom: number, headTop = 0.24) {
  const k = Math.max(W / sample.displayWidth, H / sample.displayHeight) * zoom
  const w = sample.displayWidth * k, h = sample.displayHeight * k
  return { w, h, x: (W - w) / 2, y: Math.min(0, Math.max(H - h, 400 - headTop * h)) }
}

/** Finds the speaker's face and shoulders in the finished framing. */
export async function findSpeaker(file: Blob, cut: Cut, zoom: number): Promise<Layout & { headTop: number }> {
  const { cutter } = await (tools ??= load().catch((e) => { tools = undefined; throw e }))
  using input = new Input({ formats: ALL_FORMATS, source: new BlobSource(file) })
  const track = await input.getPrimaryVideoTrack()
  if (!track) throw new Error('I could not find a picture in that file.')
  const seen: { top: number; mid: number; wide: number; layout: Layout }[] = []
  for (let i = 0; i < 5; i++) {
    const sample = await new VideoSampleSink(track).getSample(sourceTime(cut.pieces, cut.secs * (i + 0.5) / 5))
    if (!sample) continue
    const { soft, wide, tall } = finder(cutter).find(sample, true)
    const row = (y: number) => { let n = 0, sum = 0; for (let x = 0; x < wide; x++) if (soft[y * wide + x] > 0.5) { n++; sum += x } return { n, mid: sum / Math.max(1, n) } }
    let top = 0
    while (top < tall - 1 && row(top).n < wide * 0.04) top++
    if (top < tall * 0.8) {
      // The head is roughly as tall as 1.35 times its width a little way down from the top.
      const p = place(sample, BASE * zoom, top / tall)
      let head = row(Math.min(tall - 1, top + Math.round(tall * 0.05)))
      for (let y = top; y < Math.min(tall, top + tall * 0.12); y++) { const r = row(y); if (r.n > head.n) head = r }
      const r = Math.min(260, Math.max(110, head.n / wide * p.w * 0.68))
      const body = row(Math.min(tall - 1, Math.round(top + (r * 3.6 / p.h) * tall)))
      seen.push({ top: top / tall, mid: head.mid / wide, wide: r, layout: {
        face: { x: Math.round(p.x + head.mid / wide * p.w), y: Math.round(p.y + top / tall * p.h + r), r: Math.round(r) },
        shoulders: Math.round(Math.min(W * 1.3, body.n / wide * p.w)),
      } })
    }
    sample.close()
  }
  if (!seen.length) throw new Error('I could not find you in that video. Try one where your head and shoulders are clear.')
  const mid = seen.sort((a, b) => a.top - b.top)[seen.length >> 1]
  return { ...mid.layout, headTop: mid.top }
}

/** Up to three words at a time, broken where the speaker pauses. */
export function captionLines(words: Word[]) {
  const lines: Word[][] = []
  for (const w of words) {
    const line = lines.at(-1), last = line?.at(-1)
    const long = line && [...line, w].map((x) => x.text).join(' ').length > 20
    if (!line || !last || line.length === 3 || long || w.from - last.to > 0.35 || /[.,!?;:]$/.test(last.text)) lines.push([w])
    else line.push(w)
  }
  return lines
}

function drawCaption(ctx: CanvasRenderingContext2D, lines: Word[][], t: number) {
  const i = lines.findLastIndex((l) => l[0].from <= t + 0.05)
  const line = lines[i]
  if (!line || t > Math.min(line.at(-1)!.to + 0.5, lines[i + 1]?.[0].from ?? Infinity)) return
  const p = smooth(-0.04, 0.1, t + 0.05 - line[0].from)
  const now = line.findLastIndex((w) => w.from <= t + 0.05)
  const text = line.map((w) => w.text.replace(/[.,;:]+$/, ''))
  ctx.save()
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  let size = 68
  ctx.font = `700 ${size}px Mont`
  const wide = ctx.measureText(text.join(' ')).width
  if (wide > 900) { size *= 900 / wide; ctx.font = `700 ${size}px Mont` }
  let x = (W - ctx.measureText(text.join(' ')).width) / 2
  const y = 1215 + 18 * (1 - p)
  ctx.globalAlpha = p
  text.forEach((word, n) => {
    ctx.strokeStyle = 'rgba(28,2,3,.72)'
    ctx.lineWidth = 14
    ctx.strokeText(word, x, y)
    ctx.fillStyle = n === now ? '#FCB040' : '#FFF4E6'
    ctx.fillText(word, x, y)
    x += ctx.measureText(word + ' ').width
  })
  ctx.restore()
}

const OPEN = 0.36 // how long a full scene takes to open out of the star, or close back into it
const STAR = { x: 70, y: H - 150 }

export async function film({ file, cut, sound, dress, secs }: Film, view: HTMLCanvasElement, onProgress: Progress, signal: AbortSignal) {
  const wide = dress ? W : W / 2, tall = dress ? H : H / 2
  view.width = wide; view.height = tall
  const out = view.getContext('2d', { alpha: false })!
  out.imageSmoothingQuality = 'high'
  if (dress) { onProgress('Loading the studio'); await loadFonts() }
  const kit = dress && await (tools ??= load().catch((e) => { tools = undefined; throw e }))
  const look = kit && finder(kit.cutter)
  signal.throwIfAborted()

  using input = new Input({ formats: ALL_FORMATS, source: new BlobSource(file) })
  const track = await input.getPrimaryVideoTrack()
  if (!track) throw new Error('I could not find a picture in that file.')

  const target = new BufferTarget()
  const output = new Output({ format: new Mp4OutputFormat(), target })
  const picture = new CanvasSource(view, { codec: 'avc', bitrate: dress ? 8e6 : 1.8e6 })
  output.addVideoTrack(picture, { frameRate: FPS })
  if (!await canEncodeAudio('aac', { numberOfChannels: 1, sampleRate: RATE })) (await import('@mediabunny/aac-encoder')).registerAacEncoder()
  const voice = new AudioSampleSource({ codec: 'aac', bitrate: 160000 })
  output.addAudioTrack(voice)

  const total = Math.max(1, Math.floor(secs * FPS))
  const scenes = dress?.scenes ?? []
  const sceneAt = (t: number) => scenes.find((s) => t >= s.from && t < s.to)
  // While a full scene covers the frame, the footage is not needed at all, which saves most of the work.
  const covered = (t: number) => { const s = sceneAt(t); return !!s?.full && t > s.from + OPEN && t < s.to - OPEN }
  const shown = Array.from({ length: total }, (_, i) => i / FPS).filter((t) => !covered(t))
  const frames = new VideoSampleSink(track).samplesAtTimestamps(shown.map((t) => sourceTime(cut.pieces, t)))

  const mask = canvas(MASK, MASK), mx = mask.getContext('2d')!
  const person = canvas(W, H), px = person.getContext('2d')!
  px.imageSmoothingQuality = 'high'
  let alpha = new ImageData(1, 1)
  const lines = dress?.captions ? captionLines(cut.words) : []
  const head = dress && (dress.layout as Layout & { headTop?: number }).headTop

  const drawSpeaker = (sample: VideoSample, t: number, layer: Look | undefined, jumped: boolean) => {
    const { room } = kit!, { layout } = dress!
    const { soft, wide: mw, tall: mt } = look!.find(sample, jumped)
    if (alpha.width !== mw) { mask.width = mw; mask.height = mt; alpha = new ImageData(mw, mt) }
    for (let i = 0; i < soft.length; i++) alpha.data[i * 4 + 3] = 255 * smooth(0.42, 0.82, soft[i])
    mx.putImageData(alpha, 0, 0)

    const p = place(sample, BASE * dress!.zoom, head)
    px.globalCompositeOperation = 'copy'
    sample.draw(px, p.x, p.y, p.w, p.h)
    px.globalCompositeOperation = 'soft-light' // the same picture over itself lifts flat footage
    px.globalAlpha = 0.4
    sample.draw(px, p.x, p.y, p.w, p.h)
    px.globalAlpha = 1
    const lamp = px.createLinearGradient(0, 0, W, H)
    lamp.addColorStop(0, 'rgba(255,214,160,.30)'); lamp.addColorStop(1, 'rgba(90,20,10,.22)')
    px.fillStyle = lamp
    px.fillRect(0, 0, W, H)
    px.globalCompositeOperation = 'destination-in'
    px.drawImage(mask, p.x, p.y, p.w, p.h)
    px.globalCompositeOperation = 'source-over'

    // Every new piece starts a slow push of its own, so the picture is never still.
    const n = cut.pieces.findLastIndex((x) => x.at <= t), since = t - (cut.pieces[n]?.at ?? 0)
    const cam: Camera = layer?.camera ?? { zoom: (n % 2 ? 1.05 : 1) + 0.05 * Math.min(1, since / 6), x: 0, y: 0 }
    const { face } = layout
    const deep = 1 + (cam.zoom - 1) * 0.55, z = 1.25 * deep
    out.drawImage(room, (W - W * z) / 2 + cam.x * 0.5, Math.min(0, (H - H * z) * 0.25 + cam.y * 0.5), W * z, H * z)
    if (layer?.behind) out.drawImage(layer.behind, 0, 0)
    out.save()
    out.translate(face.x + cam.x, face.y + cam.y); out.scale(cam.zoom, cam.zoom); out.translate(-face.x, -face.y)
    out.drawImage(person, 0, 0)
    out.restore()
    drawStar(out, STAR.x, STAR.y, 250, t * 0.7)
    if (layer?.front) out.drawImage(layer.front, 0, 0)
    drawCaption(out, lines, t)
  }

  let stage: { of: PlacedScene; on: Stage } | undefined
  let before = -1
  try {
    await output.start()
    const heard = new AudioSample({ data: sound.slice(0, Math.round(secs * RATE)), format: 'f32', numberOfChannels: 1, sampleRate: RATE, timestamp: 0 })
    try { await voice.add(heard) } finally { heard.close() }
    voice.close()
    for (let i = 0; i < total; i++) {
      signal.throwIfAborted()
      const t = i / FPS, scene = sceneAt(t)
      if (stage && stage.of !== scene) { stage.on.close(); stage = undefined }
      if (scene) stage ??= { of: scene, on: await Stage.open(scene) }
      const layer = scene && await stage!.on.frame(t - scene.from)
      if (!covered(t)) {
        const { value: sample } = await frames.next()
        if (sample) {
          if (dress) drawSpeaker(sample, t, layer?.full ? undefined : layer, i !== before + 1)
          else { const p = place(sample, 1, 0); sample.draw(out, p.x / 2, (H - p.h) / 4, p.w / 2, p.h / 2) }
          sample.close()
        }
        before = i
      }
      if (layer?.full && scene) {
        const p = Math.min(smooth(0, OPEN, t - scene.from + 1 / FPS), scene.to >= cut.secs - 0.05 ? 1 : smooth(0, OPEN, scene.to - t))
        if (p >= 1) out.drawImage(layer.full, 0, 0)
        else {
          out.save()
          out.beginPath(); out.arc(STAR.x, STAR.y, 2150 * p * p, 0, 7)
          out.save(); out.clip(); out.drawImage(layer.full, 0, 0); out.restore()
          out.lineWidth = 26; out.strokeStyle = '#FCB040'; out.stroke()
          out.restore()
        }
      }
      if (layer) wipe(layer)
      await picture.add(t, 1 / FPS)
      if (i % 5 === 0) onProgress(`${dress ? 'Filming' : 'Putting the cut together'}, ${Math.round(i / total * 100)}%`, i / total)
    }
    onProgress('Finishing the file', 1)
    await output.finalize()
  } catch (e) {
    await output.cancel().catch(() => {})
    throw e
  } finally {
    stage?.on.close()
    await frames.return()
  }
  return new Blob([target.buffer!], { type: 'video/mp4' })
}

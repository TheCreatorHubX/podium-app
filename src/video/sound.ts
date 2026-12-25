// Everything about the sound of the video. It all happens on this device.
import { ALL_FORMATS, AudioBufferSink, BlobSource, BufferTarget, Conversion, Input, Mp4OutputFormat, Output } from 'mediabunny'
import type { Piece } from './cut'
import cleanerPath from './denoise/df_bg.wasm?url'
import type { Progress } from './scene'

export const RATE = 48000
export interface Hit { at: number; kind: 'whoosh' | 'hit' | 'tick' | 'rise' | 'chime' }

/** The sound of the clip as one channel, lined up with the picture. */
export async function readSound(file: Blob, signal: AbortSignal) {
  using input = new Input({ formats: ALL_FORMATS, source: new BlobSource(file) })
  const track = await input.getPrimaryAudioTrack()
  if (!track) throw new Error('That video has no sound, so there is nothing to edit around.')
  const secs = await input.computeDuration()
  if (await track.canDecode()) {
    const out = new Float32Array(Math.ceil(secs * RATE))
    for await (const { buffer, timestamp } of new AudioBufferSink(track).buffers()) {
      signal.throwIfAborted()
      mixInto(out, buffer.sampleRate === RATE ? buffer : await resample(buffer), timestamp)
    }
    return out
  }
  // Older iPhones cannot decode sound piece by piece, but they can decode a whole sound file, so make one of those first.
  const target = new BufferTarget()
  const copy = await Conversion.init({ input, output: new Output({ format: new Mp4OutputFormat(), target }), video: { discard: true } })
  if (!copy.isValid) throw new Error('This phone could not open the sound in that video.')
  await copy.execute()
  const whole = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(target.buffer!)
  const out = new Float32Array(Math.ceil(secs * RATE))
  mixInto(out, whole, Math.max(0, await track.getFirstTimestamp()))
  return out
}

function mixInto(out: Float32Array, buffer: AudioBuffer, at: number) {
  const start = Math.round(at * RATE)
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const from = buffer.getChannelData(c)
    for (let i = Math.max(0, -start); i < from.length && start + i < out.length; i++) out[start + i] += from[i] / buffer.numberOfChannels
  }
}

function resample(buffer: AudioBuffer) {
  const ctx = new OfflineAudioContext(buffer.numberOfChannels, Math.round(buffer.duration * RATE), RATE)
  const node = new AudioBufferSourceNode(ctx, { buffer })
  node.connect(ctx.destination)
  node.start()
  return ctx.startRendering()
}

function work(ask: object, signal: AbortSignal, onPart?: (p: number) => void) {
  return new Promise<Float32Array>((ok, no) => {
    const worker = new Worker(new URL('./sound.worker.ts', import.meta.url), { type: 'module' })
    const end = (f: () => void) => { worker.terminate(); signal.removeEventListener('abort', stop); f() }
    const stop = () => end(() => no(signal.reason))
    signal.addEventListener('abort', stop)
    worker.onmessage = ({ data }) => {
      if (data.part !== undefined) onPart?.(data.part)
      else end(() => data.error ? no(new Error(data.error)) : ok(data.done))
    }
    worker.onerror = (e) => end(() => no(new Error(e.message || 'The sound tools could not start.')))
    worker.postMessage(ask)
  })
}

export const cleanSound = (sound: Float32Array, onProgress: Progress, signal: AbortSignal) =>
  work({ sound, wasm: new URL(cleanerPath, location.href).href, model: new URL('/video/denoise-3.bin', location.href).href }, signal,
    (p) => onProgress(`Cleaning the sound, ${Math.round(p * 100)}%`, p))

/** The voice for the finished video: cut, 1.1 times the speed, even and loud enough, with any sound effects under it. */
export const buildSound = (sound: Float32Array, pieces: Piece[], hits: Hit[], volume: number, signal: AbortSignal) =>
  work({ sound, pieces, hits, volume }, signal)

/** A small file of the sound for the listening step. */
export function toWav(sound: Float32Array) {
  const step = 3, n = Math.floor(sound.length / step) // 48 kHz down to 16 kHz
  const bytes = new DataView(new ArrayBuffer(44 + n * 2))
  const put = (at: number, s: string) => [...s].forEach((c, i) => bytes.setUint8(at + i, c.charCodeAt(0)))
  put(0, 'RIFF'); bytes.setUint32(4, 36 + n * 2, true); put(8, 'WAVEfmt '); bytes.setUint32(16, 16, true)
  bytes.setUint16(20, 1, true); bytes.setUint16(22, 1, true); bytes.setUint32(24, 16000, true); bytes.setUint32(28, 32000, true)
  bytes.setUint16(32, 2, true); bytes.setUint16(34, 16, true); put(36, 'data'); bytes.setUint32(40, n * 2, true)
  for (let i = 0; i < n; i++) {
    const v = (sound[i * step] + sound[i * step + 1] + sound[i * step + 2]) / 3
    bytes.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v)) * 32767, true)
  }
  return new Blob([bytes], { type: 'audio/wav' })
}

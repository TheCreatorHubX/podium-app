// Tiny synthesized sounds so the draft needs no audio files.
let ctx: AudioContext | null = null
const ac = () => (ctx ??= new AudioContext())

export function chime() {
  try {
    const c = ac()
    ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      const o = c.createOscillator(); const g = c.createGain()
      o.type = 'triangle'; o.frequency.value = f
      const t = c.currentTime + i * 0.09
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.12, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + 0.5)
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.55)
    })
  } catch { /* sound is optional */ }
}

/** A short burst of synthesized applause: many tiny filtered noise claps. */
export function applause(seconds = 2.2) {
  try {
    const c = ac()
    const len = Math.floor(c.sampleRate * seconds)
    const buf = c.createBuffer(1, len, c.sampleRate)
    const d = buf.getChannelData(0)
    for (let k = 0; k < 260; k++) {
      const start = Math.floor(Math.random() * (len - 2000))
      const amp = 0.25 + Math.random() * 0.5
      for (let i = 0; i < 900; i++) d[start + i] += (Math.random() * 2 - 1) * amp * Math.exp(-i / 140)
    }
    for (let i = 0; i < len; i++) d[i] *= Math.min(1, i / (len * 0.15), (len - i) / (len * 0.35))
    const src = c.createBufferSource(); src.buffer = buf
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 0.6
    const g = c.createGain(); g.gain.value = 0.35
    src.connect(f).connect(g).connect(c.destination); src.start()
  } catch { /* sound is optional */ }
}

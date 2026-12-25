import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CloseIcon } from '../components/Icons'
import { isIOS } from '../lib/device'
import { brief } from '../video/brief'
import { codeFrom, savedKey, saveKey } from '../video/brain'
import { editClip } from '../video/clip'
import { EXAMPLE } from '../video/example'
import { inventScene, plan } from '../video/make'
import { contactSheet, filmScene, type Progress, type Scene } from '../video/scene'

type Fact = [string, string]
interface Result { title: string; url: string; file: File; facts: Fact[]; note?: string }
type Job = (onProgress: Progress, signal: AbortSignal) => Promise<{ title: string; video: Blob; facts: Fact[]; note?: string }>

const canEdit = 'VideoEncoder' in window && 'VideoDecoder' in window && typeof OffscreenCanvas !== 'undefined'
const mb = (b: Blob) => `${(b.size / 1e6).toFixed(1)} MB`
const since = (from: number) => `${Math.max(1, Math.round((performance.now() - from) / 1000))} seconds`

export default function VideoRoom() {
  const nav = useNavigate()
  const [tab, setTab] = useState<'clip' | 'scene'>('clip')
  const [busy, setBusy] = useState<{ stage: string; part?: number } | null>(null)
  const [fail, setFail] = useState('')
  const [result, setResult] = useState<Result | null>(null)
  const [saved, setSaved] = useState('')

  const [clip, setClip] = useState<File | null>(null)
  const [word, setWord] = useState('Clarity')
  const [line, setLine] = useState("If you don't prepare your endnotes, your message ends before you do")
  const [idea, setIdea] = useState('')
  const [key, setKey] = useState(savedKey)
  const [byHand, setByHand] = useState(false)
  const [pasted, setPasted] = useState('')
  const [copied, setCopied] = useState('')

  const view = useRef<HTMLCanvasElement>(null)
  const stop = useRef<AbortController | null>(null)
  const top = useRef<HTMLDivElement>(null)
  useEffect(() => () => stop.current?.abort(), [])
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url) }, [result])

  const run = async (job: Job) => {
    const ctl = stop.current = new AbortController()
    setFail(''); setResult(null); setSaved(''); setBusy({ stage: 'Getting ready' })
    top.current?.scrollIntoView({ block: 'start' })
    let lock: WakeLockSentinel | undefined
    try { lock = await navigator.wakeLock?.request('screen') } catch { /* the page still asks them to keep the screen on */ }
    try {
      const { title, video, facts, note } = await job((stage, part) => { if (!ctl.signal.aborted) setBusy({ stage, part }) }, ctl.signal)
      if (ctl.signal.aborted) return
      setResult({ title, facts, note, url: URL.createObjectURL(video), file: new File([video], 'podium-video.mp4', { type: 'video/mp4' }) })
    } catch (e) {
      if (!ctl.signal.aborted) setFail((e as Error)?.message || 'Something went wrong.')
    } finally {
      void lock?.release()
      if (stop.current === ctl) setBusy(null)
    }
  }

  const doClip = () => clip && run(async (on, signal) => {
    const from = performance.now()
    const r = await editClip(clip, word.trim(), on, signal)
    const took = (performance.now() - from) / 1000
    return {
      title: 'Your clip, edited on this device', video: r.video,
      facts: [['Your clip', r.size], ['Edited', `${r.secs.toFixed(1)} seconds`], ['Time taken', since(from)],
        ['A 60-second video would take about', `${(took / r.secs).toFixed(1)} min`], ['Cutout ran on the', r.ranOn], ['Finished size', mb(r.video)]],
      note: r.lostSound ? 'The sound could not be carried over on this device.' : undefined,
    }
  })

  const doScene = (title: string, get: (on: Progress, signal: AbortSignal) => Promise<{ scene: Scene; note?: string }>) => run(async (on, signal) => {
    const from = performance.now()
    const { scene, note } = await get(on, signal)
    const designed = since(from)
    const drawing = performance.now()
    const video = await filmScene(scene, view.current!, on, signal)
    return {
      title, video, note,
      facts: [['Length', `${scene.secs.toFixed(1)} seconds`], ...(scene.code === EXAMPLE.code ? [] : [['Designing it', designed] as Fact]), ['Drawing the video', since(drawing)], ['Finished size', mb(video)]],
    }
  })
  const example = () => doScene('The example scene', async () => ({ scene: { ...EXAMPLE, cues: [] } }))
  const invent = () => { saveKey(key.trim()); void doScene('Your new scene', (on, signal) => inventScene(key.trim(), line.trim(), idea.trim(), view.current!, on, signal)) }
  const drawPasted = () => doScene('Your new scene', async (on) => {
    const scene: Scene = { ...plan(line.trim()), code: codeFrom(pasted) }
    on('Checking the scene')
    try { await contactSheet(scene, view.current!) } catch (e) { throw new Error(`That scene has a fault. Tell Claude: "${(e as Error).message}", then paste its new answer.`, { cause: e }) }
    return { scene }
  })

  const copy = async (what: string, text: string) => {
    try { await navigator.clipboard.writeText(text); setCopied(what) } catch { setCopied('failed') }
  }
  const copyBrief = () => { const p = plan(line.trim()); void copy('brief', brief(p.line, idea.trim(), p.secs, p.cues)) }

  const save = async () => {
    if (!result) return
    if (isIOS && navigator.canShare?.({ files: [result.file] })) {
      try { await navigator.share({ files: [result.file] }) } catch (e) { if ((e as Error).name !== 'AbortError') setSaved('Your phone could not save it. Press and hold the video instead.') }
      return
    }
    Object.assign(document.createElement('a'), { href: result.url, download: result.file.name }).click()
    setSaved('Saved to your downloads')
  }

  return (
    <div className="screen video-room" ref={top}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
        <div>
          <h1 className="display" style={{ fontSize: 32 }}>Video Room</h1>
          <p className="muted small" style={{ margin: '6px 0 0' }}>You’ve learned it and practised it. Now post it. This is a first test, and your video stays on your phone.</p>
        </div>
        <button onClick={() => { stop.current?.abort(); nav('/me') }} aria-label="Close the Video Room" style={{ width: 44, height: 44, flex: 'none', background: 'none', border: 0 }}><CloseIcon /></button>
      </div>

      {!canEdit && (
        <div className="card" role="alert">
          <strong>This browser can’t make video</strong>
          <p className="small" style={{ margin: '6px 0 0' }}>{isIOS ? 'On iPhone this needs iOS 16.4 or later. Look in Settings, General, Software Update, then open this page again.' : 'Update Chrome, then open this page again.'}</p>
          <p className="muted small" style={{ margin: '6px 0 0', overflowWrap: 'anywhere' }}>{navigator.userAgent}</p>
        </div>
      )}

      <div className="card" hidden={!busy}>
        <h2 className="display" style={{ fontSize: 22 }} role="status">{busy?.stage}</h2>
        <progress max={1} value={busy?.part} aria-label="Progress" />
        <canvas ref={view} width={1080} height={1920} hidden={tab !== 'scene'} />
        <p className="muted small" style={{ margin: 0 }}>Keep Podium open and your screen on.</p>
        <button className="btn ghost" onClick={() => { stop.current?.abort(); setBusy(null) }}>Stop</button>
      </div>

      {fail && <div className="card" role="alert" style={{ borderColor: 'var(--red)' }}><strong>It stopped</strong><p className="small" style={{ margin: '6px 0 0', overflowWrap: 'anywhere' }}>{fail}</p></div>}

      {result && (
        <div className="card">
          <h2 className="display" style={{ fontSize: 22 }}>{result.title}</h2>
          <video src={result.url} controls playsInline loop />
          <button className="btn" onClick={() => void save()}>Save the video</button>
          {saved && <p className="small" role="status" style={{ margin: 0 }}>{saved}</p>}
          <dl>{result.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          {result.note && <p className="small" style={{ margin: 0 }}>{result.note}</p>}
          <button className="link-btn" onClick={() => void copy('facts', [result.title, ...result.facts.map((f) => f.join(': ')), result.note ?? '', navigator.userAgent].filter(Boolean).join('\n'))}>{copied === 'facts' ? 'Copied' : 'Copy these numbers'}</button>
        </div>
      )}

      {!busy && canEdit && (
        <>
          <div className="tabs" role="tablist" aria-label="Video tests" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <button role="tab" aria-selected={tab === 'clip'} onClick={() => setTab('clip')}>Edit my clip</button>
            <button role="tab" aria-selected={tab === 'scene'} onClick={() => setTab('scene')}>New animation</button>
          </div>

          {tab === 'clip' && (
            <>
              <p style={{ margin: 0 }}>Puts you in your studio room, with a word behind you and your star. It uses the first 10 seconds.</p>
              <label className="btn ghost pick">
                <span>{clip ? clip.name : 'Choose a video of you talking'}</span>
                <input type="file" accept="video/*" onChange={(e) => setClip(e.target.files?.[0] ?? null)} />
              </label>
              <label className="ask">The word behind you<input type="text" value={word} maxLength={14} onChange={(e) => setWord(e.target.value)} /></label>
              <button className="btn" disabled={!clip} onClick={() => void doClip()}>Edit it</button>
            </>
          )}

          {tab === 'scene' && (
            <>
              <button className="btn ghost" onClick={() => void example()}>Draw the example</button>
              <p className="muted small" style={{ margin: 0 }}>The example needs no key. Start here to see if your phone can draw a full scene.</p>
              <label className="ask">Something you’d say in a video<textarea rows={3} maxLength={180} value={line} onChange={(e) => setLine(e.target.value)} /></label>
              <label className="ask">Your idea for the picture (optional)<textarea rows={2} maxLength={240} value={idea} onChange={(e) => setIdea(e.target.value)} /></label>

              {!byHand && (
                <>
                  <label className="ask">Your free Gemini key<input type="password" autoComplete="off" value={key} onChange={(e) => setKey(e.target.value)} /></label>
                  <p className="muted small" style={{ margin: 0 }}>Get one at <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">Google AI Studio</a>. It stays on this device. On the free level, Google may use the words you type here, and pictures of the animation, to improve its products. Your videos are not sent.</p>
                  <button className="btn" disabled={!line.trim() || !key.trim()} onClick={invent}>Make a new animation</button>
                  <button className="link-btn" onClick={() => setByHand(true)}>Use my Claude app instead</button>
                </>
              )}
              {byHand && (
                <>
                  <p style={{ margin: 0 }}>Copy the brief, send it to Claude in a new chat, then paste the whole answer here.</p>
                  <button className="btn ghost" disabled={!line.trim()} onClick={copyBrief}>{copied === 'brief' ? 'Copied' : 'Copy the brief'}</button>
                  <label className="ask">Claude’s answer<textarea rows={5} value={pasted} onChange={(e) => setPasted(e.target.value)} spellCheck={false} /></label>
                  <button className="btn" disabled={!pasted.trim() || !line.trim()} onClick={() => void drawPasted()}>Draw it</button>
                  <button className="link-btn" onClick={() => setByHand(false)}>Use a Gemini key instead</button>
                </>
              )}
              {copied === 'failed' && <p className="small" role="status" style={{ margin: 0 }}>Your phone did not allow copying.</p>}
            </>
          )}
        </>
      )}
    </div>
  )
}

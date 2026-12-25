import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { CloseIcon } from '../components/Icons'
import { isIOS } from '../lib/device'
import { checkKey, savedKey, saveKey } from '../video/brain'
import { clock } from '../video/cut'
import { askForCut, begin, cutOf, drawScenes, filmIt, opening, placed, planIt, roughCut, takeNotes, trimmed, type Open } from '../video/edit'
import { forget, keep, kept, type Project, type Step } from '../video/project'
import type { Progress } from '../video/scene'

type Job = (onProgress: Progress, signal: AbortSignal) => Promise<void>
interface Shown { url: string; blob: Blob }

const canEdit = 'VideoEncoder' in window && 'VideoDecoder' in window && typeof OffscreenCanvas !== 'undefined'
const STEPS: [Step, string][] = [['questions', 'Talk'], ['cut', 'Cut'], ['plan', 'Plan'], ['opening', 'Opening'], ['final', 'Finish']]

export default function VideoRoom() {
  const nav = useNavigate()
  const [connected, setConnected] = useState(() => !!savedKey())
  const [open, setOpen] = useState<Open | null>(null)
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState<{ stage: string; part?: number } | null>(null)
  const [fail, setFail] = useState<{ text: string; again: () => void } | null>(null)
  const [shown, setShown] = useState<Shown | null>(null)
  const view = useRef<HTMLCanvasElement>(null)
  const stop = useRef<AbortController | null>(null)
  const top = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let here = true
    void (async () => {
      const [project, file, sound, preview] = await Promise.all([kept('project'), kept('file'), kept('sound'), kept('preview')])
      if (!here) return
      if (project && file && sound) {
        setOpen({ project, file, sound })
        if (preview) setShown({ blob: preview, url: URL.createObjectURL(preview) })
      }
      setReady(true)
    })()
    return () => { here = false; stop.current?.abort() }
  }, [])
  useEffect(() => () => { if (shown) URL.revokeObjectURL(shown.url) }, [shown])

  const run = async (job: Job) => {
    stop.current?.abort()
    const ctl = stop.current = new AbortController()
    setFail(null); setBusy({ stage: 'Getting ready' })
    top.current?.scrollIntoView({ block: 'start' })
    let lock: WakeLockSentinel | undefined
    const stayOn = async () => { try { lock = await navigator.wakeLock?.request('screen') } catch { /* the page still asks them to keep the screen on */ } }
    const back = () => { if (document.visibilityState === 'visible') void stayOn() }
    document.addEventListener('visibilitychange', back)
    await stayOn()
    try { await job((stage, part) => { if (!ctl.signal.aborted) setBusy({ stage, part }) }, ctl.signal) } catch (e) {
      if (!ctl.signal.aborted) setFail({ text: (e as Error)?.message || 'Something went wrong.', again: () => void run(job) })
    } finally {
      document.removeEventListener('visibilitychange', back)
      void lock?.release()
      if (stop.current === ctl) setBusy(null)
    }
  }

  /** Saves a change to the project, on screen and on the phone. */
  const change = async (o: Open, next: Partial<Project>) => {
    const made = { ...o, project: { ...o.project, ...next } }
    setOpen(made)
    await keep('project', made.project)
    return made
  }
  const show = async (blob: Blob) => { setShown({ blob, url: URL.createObjectURL(blob) }); await keep('preview', blob) }

  const start = (file: File) => run(async (on, signal) => { setShown(null); setOpen(await begin(file, on, signal)) })
  const makeCutNow = (from: Open) => run(async (on, signal) => {
    const blob = await roughCut(from, view.current!, on, signal)
    await show(blob)
    await change(from, { step: 'cut' })
  })
  const fixCut = (o: Open, request: string) => run(async (on, signal) => {
    const { drops, reply } = await askForCut(o, request, on, signal)
    const next = { ...o, project: { ...o.project, drops } }
    const blob = await roughCut(next, view.current!, on, signal)
    await show(blob)
    await change(next, { reply })
  })
  const makePlanNow = (o: Open, request?: string) => run(async (on, signal) => {
    const plan = await planIt(o, on, signal, request)
    await change(o, { plan, scenes: [], todo: {}, step: 'plan', reply: undefined })
  })
  const animate = (o: Open, step: 'opening' | 'final', request?: string) => run(async (on, signal) => {
    const cut = cutOf(o), first = opening(o.project.plan!, cut)
    const whole = step === 'final' || first.secs >= cut.secs
    const count = whole ? o.project.plan!.beats.length : first.count
    const next = request ? await change(o, await takeNotes(o, count, request, on, signal)) : o
    await drawScenes(next, count, on, signal)
    const blob = await filmIt(next, count, whole ? cut.secs : first.secs, view.current!, on, signal)
    await show(blob)
    await change(next, { step: whole ? 'final' : step, reply: request ? next.project.reply : undefined })
  })
  const startOver = () => { stop.current?.abort(); void forget(); setOpen(null); setShown(null); setFail(null); setBusy(null) }

  const project = open?.project
  const at = STEPS.findIndex(([s]) => s === project?.step)

  return (
    <div className="screen video-room" ref={top}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
        <div>
          <h1 className="display" style={{ fontSize: 32 }}>Video Room</h1>
          <p className="muted small" style={{ margin: '6px 0 0' }}>You’ve learned it and practised it. Now post it.</p>
        </div>
        <button onClick={() => { stop.current?.abort(); nav('/me') }} aria-label="Close the Video Room" style={{ width: 44, height: 44, flex: 'none', background: 'none', border: 0 }}><CloseIcon /></button>
      </div>

      {project && <ol className="steps" aria-label="Where you are">{STEPS.map(([s, name], i) => <li key={s} aria-current={i === at ? 'step' : undefined} data-done={i < at || undefined}>{name}</li>)}</ol>}

      {!canEdit && (
        <div className="card" role="alert">
          <strong>This browser can’t make video</strong>
          <p className="small" style={{ margin: 0 }}>{isIOS ? 'On iPhone this needs iOS 16.4 or later. Look in Settings, General, Software Update, then open this page again.' : 'Update Chrome, then open this page again.'}</p>
          <p className="muted small" style={{ margin: 0, overflowWrap: 'anywhere' }}>{navigator.userAgent}</p>
        </div>
      )}

      <div className="card" hidden={!busy}>
        <h2 className="display" style={{ fontSize: 22 }} role="status">{busy?.stage}</h2>
        <progress max={1} value={busy?.part} aria-label="Progress" />
        <canvas ref={view} width={540} height={960} hidden={!/^(Filming|Putting|Finishing)/.test(busy?.stage ?? '')} />
        <p className="muted small" style={{ margin: 0 }}>Keep Podium open and your screen on.</p>
        <button className="btn ghost" onClick={() => { stop.current?.abort(); setBusy(null) }}>Stop</button>
      </div>

      {fail && !busy && (
        <div className="card" role="alert" style={{ borderColor: 'var(--red)' }}>
          <strong>It stopped</strong>
          <p className="small" style={{ margin: 0, overflowWrap: 'anywhere' }}>{fail.text}</p>
          <button className="btn" onClick={fail.again}>Carry on from here</button>
          {/key/.test(fail.text) && <button className="link-btn" onClick={() => { setFail(null); setConnected(false) }}>Connect my AI again</button>}
        </div>
      )}

      {canEdit && ready && !busy && !connected && <Connect onDone={() => setConnected(true)} />}
      {canEdit && ready && !busy && connected && (
        <>
          {!open && <Pick onPick={(f) => void start(f)} />}
          {open && project?.step === 'questions' && <Questions key={project.name} open={open} onDone={(answers, extra) => void change(open, { answers, extra }).then(makeCutNow)} />}
          {open && project?.step === 'cut' && (
            <Review title="Your first cut" shown={shown} reply={project.reply} yes="Approve the cut" onYes={() => void makePlanNow(open)}
              hint="Tell me what to change, like “keep the part about the cake” or “cut the first sentence”" onChange={(t) => void fixCut(open, t)}>
              <CutFacts open={open} />
            </Review>
          )}
          {open && project?.step === 'plan' && (
            <Review title="The animation plan" yes="Approve and make the opening" onYes={() => void animate(open, 'opening')}
              hint="Tell me what to change, like “make scene 2 a bridge”" onChange={(t) => void makePlanNow(open, t)}>
              <PlanCards open={open} />
            </Review>
          )}
          {open && project?.step === 'opening' && (
            <Review title="Your opening" shown={shown} reply={project.reply} yes="Approve and make the full video" onYes={() => void animate(open, 'final')}
              hint="Tell me what to change, like “bigger pictures behind me” or “quieter sounds”" onChange={(t) => void animate(open, 'opening', t)}>
              <p className="small" style={{ margin: 0 }}>These are the first seconds, fully animated. The rest will follow the same look.</p>
            </Review>
          )}
          {open && project?.step === 'final' && (
            <Review title="Your finished video" shown={shown} reply={project.reply} save
              hint="Tell me what to change" onChange={(t) => void animate(open, 'final', t)} />
          )}
          {open && <button className="link-btn" onClick={() => { if (confirm('Start a new video? This edit will be removed from your phone.')) startOver() }}>Start a new video</button>}
        </>
      )}
    </div>
  )
}

function Connect({ onDone }: { onDone: () => void }) {
  const [key, setKey] = useState('')
  const [said, setSaid] = useState('')
  const connect = async (value: string) => {
    const k = value.trim()
    if (!k) return
    setSaid('Checking')
    const before = savedKey()
    saveKey(k)
    try { await checkKey(AbortSignal.timeout(20000)); onDone() } catch (e) { saveKey(before); setSaid((e as Error).message) }
  }
  const paste = async () => {
    try { const t = await navigator.clipboard.readText(); setKey(t); await connect(t) } catch { setSaid('Press and hold in the box below, then tap Paste.') }
  }
  return (
    <div className="card">
      <h2 className="display" style={{ fontSize: 22 }}>Connect your free AI, once</h2>
      <p style={{ margin: 0 }}>Podium talks to Google’s Gemini for you in the background. It needs a key, which is like a password Google makes for you. It’s free and asks for no bank card.</p>
      <ol className="how">
        <li><a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">Open Google’s key page</a> and sign in with your Google account.</li>
        <li>Tap <strong>Create API key</strong>, then copy it.</li>
        <li>Come back here and tap the button.</li>
      </ol>
      <button className="btn" onClick={() => void paste()}>Paste my key</button>
      <label className="ask">Or type it here<input type="password" autoComplete="off" value={key} onChange={(e) => setKey(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') void connect(key) }} /></label>
      {key && <button className="btn ghost" onClick={() => void connect(key)}>Connect</button>}
      {said && <p className="small" role="status" style={{ margin: 0 }}>{said}</p>}
      <p className="muted small" style={{ margin: 0 }}>The key stays on this phone. The sound of your video, its words, and pictures of the animations go to Google. On the free level, Google may use them to improve its products. The picture of you never leaves your phone.</p>
    </div>
  )
}

function Pick({ onPick }: { onPick: (f: File) => void }) {
  return (
    <>
      <p style={{ margin: 0 }}>Choose a video of you talking. I’ll clean the sound, ask you two questions, and show you a first cut.</p>
      <label className="btn pick"><span>Choose a video</span><input type="file" accept="video/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) onPick(f) }} /></label>
      <p className="muted small" style={{ margin: 0 }}>Under 3 minutes, filmed upright, with your head and shoulders clear. You approve every step.</p>
    </>
  )
}

function Questions({ open, onDone }: { open: Open; onDone: (answers: string[], extra: string) => void }) {
  const { look } = open.project
  const [answers, setAnswers] = useState<string[]>(look.questions.map((_, i) => open.project.answers[i] ?? ''))
  const [extra, setExtra] = useState(open.project.extra)
  return (
    <>
      <p style={{ margin: 0, fontSize: 18 }}>{look.about}</p>
      {look.questions.map((q, i) => (
        <fieldset className="card choose" key={q.ask}>
          <legend>{q.ask}</legend>
          {[...q.options, 'You decide'].map((o) => (
            <label key={o}><input type="radio" name={`q${i}`} checked={answers[i] === o} onChange={() => setAnswers(answers.map((a, n) => n === i ? o : a))} />{o}</label>
          ))}
        </fieldset>
      ))}
      <label className="ask">Anything you already picture? (optional)<textarea rows={2} maxLength={600} value={extra} onChange={(e) => setExtra(e.target.value)} /></label>
      <button className="btn" onClick={() => onDone(answers, extra.trim())}>Make the first cut</button>
    </>
  )
}

function CutFacts({ open }: { open: Open }) {
  const cut = cutOf(open), { drops, heard } = open.project
  return (
    <>
      <p className="small" style={{ margin: 0 }}>{clock(cut.secs)} long, with the sound cleaned. I took out {Math.round(trimmed(open, cut))} seconds of pauses and stumbles and sped it up slightly (1.1x).</p>
      {drops.length > 0 && (
        <details><summary>The words I took out</summary>
          <ul className="how">{drops.map((d) => <li key={d.first}>“{heard.slice(d.first, d.last + 1).map((w) => w.text).join(' ')}” <span className="muted">({d.why})</span></li>)}</ul>
        </details>
      )}
    </>
  )
}

function PlanCards({ open }: { open: Open }) {
  const plan = open.project.plan!, cut = cutOf(open)
  const spots = placed(plan, cut)
  return (
    <>
      <p style={{ margin: 0, fontSize: 18 }}>{plan.idea}</p>
      <ol className="beats">{plan.beats.map((b, i) => (
        <li key={b.first}>
          <strong>Scene {i + 1}, {clock(spots[i].from)} to {clock(spots[i].to)}</strong>
          <span className="muted small">“{cut.words.slice(b.first, b.last + 1).map((w) => w.text).join(' ')}”</span>
          <span>{b.picture}</span>
          <span className="muted small">{b.kind === 'full' ? 'Fills the screen' : 'Around you'}</span>
        </li>
      ))}</ol>
    </>
  )
}

function Review({ title, shown, reply, yes, onYes, save, hint, onChange, children }: {
  title: string; shown?: Shown | null; reply?: string; yes?: string; onYes?: () => void; save?: boolean; hint: string; onChange: (text: string) => void; children?: ReactNode
}) {
  const [words, setWords] = useState('')
  const [said, setSaid] = useState('')
  const keepIt = async () => {
    if (!shown) return
    const file = new File([shown.blob], 'podium-video.mp4', { type: 'video/mp4' })
    if (isIOS && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file] }) } catch (e) { if ((e as Error).name !== 'AbortError') setSaid('Your phone could not save it. Press and hold the video instead.') }
      return
    }
    Object.assign(document.createElement('a'), { href: shown.url, download: file.name }).click()
    setSaid('Saved to your downloads')
  }
  return (
    <div className="card">
      <h2 className="display" style={{ fontSize: 22 }}>{title}</h2>
      {reply && <p style={{ margin: 0 }}>{reply}</p>}
      {shown && <video src={shown.url} controls playsInline />}
      {children}
      {yes && <button className="btn" onClick={onYes}>{yes}</button>}
      {save && <button className="btn" onClick={() => void keepIt()}>Save the video</button>}
      {said && <p className="small" role="status" style={{ margin: 0 }}>{said}</p>}
      <label className="ask">Want something different?<textarea rows={3} maxLength={600} placeholder={hint} value={words} onChange={(e) => setWords(e.target.value)} /></label>
      <button className="btn ghost" disabled={!words.trim()} onClick={() => onChange(words.trim())}>Change it</button>
    </div>
  )
}

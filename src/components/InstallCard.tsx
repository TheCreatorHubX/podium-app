import { useState } from 'react'
import { isInAppBrowser, isIOS, platform } from '../lib/device'
import { useInstall } from '../lib/install'
import { CloseIcon } from './Icons'

const HIDE_KEY = 'podium:install-hidden'

const STEPS = {
  android: ['Tap the ⋮ menu in your browser (☰ in Samsung Internet)', 'Tap “Install app” or “Add to Home screen”', 'Open Podium from its icon'],
  ios: ['Open this page in Safari and tap the Share button', 'Scroll down and tap “Add to Home Screen”, then “Add”', 'Open Podium from its icon'],
}

/** Puts Podium on the home screen: one tap where the browser allows it, short steps where it doesn't. Phones only. */
export default function InstallCard({ dismissible = false, starting = false }: { dismissible?: boolean; starting?: boolean }) {
  const { canPrompt, installed, install } = useInstall()
  const [hidden, setHidden] = useState(() => dismissible && localStorage.getItem(HIDE_KEY) === '1')
  const [open, setOpen] = useState(false)
  if (installed || hidden || platform === 'desktop') return null

  if (isInAppBrowser) {
    return (
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 6, textAlign: 'left', borderColor: 'rgba(251,176,0,.35)' }}>
        <div style={{ fontWeight: 800 }}>Open Podium in {isIOS ? 'Safari' : 'Chrome'}</div>
        <div className="small muted">You’re inside another app’s browser, where the microphone may not work. Use its menu to open this page in {isIOS ? 'Safari' : 'Chrome'}.</div>
      </div>
    )
  }

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, textAlign: 'left', borderColor: 'rgba(251,176,0,.35)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <img src="/icons/icon-192.png" alt="" width={44} height={44} style={{ borderRadius: 11 }} />
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 800 }}>Put Podium on your home screen</div>
          <div className="small muted">Full screen, works offline, one tap to open.</div>
        </div>
        {dismissible && <button aria-label="Hide this" onClick={() => { localStorage.setItem(HIDE_KEY, '1'); setHidden(true) }} style={{ background: 'none', border: 'none', padding: 8 }}><CloseIcon /></button>}
      </div>
      {isIOS && starting && <div className="small" style={{ color: 'var(--amber)' }}>Do this before you start. On iPhone the home-screen app keeps its own progress, separate from Safari.</div>}
      {isIOS && !starting && <div className="small muted">On iPhone the home-screen app starts fresh. To bring your progress, save it with an email on the Me tab first, then sign in inside the app.</div>}
      {canPrompt
        ? <button className="btn" onClick={() => void install()}>Install Podium</button>
        : open || (starting && isIOS)
          ? <ol className="small" style={{ margin: 0, paddingLeft: 20, lineHeight: 1.7 }}>{STEPS[platform].map((s) => <li key={s}>{s}</li>)}</ol>
          : <button className="btn ghost" onClick={() => setOpen(true)}>Show me how</button>}
    </div>
  )
}

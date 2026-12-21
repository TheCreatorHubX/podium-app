import { useEffect, useState } from 'react'
import { mergeReading, mergeStudy } from '../reading/cloud'
import { mergeShelf } from '../shelf/actions'
import { cloudEnabled, getUser, pullState, saveAccount, signIn, signOut } from '../lib/cloud'
import { useStore, type PodiumState } from '../lib/store'

const input = { padding: 12, borderRadius: 12, border: '2px solid var(--line)', background: 'var(--stage-3)', color: 'var(--cream)', fontSize: 15 } as const

/** Account card for the Me page: save a guest's progress to an email, or sign in on another device. */
export default function Account() {
  const { update, reset } = useStore()
  const [email, setEmail] = useState<string | null>(null)
  const [mode, setMode] = useState<'idle' | 'save' | 'signin'>('idle')
  const [form, setForm] = useState({ email: '', password: '' })
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => { if (cloudEnabled) void getUser().then((u) => setEmail(u?.email ?? null)) }, [])
  if (!cloudEnabled) return null

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setMsg(null)
    try {
      if (form.password.length < 8) throw new Error('Use a password of at least 8 characters.')
      if (mode === 'save') {
        await saveAccount(form.email.trim(), form.password)
        setEmail(form.email.trim()); setMsg('Saved. Your progress is now tied to this email.')
      } else {
        await signIn(form.email.trim(), form.password)
        const cloud = await pullState()
        if (cloud && typeof cloud === 'object') update((local) => { const c = cloud as PodiumState; return { ...c, reading: mergeReading(local.reading, c.reading), study: mergeStudy(local.study, c.study), shelf: mergeShelf(local.shelf, c.shelf) } })
        setEmail(form.email.trim()); setMsg('Signed in. Your progress is back.')
      }
      setMode('idle')
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Something went wrong. Try again.')
    } finally { setBusy(false) }
  }

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div className="eyebrow">Your account</div>
      {email ? (
        <>
          <div style={{ fontWeight: 600 }}>Signed in as {email}</div>
          <button className="link-btn" style={{ alignSelf: 'flex-start', padding: 0 }}
            onClick={async () => { if (confirm('Sign out? Progress stays in your account, and this device starts fresh.')) { await signOut(); reset(); location.href = '/welcome' } }}>Sign out</button>
        </>
      ) : mode === 'idle' ? (
        <>
          <div className="small muted">You’re playing as a guest. Add an email so you never lose your streak, and can continue on any device.</div>
          <button className="btn" onClick={() => setMode('save')}>Save my progress</button>
          <button className="link-btn" onClick={() => setMode('signin')}>I already have an account</button>
        </>
      ) : (
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="small muted">{mode === 'save' ? 'Create your account. Your current progress comes with you.' : 'Sign in. Progress on this device will be replaced by your account’s.'}</div>
          <input aria-label="Email" type="email" required autoComplete="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} style={input} />
          <input aria-label="Password" type="password" required autoComplete={mode === 'save' ? 'new-password' : 'current-password'} placeholder="Password (8+ characters)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} style={input} />
          <button className="btn" disabled={busy} type="submit">{busy ? 'One moment…' : mode === 'save' ? 'Create account' : 'Sign in'}</button>
          <button className="link-btn" type="button" onClick={() => { setMode('idle'); setMsg(null) }}>Cancel</button>
        </form>
      )}
      {msg && <div className="small" style={{ color: msg.startsWith('Saved') || msg.startsWith('Signed') ? 'var(--teal)' : '#ff8a8c' }}>{msg}</div>}
    </div>
  )
}

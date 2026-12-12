// Cloud layer (Supabase): guest accounts, optional email sign-in, progress sync and analytics events.
// Everything here is optional: if the project URL and key are not set, the app runs on this device only.
import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js'

// The anon key is public by design. Row level security in supabase/schema.sql protects the data.
const URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? 'https://chlolemikwbgejlluwhb.supabase.co'
const KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ?? 'sb_publishable_q4g7MzuQZrULuHtYdxFzWQ_wG6ZMwWw'

export const supabase: SupabaseClient | null = URL && KEY ? createClient(URL, KEY) : null
export const cloudEnabled = !!supabase

const SESSION_ID = Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
let userId: string | null = null
let ready: Promise<string | null> | null = null
const queue: { name: string; props: Record<string, unknown>; at: string }[] = []
let flushTimer: ReturnType<typeof setTimeout> | null = null

/** Sign in as a guest if there is no session yet. Resolves to the user id, or null when offline or not configured. */
export function ensureSession(): Promise<string | null> {
  if (!supabase) return Promise.resolve(null)
  if (!ready) {
    ready = (async () => {
      try {
        const { data } = await supabase.auth.getSession()
        if (data.session) { userId = data.session.user.id; return userId }
        const { data: anon, error } = await supabase.auth.signInAnonymously()
        if (error) throw error
        userId = anon.user?.id ?? null
        return userId
      } catch (e) {
        console.warn('Podium cloud: offline', e)
        ready = null
        return null
      }
    })()
  }
  return ready
}

export function currentUserId() { return userId }

/** Record an analytics event. Batched and sent every few seconds; never throws. */
export function track(name: string, props: Record<string, unknown> = {}) {
  if (!supabase) return
  queue.push({ name, props, at: new Date().toISOString() })
  if (!flushTimer) flushTimer = setTimeout(flush, 3000)
}

async function flush() {
  flushTimer = null
  if (!supabase || !queue.length) return
  const id = await ensureSession()
  if (!id) return
  const batch = queue.splice(0, queue.length)
  const { error } = await supabase.from('events').insert(batch.map((e) => ({ user_id: id, session_id: SESSION_ID, name: e.name, props: e.props, created_at: e.at })))
  if (error) { console.warn('Podium cloud: events not sent', error.message); queue.unshift(...batch.slice(-200)) }
}

if (typeof window !== 'undefined') {
  window.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') void flush() })
}

export interface ProfileSummary {
  name: string; goal: string; xp: number; stars: number; streak: number
  lessons_done: number; takes_count: number; speak_seconds: number; current_lesson: string | null
}

/** Save the profile summary and the full app state. */
export async function pushProfile(summary: ProfileSummary, state: unknown, email: string | null) {
  if (!supabase) return
  const id = await ensureSession()
  if (!id) return
  const now = new Date().toISOString()
  const row = { id, ...summary, state, last_seen_at: now, updated_at: now, ...(email ? { email } : {}) }
  const { error } = await supabase.from('profiles').upsert(row, { onConflict: 'id' })
  if (error) console.warn('Podium cloud: profile not saved', error.message)
}

export async function pullState(): Promise<unknown | null> {
  if (!supabase) return null
  const id = await ensureSession()
  if (!id) return null
  const { data } = await supabase.from('profiles').select('state').eq('id', id).maybeSingle()
  return (data?.state as unknown) ?? null
}

export async function getUser(): Promise<User | null> {
  if (!supabase) return null
  await ensureSession()
  const { data } = await supabase.auth.getUser()
  return data.user
}

/** Turn the guest account into a real one, keeping all progress. */
export async function saveAccount(email: string, password: string) {
  if (!supabase) throw new Error('Cloud is not set up yet')
  await ensureSession()
  const { error } = await supabase.auth.updateUser({ email, password })
  if (error) throw error
}

/** Sign in to an existing account (for example on a new phone). */
export async function signIn(email: string, password: string) {
  if (!supabase) throw new Error('Cloud is not set up yet')
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  userId = data.user?.id ?? null
  ready = Promise.resolve(userId)
}

export async function signOut() {
  if (!supabase) return
  await flush()
  await supabase.auth.signOut()
  userId = null
  ready = null
}

export async function amIAdmin(): Promise<boolean> {
  if (!supabase) return false
  const id = await ensureSession()
  if (!id) return false
  const { data } = await supabase.rpc('is_admin')
  return data === true
}

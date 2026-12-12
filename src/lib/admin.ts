// Admin mode. Client-side only for now: it unlocks lesson previews on this device.
// It is a soft lock (the code ships in the app), not real security; real admin
// access to user data arrives with the backend.
const KEY = 'podium:admin'
export const ADMIN_CODE = (import.meta.env.VITE_ADMIN_CODE as string | undefined) ?? 'podium-backstage'

export function isAdmin(): boolean {
  try { return localStorage.getItem(KEY) === '1' } catch { return false }
}
export function setAdmin(on: boolean) {
  try { if (on) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY) } catch { /* ignore */ }
}

import { useSyncExternalStore } from 'react'
import { isInstalled } from './device'
import { track } from './cloud'

// Chrome, Edge and Samsung Internet offer the install once, early in the page's life, so catch it before React starts.
interface InstallEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }

let offer: InstallEvent | null = null
let installed = isInstalled()
const subs = new Set<() => void>()
const changed = () => subs.forEach((f) => f())

window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer = e as InstallEvent; changed() })
window.addEventListener('appinstalled', () => { installed = true; offer = null; track('app_installed'); changed() })

const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }

export function useInstall() {
  const canPrompt = useSyncExternalStore(subscribe, () => !!offer)
  const done = useSyncExternalStore(subscribe, () => installed)
  const install = async () => {
    const e = offer
    if (!e) return
    offer = null // each offer can only be used once
    await e.prompt()
    await e.userChoice
    changed()
  }
  return { canPrompt, installed: done, install }
}

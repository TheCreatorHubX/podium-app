import { useEffect, useRef } from 'react'
import { ACTS } from '../content'
import { cloudEnabled, ensureSession, getUser, pushProfile, track } from '../lib/cloud'
import { isInstalled, platform } from '../lib/device'
import { useStore, type PodiumState } from '../lib/store'
import { stateForCloud } from '../reading/cloud'

const ORDER = ACTS.flatMap((a) => a.scenes.flatMap((s) => s.lessons.map((l) => l.id)))

export function summarise(s: PodiumState) {
  return {
    name: s.name, goal: s.goal, xp: s.xp, stars: s.stars, streak: s.streak,
    lessons_done: Object.keys(s.lessons).length,
    takes_count: s.takes.length,
    speak_seconds: s.takes.reduce((n, t) => n + t.seconds, 0),
    current_lesson: ORDER.find((id) => !s.lessons[id]) ?? 'finished',
  }
}

/** Keeps the cloud copy of this device's progress up to date. Renders nothing. */
export default function CloudSync() {
  const { state } = useStore()
  const prevOnboarded = useRef(state.onboarded)
  const prevStreak = useRef(state.streak)

  useEffect(() => {
    if (!cloudEnabled) return
    void ensureSession().then(() => track('app_open', { path: location.pathname, standalone: isInstalled(), platform, width: innerWidth }))
  }, [])

  useEffect(() => {
    if (!cloudEnabled) return
    if (!prevOnboarded.current && state.onboarded) track('onboarding_complete', { goal: state.goal, dailyGoalXp: state.dailyGoalXp })
    if (state.streak > prevStreak.current) track('streak_extended', { streak: state.streak })
    prevOnboarded.current = state.onboarded
    prevStreak.current = state.streak
    if (!state.onboarded) return
    const t = setTimeout(async () => {
      const u = await getUser()
      await pushProfile(summarise(state), stateForCloud(state), u?.email ?? null)
    }, 2500)
    return () => clearTimeout(t)
  }, [state])

  return null
}

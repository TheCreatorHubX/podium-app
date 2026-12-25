# Podium

A gamified articulation trainer for **The Podium School of Articulation**: bite-sized lessons, streaks, XP and daily goals, with speaking at the core.

The full course is in: 8 Acts and 59 Scenes built on *The Podium Effect*. Act 1 Foundations, Act 2 The Voice, Act 3 Shaping a Speech, Act 4 Presence (camera mirror drills), Act 5 The Written Word, Act 6 The MC, Act 7 Persuasion and Leadership, and Act 8 Real Rooms, which ends with the Opening Night graduation speech. Every Act closes with a recorded Rehearsal in the Mirror.

## What's in the draft

- **Onboarding**: name, goal, daily goal, streak target, then straight into lesson 1
- **The Stage Path**: every Act's Scenes as pillar nodes, plus a recorded Rehearsal
- **Lesson player** with eight exercise types: learn cards, multiple choice, match pairs, put in order, say-this-line (speech recognition), open speaking with think time and a self-check, writing (cut the clutter, kill the hedge, free text), and guided box breathing
- **The Mirror**: record a 1 to 2 minute take on camera or audio only, then review it three ways (Vinh Giang's method): **Read it** (live transcript with fillers and hedges highlighted), **Hear it** (audio only with a volume waveform), **See it** (muted video with a presence checklist). Pace, fillers, hedges, pauses and pitch range are measured in the browser; Clarity and Delivery are scored automatically, Structure and Presence by self-check
- **Curtain Call** sequence after every lesson or take: applause, star confetti, XP, accuracy and time, then the **Spotlight streak** screen, then **Daily Cues** and the prop box
- **Habit system**: streak with milestones, Understudies (streak freezes) applied automatically, Golden Spotlight for a freeze-free week, Breath (energy: tap exercises cost 1, five in a row gives one back, refills every 20 minutes; speaking is always free), Stars, personal bests, weekly XP chart
- **Dark stage theme** by default with a cream light mode, brand colours (#6C0000, #FBB000), Oswald standing in for Gondens, Montserrat for body text
- The original cast: Ọ́ratọ̀, Echo, Mrs Adaeze, The Compère, Kemi, Mr. Lawrence Esq., Zara, Uncle Heckle

Progress is saved in the browser (localStorage). Recordings never leave the device.

## Not in this draft yet

Accounts and sync, Halls (leagues), friends, the Box Office shop, a Podium certificate after Opening Night, AI grading of structure and body language (needs a backend), push notifications.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/
```

Speech-to-text uses the browser's Web Speech API, so the Read-it transcript works in **Chrome, Edge and Safari**. Microphone and camera need HTTPS (or localhost).

Android gives the microphone to either the recorder or the speech service, never both. So on Android a take catches **My words** (transcript, plus silent video) or **My voice** (recording); see `micIsExclusive` in `src/lib/recorder.ts`. iPhone and desktop catch both at once.

## Install on a phone

The same link works everywhere. Android browsers get an Install button; iPhone shows the Share, Add to Home Screen steps (`src/components/InstallCard.tsx`). On iPhone the installed app has its own storage, separate from Safari.

## Deploy

It's a static site. On Vercel or Netlify, import the repo; build command `npm run build`, output `dist`. SPA rewrites are already configured (`vercel.json`, `public/_redirects`).

## Where things live

- `src/content/act1.ts` to `act8.ts`: lesson content (edit lessons here); `src/content/index.ts` lists the Acts
- `src/components/Exercises.tsx`: exercise types
- `src/pages/Mirror.tsx`: the record-and-review studio
- `src/lib/analyze.ts`: filler, hedge, pace, pause and pitch analysis
- `src/lib/store.tsx`: XP, streak, Breath, cues

## Video Room (test)

`/video` edits a video of someone talking, on the phone itself. It is linked from Me only in admin mode, and the link opens for anyone who has it. The person approves or changes each step: two questions, first cut, animation plan, opening, full video.

- `src/video/edit.ts` holds the steps in order. `project.ts` keeps the edit in IndexedDB, so a closed tab carries on where it was.
- `brain.ts` talks to Gemini with the person's own free key, kept only in that browser. It moves to the next model when one runs out of free requests. Google gets the sound, the words and pictures of the animations, never the picture of the person. `direct.ts` holds everything it is asked.
- `cut.ts` turns word times into the cut. `sound.ts` cleans, cuts, speeds up and levels the voice. `reel.ts` cuts the speaker out, sets them in the studio room, and films the result at 1080 x 1920.
- Scenes are canvas code written for that video. They run in a worker (`stage.worker.ts`) with the helpers in `kit.js`; `example.ts` is the quality bar.
- `src/video/denoise` and `public/video/denoise-3.bin` are [DeepFilterNet 3](https://github.com/Rikorose/DeepFilterNet) (MIT or Apache 2.0), built from its `libDF` crate with the `wasm` feature minus `default-model`, `+simd128`, and wasm-bindgen 0.2.92 (`--target web`).
- Files in `public/video` are cached for good, so a new version needs a new name.
- Needs iOS 16.4 or later, or a current Chrome.

## Admin and the database

- `/admin` opens Backstage (code: set `VITE_ADMIN_CODE`, default `podium-backstage`). The Course tab previews any lesson out of order, without spending Breath or saving progress.
- Users and Analytics use Supabase. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, run `supabase/schema.sql` in the Supabase SQL Editor, turn on Authentication > Sign In / Providers > "Allow anonymous sign-ins", and turn off "Confirm email". Every visitor gets a guest account; the Me page lets them attach an email.
- Make someone an admin (SQL Editor): `update public.profiles set is_admin = true where id = (select id from auth.users where email = 'you@example.com');`
- Without those keys the app still runs fully on the device.

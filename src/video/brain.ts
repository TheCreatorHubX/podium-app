// The app's line to Google's Gemini, using the person's own free key. Everything the editor asks an AI goes through here.
// The key stays on this device: it is never put in the store that syncs, and never in this code.
const KEY = 'podium:gemini-key'
const API = 'https://generativelanguage.googleapis.com/v1beta/models/'
// Best first. Each has its own free daily allowance, so when one runs out the next one carries on.
const MODELS = ['gemini-helium', 'gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.6-flash']
const LISTENERS = ['gemini-transcribe-1', 'gemini-3.5-transcribe']

export const savedKey = () => { try { return localStorage.getItem(KEY) ?? '' } catch { return '' } }
export const saveKey = (k: string) => { try { if (k) localStorage.setItem(KEY, k); else localStorage.removeItem(KEY) } catch { /* private browsing */ } }

export interface Turn { role: 'user' | 'model'; text: string; picture?: string }
export interface Word { text: string; from: number; to: number }

interface Part { text?: string; thought?: boolean; audioTranscription?: { words?: { word?: string; startOffset?: string; endOffset?: string }[] } }
interface Answer { candidates?: { finishReason?: string; content?: { parts?: Part[] } }[]; error?: { message?: string; details?: { retryDelay?: string; violations?: { quotaId?: string }[] }[] } }

/** Fails in a way the person has to fix, so trying again or trying another model will not help. */
class KeyError extends Error {}

const pause = (ms: number, signal: AbortSignal) => new Promise<void>((ok, no) => {
  const timer = setTimeout(ok, ms)
  signal.addEventListener('abort', () => { clearTimeout(timer); no(signal.reason) }, { once: true })
})

async function send(model: string, body: object, signal: AbortSignal): Promise<Part[]> {
  for (let go = 0; ; go++) {
    let res: Response
    try {
      res = await fetch(`${API}${model}:generateContent`, {
        method: 'POST', signal, body: JSON.stringify(body),
        headers: { 'content-type': 'application/json', 'x-goog-api-key': savedKey() },
      })
    } catch (e) {
      if (signal.aborted) throw e
      if (go < 2) { await pause(3000, signal); continue }
      throw new KeyError('The connection dropped. Check your data, then carry on from here.', { cause: e })
    }
    const answer = await res.json().catch(() => null) as Answer | null
    if (res.ok) {
      const first = answer?.candidates?.[0]
      if (first?.finishReason === 'MAX_TOKENS') throw new Error('The answer came back unfinished.')
      return first?.content?.parts ?? []
    }
    const said = answer?.error?.message ?? ''
    if (res.status === 401 || res.status === 403 || /api key/i.test(said)) throw new KeyError('Google did not accept your key. Connect it again.')
    const details = answer?.error?.details ?? []
    const wholeDay = details.some((d) => d.violations?.some((v) => /perday/i.test(v.quotaId ?? '')))
    const delay = parseFloat(details.find((d) => d.retryDelay)?.retryDelay ?? '') || 15
    if (go < 2 && ((res.status === 429 && !wholeDay && delay <= 65) || res.status >= 500)) { await pause(delay * 1000 + 500, signal); continue }
    throw new Error(res.status === 429 ? 'limit' : `Gemini said no: ${said || res.status}`)
  }
}

/** Tries each model in turn, so a used-up allowance or a retired model does not stop the edit. */
async function firstThatWorks<T>(models: string[], signal: AbortSignal, get: (model: string) => Promise<T>): Promise<T> {
  const faults: string[] = []
  for (const model of models) {
    try { return await get(model) } catch (e) {
      if (signal.aborted || e instanceof KeyError) throw e
      faults.push((e as Error).message)
    }
  }
  throw new Error(faults.every((f) => f === 'limit')
    ? 'Your free AI limit for today is used up. Your work is saved here, so come back tomorrow and carry on.'
    : faults.find((f) => f !== 'limit'))
}

const textOf = (parts: Part[]) => {
  const text = parts.filter((p) => !p.thought).map((p) => p.text ?? '').join('').trim()
  if (!text) throw new Error('The AI sent back an empty answer.')
  return text
}

const bodyFor = (turns: Turn[], thinkingLevel: string, schema?: object) => ({
  contents: turns.map((t) => ({
    role: t.role,
    parts: [{ text: t.text }, ...(t.picture ? [{ inlineData: { mimeType: 'image/jpeg', data: t.picture.split(',')[1] } }] : [])],
  })),
  generationConfig: { thinkingConfig: { thinkingLevel }, maxOutputTokens: 60000, ...(schema && { responseMimeType: 'application/json', responseJsonSchema: schema }) },
})

export const askText = (turns: Turn[], signal: AbortSignal) =>
  firstThatWorks(MODELS, signal, async (m) => textOf(await send(m, bodyFor(turns, 'high'), signal)))

export const askJson = <T>(prompt: string, schema: object, signal: AbortSignal) =>
  firstThatWorks(MODELS, signal, async (m) => {
    const text = textOf(await send(m, bodyFor([{ role: 'user', text: prompt }], 'medium', schema), signal))
    try { return JSON.parse(codeFrom(text)) as T } catch (e) { throw new Error('The AI sent back an answer I could not read.', { cause: e }) }
  })

/** Every spoken word with its time, stumbles included. Sends the sound only. */
export async function listen(wav: Blob, signal: AbortSignal): Promise<Word[]> {
  const data = await new Promise<string>((ok, no) => {
    const r = new FileReader()
    r.onload = () => ok(String(r.result).split(',')[1])
    r.onerror = () => no(new Error('The sound could not be read.'))
    r.readAsDataURL(wav)
  })
  const secs = (v?: string) => parseFloat(v ?? '0') || 0
  return firstThatWorks(LISTENERS, signal, async (m) => {
    const parts = await send(m, {
      contents: [{ role: 'user', parts: [{ inlineData: { mimeType: 'audio/wav', data } }] }],
      generationConfig: { audioTranscriptionConfig: { wordTimestamp: true, mode: 'VERBATIM' } },
    }, signal)
    const words = parts.flatMap((p) => p.audioTranscription?.words ?? [])
      .map((w) => ({ text: (w.word ?? '').trim(), from: secs(w.startOffset), to: secs(w.endOffset) }))
      .filter((w) => w.text && w.to > w.from)
    if (!words.length) throw new Error('I could not hear any words in that video.')
    return words
  })
}

/** Throws if the saved key does not work. */
export async function checkKey(signal: AbortSignal) {
  const res = await fetch(`${API.slice(0, -1)}?pageSize=1`, { headers: { 'x-goog-api-key': savedKey() }, signal })
    .catch((e) => { throw new Error('Google could not be reached. Check your connection.', { cause: e }) })
  if (!res.ok) throw new Error('Google did not accept that key. Copy it again and check that all of it is there.')
}

/** The code inside an answer, with or without a code fence around it. */
export const codeFrom = (text: string) => (/```\w*\n([\s\S]*?)```/.exec(text)?.[1] ?? text).trim()

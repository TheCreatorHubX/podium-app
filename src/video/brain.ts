// Asks Google's Gemini to write a scene, using the person's own free key. The key stays on this device:
// it is never put in the store that syncs, and never in this code.
const KEY = 'podium:gemini-key'
const MODEL = 'gemini-3.8-flash'

export const savedKey = () => { try { return localStorage.getItem(KEY) ?? '' } catch { return '' } }
export const saveKey = (k: string) => { try { if (k) localStorage.setItem(KEY, k); else localStorage.removeItem(KEY) } catch { /* private browsing */ } }

export interface Turn { role: 'user' | 'model'; text: string; picture?: string }

export async function askGemini(key: string, turns: Turn[], signal: AbortSignal): Promise<string> {
  let res: Response
  try {
    res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST', signal,
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: turns.map((t) => ({
          role: t.role,
          parts: [{ text: t.text }, ...(t.picture ? [{ inlineData: { mimeType: 'image/jpeg', data: t.picture.split(',')[1] } }] : [])],
        })),
        generationConfig: { thinkingConfig: { thinkingLevel: 'high' }, maxOutputTokens: 60000 },
      }),
    })
  } catch (e) {
    if (signal.aborted) throw e
    throw new Error('Gemini could not be reached. Check your connection.', { cause: e })
  }
  const body = await res.json().catch(() => null)
  if (!res.ok) {
    const said: string = body?.error?.message ?? ''
    if (res.status === 429) throw new Error('Your free Gemini limit is used up for now. Try again later.')
    if (res.status === 401 || res.status === 403 || /api key/i.test(said)) throw new Error('Gemini did not accept that key. Copy it again and check that all of it is there.')
    if (res.status >= 500) throw new Error('Gemini is busy. Try again in a few minutes.')
    throw new Error(`Gemini said no: ${said || res.status}`)
  }
  const answer = body?.candidates?.[0]
  const text = (answer?.content?.parts ?? []).filter((p: { thought?: boolean }) => !p.thought).map((p: { text?: string }) => p.text ?? '').join('')
  if (answer?.finishReason === 'MAX_TOKENS') throw new Error('The scene came back unfinished. Try a shorter sentence.')
  if (!text.trim()) throw new Error('Gemini sent back an empty answer. Try different words.')
  return text
}

/** The code inside an answer, with or without a code fence around it. */
export const codeFrom = (text: string) => (/```\w*\n([\s\S]*?)```/.exec(text)?.[1] ?? text).trim()

// Getting an HTML lesson ready to live on the phone: read it, find its title, and save the parts it loads
// from the internet (scripts, styles, fonts, pictures) into the file itself, so it opens offline.
// A file that loads nothing from the internet is kept exactly as it is.

export interface Prepared {
  html: string
  title: string
  /** parts that still need the internet */
  online: number
  /** parts saved into the file */
  saved: number
}

const MAX_TOTAL = 12 * 1024 * 1024
const isRemote = (u: string | null) => !!u && /^(https?:)?\/\//i.test(u.trim())
const abs = (u: string, base?: string) => new URL(u.trim().startsWith('//') ? 'https:' + u.trim() : u.trim(), base).href

async function get(url: string): Promise<Response> {
  const ctl = new AbortController()
  const t = setTimeout(() => ctl.abort(), 20000)
  try {
    const res = await fetch(url, { signal: ctl.signal, mode: 'cors', credentials: 'omit' })
    if (!res.ok) throw new Error(String(res.status))
    return res
  } finally { clearTimeout(t) }
}

function toDataUrl(blob: Blob): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader()
    r.onload = () => res(String(r.result))
    r.onerror = () => rej(r.error)
    r.readAsDataURL(blob)
  })
}

export function titleFrom(doc: Document, fileName: string) {
  const t = doc.querySelector('title')?.textContent?.trim()
    || doc.querySelector('h1')?.textContent?.trim()
    || fileName.replace(/\.html?$/i, '').replace(/[-_]+/g, ' ')
  return t.replace(/\s+/g, ' ').slice(0, 120)
}

export async function prepareLesson(file: File): Promise<Prepared> {
  const raw = await file.text()
  if (!/<(html|head|body|div|p|h1|script|style|main|section)\b/i.test(raw)) throw new Error('This does not look like an HTML page.')
  const doc = new DOMParser().parseFromString(raw, 'text/html')
  const title = titleFrom(doc, file.name)

  let online = 0
  let saved = 0
  let total = raw.length

  // Inline <script> modules that import straight from the internet can't be saved; count them honestly.
  doc.querySelectorAll('script:not([src])').forEach((s) => { if (/\bfrom\s*['"]https?:\/\//.test(s.textContent ?? '') || /\bimport\s*\(\s*['"]https?:\/\//.test(s.textContent ?? '')) online++ })

  const scripts = [...doc.querySelectorAll('script[src]')].filter((s) => isRemote(s.getAttribute('src')))
  const styles = [...doc.querySelectorAll('link[rel~="stylesheet"][href]')].filter((l) => isRemote(l.getAttribute('href')))
  const images = [...doc.querySelectorAll('img[src]')].filter((i) => isRemote(i.getAttribute('src')))
  if (!scripts.length && !styles.length && !images.length) return { html: raw, title, online, saved }

  for (const s of scripts) {
    try {
      const js = await (await get(abs(s.getAttribute('src')!))).text()
      total += js.length
      if (total > MAX_TOTAL) throw new Error('too big')
      const el = doc.createElement('script')
      for (const a of [...s.attributes]) if (!['src', 'integrity', 'crossorigin', 'async', 'defer'].includes(a.name)) el.setAttribute(a.name, a.value)
      el.textContent = js.replace(/<\/script/gi, '<\\/script')
      // A deferred script ran after the page was read; keep that order by moving it to the end.
      if (s.hasAttribute('defer') && s.getAttribute('type') !== 'module') { s.remove(); doc.body.appendChild(el) } else s.replaceWith(el)
      saved++
    } catch { online++ }
  }

  for (const l of styles) {
    try {
      const href = abs(l.getAttribute('href')!)
      let css = await (await get(href)).text()
      css = await inlineFonts(css, href, () => total, (n) => { total += n })
      total += css.length
      if (total > MAX_TOTAL) throw new Error('too big')
      const el = doc.createElement('style')
      const media = l.getAttribute('media')
      if (media) el.setAttribute('media', media)
      el.textContent = css.replace(/<\/style/gi, '<\\/style')
      l.replaceWith(el)
      saved++
    } catch { online++ }
  }

  for (const i of images) {
    try {
      const blob = await (await get(abs(i.getAttribute('src')!))).blob()
      if (total + blob.size * 1.37 > MAX_TOTAL) throw new Error('too big')
      i.setAttribute('src', await toDataUrl(blob))
      i.removeAttribute('srcset')
      total += blob.size * 1.37
      saved++
    } catch { online++ }
  }

  const doctype = /^\s*<!doctype[^>]*>/i.exec(raw)?.[0] ?? '<!DOCTYPE html>'
  return { html: `${doctype}\n${doc.documentElement.outerHTML}`, title, online, saved }
}

/**
 * Point every url() in a stylesheet at its full address, and save the Latin font files into it
 * (Google Fonts splits a font into many alphabets; the others still load when online).
 */
async function inlineFonts(css: string, base: string, size: () => number, grow: (n: number) => void) {
  css = css.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (m, _q, u: string) => (/^(data:|#)/.test(u) ? m : `url("${abs(u, base)}")`))
  const faces = css.match(/@font-face\s*{[^}]*}/g) ?? []
  for (const face of faces) {
    const range = /unicode-range:\s*([^;]+)/.exec(face)?.[1] ?? ''
    if (range && !/U\+0000-00FF/i.test(range)) continue
    let out = face
    for (const m of face.matchAll(/url\("([^"]+)"\)/g)) {
      try {
        const blob = await (await get(m[1])).blob()
        if (size() + blob.size * 1.37 > MAX_TOTAL) break
        grow(blob.size * 1.37)
        out = out.replace(m[0], `url("${await toDataUrl(blob)}")`)
      } catch { /* this font file stays online */ }
    }
    css = css.replace(face, out)
  }
  return css
}

/**
 * What runs first inside the lesson's frame:
 * - its own localStorage, kept per lesson by the app (a sealed frame has no storage of its own), so a
 *   lesson's saved answers and progress are still there next time;
 * - links to a part of the same page (#section) stay inside the lesson. Left alone, they resolve against
 *   the app's address and load the app into the frame, which shows as a blank dark page;
 * - a quiet "still reading" signal on scroll, tap and key, so only real reading time counts.
 */
export function frameScript(saves: Record<string, string>, base = true) {
  const data = JSON.stringify(saves).replace(/</g, '\\u003c')
  // <base> keeps every other in-page address (scripts that set #hash, forms) inside the lesson too.
  return `${base ? '<base href="about:srcdoc">' : ''}<script>(function(){
var P=parent;function post(m){try{P.postMessage(Object.assign({podium:1},m),'*')}catch(e){}}
function mk(init,persist){var d=Object.assign({},init),t=null;function save(){if(!persist)return;clearTimeout(t);t=setTimeout(function(){post({t:'saves',kv:d})},250)}
var s={getItem:function(k){k=String(k);return Object.prototype.hasOwnProperty.call(d,k)?d[k]:null},setItem:function(k,v){d[String(k)]=String(v);save()},removeItem:function(k){delete d[String(k)];save()},clear:function(){d={};save()},key:function(i){return Object.keys(d)[i]||null}};
Object.defineProperty(s,'length',{get:function(){return Object.keys(d).length}});return s}
function put(name,s){try{window[name].getItem('x');return}catch(e){}try{Object.defineProperty(window,name,{configurable:true,get:function(){return s}})}catch(e){}}
put('localStorage',mk(${data},true));put('sessionStorage',mk({},false));
var H=history;['pushState','replaceState'].forEach(function(k){var f=H[k];H[k]=function(st,t,u){try{return f.call(H,st,t,u)}catch(e){try{return f.call(H,st,t)}catch(e2){}}}});
document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[href]');if(!a||e.defaultPrevented)return;var h=a.getAttribute('href')||'';
if(!h)return;
if(h.charAt(0)==='#'){e.preventDefault();if(h.length<2){scrollTo(0,0);return}try{location.hash=h}catch(x){}var id=h.slice(1);try{id=decodeURIComponent(id)}catch(x){}var el=document.getElementById(id)||document.getElementsByName(id)[0];if(el)el.scrollIntoView();return}
if(/^(https?:|mailto:|tel:|blob:|data:|javascript:)/i.test(h)||a.target==='_blank')return;e.preventDefault();post({t:'away'})});
var last=0;function act(){var n=Date.now();if(n-last>4000){last=n;post({t:'act'})}}
['scroll','wheel','pointerdown','touchstart','keydown','input'].forEach(function(e){window.addEventListener(e,act,{capture:true,passive:true})});
})();</script>`
}

/** The lesson's HTML with the frame script put first in <head>, keeping the doctype in place. */
export function withFrameScript(html: string, saves: Record<string, string>) {
  const s = frameScript(saves, !/<base\b/i.test(html))
  const head = /<head\b[^>]*>/i.exec(html)
  if (head) return html.slice(0, head.index + head[0].length) + s + html.slice(head.index + head[0].length)
  const root = /<html\b[^>]*>/i.exec(html)
  if (root) return html.slice(0, root.index + root[0].length) + s + html.slice(root.index + root[0].length)
  const dt = /^\s*<!doctype[^>]*>/i.exec(html)
  if (dt) return dt[0] + s + html.slice(dt[0].length)
  return s + html
}

// Turns an uploaded book into clean blocks of its own text, entirely on the device.
// PDF (pdf.js), EPUB, Word and PowerPoint (unzipped here), and plain text. Nothing is sent anywhere.
import type { Block, Chapter, Extracted } from './types'

export class ExtractError extends Error {}

export const countWords = (t: string) => (t.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? []).length
const clean = (t: string) => t.replace(/\u00AD/g, '').replace(/[ \t\u00A0]+/g, ' ').replace(/\s*\n\s*/g, ' ').trim()
const stripExt = (n: string) => n.replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ').trim()

export async function extractBook(file: File, onProgress?: (p: number) => void): Promise<Extracted> {
  const name = file.name.toLowerCase()
  const buf = await file.arrayBuffer()
  let out: { title: string; author: string; blocks: Block[]; marks?: number[] }
  let format: Extracted['format']
  if (name.endsWith('.pdf') || file.type === 'application/pdf') { format = 'pdf'; out = await fromPdf(buf, onProgress) }
  else if (name.endsWith('.epub')) { format = 'epub'; out = await fromEpub(buf) }
  else if (name.endsWith('.docx')) { format = 'docx'; out = await fromDocx(buf) }
  else if (name.endsWith('.pptx')) { format = 'pptx'; out = await fromPptx(buf) }
  else if (name.endsWith('.txt') || name.endsWith('.md') || file.type.startsWith('text/')) { format = 'txt'; out = fromText(new TextDecoder().decode(buf)) }
  else throw new ExtractError('That file type is not supported yet. Use a PDF, EPUB, Word (.docx), PowerPoint (.pptx) or text file.')

  const blocks: Block[] = []
  // raw block index -> cleaned block index, so chapter marks still point at the right place
  const remap: number[] = []
  for (const raw of out.blocks) {
    remap.push(blocks.length)
    const b = { ...raw, t: clean(raw.t) }
    if (!b.t || countWords(b.t) === 0) continue
    const prev = blocks[blocks.length - 1]
    // "Chapter 3" + "The Title" read as one heading
    if (prev && prev.k === 'h' && b.k === 'h' && countWords(prev.t) <= 4 && !prev.t.includes(' — ')) {
      remap[remap.length - 1] = blocks.length - 1
      prev.t = `${prev.t} — ${b.t}`; prev.l = Math.min(prev.l ?? 1, b.l ?? 1); continue
    }
    blocks.push(b)
  }
  const words = blocks.reduce((n, b) => n + countWords(b.t), 0)
  // slides carry few words, so a short deck is still worth studying
  if (words < (format === 'pptx' ? 60 : 300)) throw new ExtractError(format === 'pdf'
    ? 'We could not find text in this PDF. It may be scanned pictures of pages. Support for scanned books is coming in the next update.'
    : 'We could not find enough text in this file to make a book from it.')
  const title = (out.title || stripExt(file.name)).trim().slice(0, 140)
  const marks = out.marks?.map((m) => remap[m] ?? blocks.length)
  return { title, author: out.author.trim().slice(0, 100), blocks, chapters: findChapters(blocks, marks), words, format }
}

/* ---------------------------------------------------------------- chapters */

const SKIP = /^(table of )?contents$|^copyright|^index$|^notes$|^also by|^other books by|^about the publisher/i

/** Chapters from explicit marks (a PDF outline or EPUB table of contents), else from headings, else even parts. */
export function findChapters(blocks: Block[], marks?: number[]): Chapter[] {
  const wordsIn = (a: number, b: number) => { let n = 0; for (let i = a; i < b; i++) n += countWords(blocks[i].t); return n }
  let starts: number[] = []
  if (marks && marks.length >= 2) starts = [...new Set(marks.filter((m) => m >= 0 && m < blocks.length))].sort((a, b) => a - b)
  if (starts.length < 2) {
    // the biggest heading level that splits the book into at least two real chapters
    const total = wordsIn(0, blocks.length)
    const levels = [...new Set(blocks.filter((b) => b.k === 'h').map((b) => b.l ?? 1))].sort((a, b) => a - b)
    for (const L of levels) {
      const heads = blocks.map((b, i) => (b.k === 'h' && (b.l ?? 1) <= L ? i : -1)).filter((i) => i >= 0)
      // keep headings that open a reasonable amount of text, so a heading every paragraph does not become a chapter
      const keep = heads.filter((h, j) => {
        const next = heads[j + 1] ?? blocks.length
        return wordsIn(h, next) > Math.min(400, total / 40) || /^(chapter|part|module|section|lesson|day)\b/i.test(blocks[h].t)
      })
      if (keep.length >= 2) { starts = keep; break }
    }
  }
  if (starts.length < 2) {
    // no structure: even parts of about 3,000 words, cut at paragraph ends
    starts = [0]
    let acc = 0
    blocks.forEach((b, i) => { acc += countWords(b.t); if (acc >= 3000 && i + 1 < blocks.length) { starts.push(i + 1); acc = 0 } })
  }
  if (starts[0] !== 0) starts.unshift(0)
  let chapters: Chapter[] = starts.map((s, j) => {
    const end = starts[j + 1] ?? blocks.length
    const head = blocks[s].k === 'h' ? blocks[s].t : ''
    return { title: head, start: s, end, words: wordsIn(s, end) }
  }).filter((c) => c.end > c.start)
  // name untitled ones
  let part = 0
  chapters = chapters.map((c, j) => {
    if (c.title) return { ...c, title: c.title.slice(0, 90) }
    if (j === 0 && chapters.length > 1) return { ...c, title: 'Opening pages' }
    part++
    return { ...c, title: `Part ${part}` }
  })
  // a crumb of a chapter (a blank "Notes" page) joins the one before it
  chapters = chapters.reduce<Chapter[]>((acc, c) => {
    const prev = acc[acc.length - 1]
    if (prev && c.words < 40) acc[acc.length - 1] = { ...prev, end: c.end, words: prev.words + c.words }
    else acc.push(c)
    return acc
  }, [])
  // fold a tiny opening (a title page) into what follows
  if (chapters.length > 1 && chapters[0].words < 120) {
    const [a, b, ...rest] = chapters
    chapters = [{ ...b, start: a.start, words: a.words + b.words }, ...rest]
  }
  return chapters.map((c) => SKIP.test(c.title.trim()) ? { ...c, words: 0, title: c.title } : c)
}

/* ---------------------------------------------------------------- PDF */

interface PdfItem { str: string; x: number; y: number; h: number; w: number; eol: boolean }

async function fromPdf(buf: ArrayBuffer, onProgress?: (p: number) => void) {
  // the legacy build runs on older iPhones and iPads too (the modern build needs the very latest Safari)
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs')
  const worker = (await import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url')).default
  pdfjs.GlobalWorkerOptions.workerSrc = worker
  const task = pdfjs.getDocument({ data: new Uint8Array(buf) })
  const doc = await task.promise
  const meta = await doc.getMetadata().catch(() => null)
  const info = (meta?.info ?? {}) as Record<string, unknown>

  type Line = { text: string; size: number; x: number; y: number; w: number; gap: number; page: number }
  const pages: Line[][] = []
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p)
    const tc = await page.getTextContent()
    const items: PdfItem[] = (tc.items as { str?: string; transform?: number[]; height?: number; width?: number; hasEOL?: boolean }[])
      .filter((it) => typeof it.str === 'string' && it.transform)
      .map((it) => ({ str: it.str!, x: it.transform![4], y: it.transform![5], h: Math.abs(it.height || it.transform![3] || it.transform![0]), w: it.width ?? 0, eol: !!it.hasEOL }))
    // group into lines by baseline
    const lines: Line[] = []
    let cur: PdfItem[] = []
    const flush = () => {
      const text = cur.map((c) => c.str).join('').replace(/\s+/g, ' ').trim()
      if (text) {
        const size = Math.max(...cur.map((c) => c.h))
        const x0 = Math.min(...cur.map((c) => c.x))
        lines.push({ text, size, x: x0, y: cur[0].y, w: Math.max(...cur.map((c) => c.x + c.w)) - x0, gap: 0, page: p })
      }
      cur = []
    }
    for (const it of items) {
      if (cur.length && Math.abs(it.y - cur[cur.length - 1].y) > Math.max(2, it.h * 0.5)) flush()
      if (cur.length && it.str && !/^\s/.test(it.str)) {
        const prev = cur[cur.length - 1]
        if (it.x - (prev.x + prev.w) > it.h * 0.15 && !/\s$/.test(prev.str)) cur.push({ ...it, str: ' ' + it.str })
        else cur.push(it)
      } else cur.push(it)
      if (it.eol) flush()
    }
    flush()
    for (let i = 1; i < lines.length; i++) lines[i].gap = lines[i - 1].y - lines[i].y
    pages.push(lines)
    onProgress?.(p / doc.numPages * 0.9)
    page.cleanup()
  }

  // running heads and page numbers: lines that repeat at the top or bottom of many pages
  const key = (t: string) => t.toLowerCase().replace(/\d+/g, '#').replace(/\s+/g, ' ').trim()
  const edgeCount = new Map<string, number>()
  pages.forEach((ls) => [...ls.slice(0, 2), ...ls.slice(-2)].forEach((l) => edgeCount.set(key(l.text), (edgeCount.get(key(l.text)) ?? 0) + 1)))
  const repeated = new Set([...edgeCount].filter(([, n]) => n >= Math.max(3, pages.length * 0.25)).map(([k]) => k))
  const isJunk = (l: Line, i: number, ls: Line[]) => (i < 2 || i >= ls.length - 2) && (repeated.has(key(l.text)) || /^[-–—\s]*(page\s*)?[\divxlc]+[-–—\s]*$/i.test(l.text))

  const all = pages.flatMap((ls) => ls.filter((l, i) => !isJunk(l, i, ls)))
  if (!all.length) return { title: '', author: '', blocks: [] }
  // body text size = the most common size, weighted by characters
  const sizes = new Map<number, number>()
  all.forEach((l) => { const s = Math.round(l.size * 2) / 2; sizes.set(s, (sizes.get(s) ?? 0) + l.text.length) })
  const body = [...sizes].sort((a, b) => b[1] - a[1])[0][0]
  const gaps = all.filter((l) => l.gap > body * 0.6 && l.gap < body * 4 && Math.abs(l.size - body) < 1).map((l) => l.gap).sort((a, b) => a - b)
  const lineGap = gaps[Math.floor(gaps.length / 2)] || body * 1.3
  // a short line that ends a sentence usually ends its paragraph
  const lineWidth = (l: Line) => l.w
  const widths = all.filter((l) => Math.abs(l.size - body) < 1).map((l) => l.w).sort((a, b) => a - b)
  const maxWidth = widths[Math.floor(widths.length * 0.9)] ?? 400

  const blocks: Block[] = []
  const pageStart: number[] = []
  let para = ''
  const endPara = () => { if (para.trim()) blocks.push({ k: 'p', t: para }); para = '' }
  let lastPage = 0
  for (let i = 0; i < all.length; i++) {
    const l = all[i]
    if (l.page !== lastPage) {
      // a new page: the paragraph carries on across the page break
      for (let p = lastPage + 1; p <= l.page; p++) pageStart[p] = blocks.length + (para ? 1 : 0)
      lastPage = l.page
    }
    const heading = l.size >= body * 1.18 && l.text.length < 120 && countWords(l.text) <= 16
    if (heading) {
      endPara()
      const prev = blocks[blocks.length - 1]
      // a heading that wraps onto two lines stays one heading
      if (prev && prev.k === 'h' && i > 0 && all[i - 1].page === l.page && Math.abs(all[i - 1].size - l.size) < 1 && l.gap < l.size * 2) prev.t += ' ' + l.text
      else blocks.push({ k: 'h', t: l.text, l: l.size >= body * 1.7 ? 1 : l.size >= body * 1.35 ? 2 : 3 })
      continue
    }
    const prev = all[i - 1]
    const indented = prev && prev.page === l.page && l.x - prev.x > body * 0.9 && l.x - prev.x < body * 6
    const prevShort = prev && /[.!?:"”’)]$/.test(prev.text) && prev.x <= l.x + 2 && lineWidth(prev) < maxWidth * 0.8
    const newPara = !para || (l.gap > lineGap * 1.45 && l.page === prev?.page) || indented || prevShort ||
      (/^(\u2022|•|▪|–|-|\d+[.)])\s/.test(l.text))
    if (newPara) endPara()
    if (!para) para = l.text
    else if (/[A-Za-z]-$/.test(para) && /^[a-z]/.test(l.text)) para = para.slice(0, -1) + l.text
    else para += ' ' + l.text
  }
  endPara()

  // chapter marks from the PDF's own outline (bookmarks), if it has one
  let marks: number[] | undefined
  try {
    const outline = await doc.getOutline()
    if (outline && outline.length >= 2) {
      const ms: number[] = []
      for (const o of outline) {
        let dest = o.dest
        if (typeof dest === 'string') dest = await doc.getDestination(dest)
        if (!Array.isArray(dest) || !dest[0]) continue
        const idx = await doc.getPageIndex(dest[0] as Parameters<typeof doc.getPageIndex>[0])
        const b = pageStart[idx + 1]
        if (b === undefined) continue
        // start at the heading that carries the outline title on that page, if we can see it
        const want = (o.title ?? '').toLowerCase().replace(/\W+/g, '')
        let at = b
        for (let j = b; j < Math.min(blocks.length, b + 8); j++) {
          const got = blocks[j].t.toLowerCase().replace(/\W+/g, '')
          if (want && (got.startsWith(want.slice(0, 12)) || want.startsWith(got.slice(0, 12)))) { at = j; break }
        }
        if (blocks[at] && blocks[at].k !== 'h' && o.title) { blocks.splice(at, 0, { k: 'h', t: o.title.trim() }); for (let k = 0; k < ms.length; k++) if (ms[k] >= at) ms[k]++; for (let p = 0; p < pageStart.length; p++) if (pageStart[p] > at) pageStart[p]++ }
        ms.push(at)
      }
      if (ms.length >= 2) marks = ms
    }
  } catch { /* outline is optional */ }
  onProgress?.(1)
  void task.destroy()
  return { title: String(info.Title ?? ''), author: String(info.Author ?? ''), blocks, marks }
}

/* ---------------------------------------------------------------- EPUB + Word */

async function unzip(buf: ArrayBuffer) {
  const JSZip = (await import('jszip')).default
  return JSZip.loadAsync(buf)
}

const parseXml = (s: string, type: DOMParserSupportedType = 'application/xml') => new DOMParser().parseFromString(s, type)
const byTag = (d: Document | Element, local: string) => Array.from(d.getElementsByTagNameNS('*', local))

function resolve(base: string, href: string) {
  const parts = base.split('/').slice(0, -1)
  for (const seg of decodeURIComponent(href).split('/')) {
    if (seg === '..') parts.pop()
    else if (seg !== '.') parts.push(seg)
  }
  return parts.join('/')
}

async function fromEpub(buf: ArrayBuffer) {
  const zip = await unzip(buf)
  const container = await zip.file('META-INF/container.xml')?.async('string')
  if (!container) throw new ExtractError('This EPUB looks damaged (no container).')
  const opfPath = byTag(parseXml(container), 'rootfile')[0]?.getAttribute('full-path') ?? ''
  const opfText = await zip.file(opfPath)?.async('string')
  if (!opfText) throw new ExtractError('This EPUB looks damaged (no package file).')
  if (zip.file('META-INF/encryption.xml')) {
    const enc = await zip.file('META-INF/encryption.xml')!.async('string')
    if (/EncryptedData/.test(enc) && !/obfuscation|font/i.test(enc)) throw new ExtractError('This EPUB is locked by its store (DRM), so it cannot be opened here. Try a DRM-free copy.')
  }
  const opf = parseXml(opfText)
  const title = byTag(opf, 'title')[0]?.textContent ?? ''
  const author = byTag(opf, 'creator')[0]?.textContent ?? ''
  const manifest = new Map(byTag(opf, 'item').map((it) => [it.getAttribute('id') ?? '', { href: resolve(opfPath, it.getAttribute('href') ?? ''), type: it.getAttribute('media-type') ?? '', props: it.getAttribute('properties') ?? '' }]))
  const spine = byTag(opf, 'itemref').map((r) => manifest.get(r.getAttribute('idref') ?? '')).filter((x): x is NonNullable<typeof x> => !!x && /html/.test(x.type))

  const blocks: Block[] = []
  const fileStart = new Map<string, number>()
  const anchorAt = new Map<string, number>()
  for (const item of spine) {
    const raw = await zip.file(item.href)?.async('string')
    if (!raw) continue
    let doc = parseXml(raw, 'application/xhtml+xml')
    if (doc.getElementsByTagName('parsererror').length) doc = parseXml(raw, 'text/html')
    fileStart.set(item.href, blocks.length)
    walkHtml(doc.body ?? doc.documentElement, blocks, (id) => anchorAt.set(`${item.href}#${id}`, blocks.length))
  }

  // chapter marks from the table of contents (EPUB 3 nav, else EPUB 2 NCX), top level only
  const marks: number[] = []
  const navItem = [...manifest.values()].find((m) => m.props.includes('nav'))
  const ncxItem = [...manifest.values()].find((m) => m.type === 'application/x-dtbncx+xml')
  const markFor = (base: string, href: string) => {
    const full = resolve(base, href)
    const [file] = full.split('#')
    return anchorAt.get(full) ?? fileStart.get(file)
  }
  if (navItem) {
    const nav = parseXml((await zip.file(navItem.href)?.async('string')) ?? '', 'application/xhtml+xml')
    const toc = byTag(nav, 'nav').find((n) => (n.getAttribute('epub:type') ?? n.getAttributeNS('http://www.idpf.org/2007/ops', 'type') ?? '').includes('toc')) ?? byTag(nav, 'nav')[0]
    const ol = toc ? byTag(toc, 'ol')[0] : undefined
    if (ol) Array.from(ol.children).forEach((li) => { const a = byTag(li, 'a')[0]; const m = a && markFor(navItem.href, a.getAttribute('href') ?? ''); if (m !== undefined && m !== null) marks.push(m) })
  }
  if (marks.length < 2 && ncxItem) {
    const ncx = parseXml((await zip.file(ncxItem.href)?.async('string')) ?? '')
    const map = byTag(ncx, 'navMap')[0]
    if (map) Array.from(map.children).filter((c) => c.localName === 'navPoint').forEach((np) => {
      const src = byTag(np, 'content')[0]?.getAttribute('src')
      const m = src ? markFor(ncxItem.href, src) : undefined
      if (m !== undefined) marks.push(m)
    })
  }
  return { title, author, blocks, marks: marks.length >= 2 ? marks : undefined }
}

const BLOCK_TAGS = new Set(['p', 'li', 'blockquote', 'pre', 'dd', 'dt', 'figcaption', 'td', 'th'])
const HEAD_TAGS = new Set(['h1', 'h2', 'h3', 'h4'])
const SKIP_TAGS = new Set(['script', 'style', 'nav', 'head', 'svg', 'math', 'aside'])

function walkHtml(el: Element, out: Block[], onAnchor: (id: string) => void) {
  const tag = el.localName?.toLowerCase()
  if (SKIP_TAGS.has(tag)) return
  const id = el.getAttribute?.('id')
  if (id) onAnchor(id)
  if (HEAD_TAGS.has(tag)) { const t = el.textContent ?? ''; if (t.trim()) out.push({ k: 'h', t, l: Number(tag[1]) }); return }
  if (BLOCK_TAGS.has(tag)) {
    // a list item or quote with its own paragraphs: go inside
    const inner = Array.from(el.children).some((c) => BLOCK_TAGS.has(c.localName) || HEAD_TAGS.has(c.localName))
    if (!inner) { const t = el.textContent ?? ''; if (t.trim()) out.push({ k: 'p', t }); return }
  }
  // a div that holds only text acts as a paragraph
  if (tag === 'div' && el.children.length === 0) { const t = el.textContent ?? ''; if (t.trim()) out.push({ k: 'p', t }); return }
  let loose = ''
  for (const n of Array.from(el.childNodes)) {
    if (n.nodeType === 3) loose += n.textContent
    else if (n.nodeType === 1) {
      const c = n as Element
      const inline = !BLOCK_TAGS.has(c.localName) && !HEAD_TAGS.has(c.localName) && !['div', 'section', 'article', 'body', 'main', 'header', 'footer', 'ul', 'ol', 'table', 'tbody', 'tr', 'figure', 'blockquote'].includes(c.localName)
      if (inline) { loose += c.textContent; const cid = c.getAttribute('id'); if (cid) onAnchor(cid) }
      else { if (loose.trim()) out.push({ k: 'p', t: loose }); loose = ''; walkHtml(c, out, onAnchor) }
    }
  }
  if (loose.trim()) out.push({ k: 'p', t: loose })
}

async function fromDocx(buf: ArrayBuffer) {
  const zip = await unzip(buf)
  const xml = await zip.file('word/document.xml')?.async('string')
  if (!xml) throw new ExtractError('This Word file looks damaged.')
  const doc = parseXml(xml)
  const core = await zip.file('docProps/core.xml')?.async('string')
  const coreDoc = core ? parseXml(core) : null
  const blocks: Block[] = []
  for (const p of byTag(doc, 'p')) {
    const style = byTag(p, 'pStyle')[0]?.getAttributeNS('http://schemas.openxmlformats.org/wordprocessingml/2006/main', 'val') ?? byTag(p, 'pStyle')[0]?.getAttribute('w:val') ?? ''
    let t = ''
    p.querySelectorAll('*').forEach((n) => {
      if (n.localName === 't') t += n.textContent
      else if (n.localName === 'tab') t += ' '
      else if (n.localName === 'br') t += ' '
    })
    if (!t.trim()) continue
    const hm = /^(?:heading([1-3])|(title))$/i.exec(style.replace(/\s/g, ''))
    blocks.push(hm ? { k: 'h', t, l: hm[2] ? 1 : Number(hm[1]) } : { k: 'p', t })
  }
  return { title: (coreDoc && byTag(coreDoc, 'title')[0]?.textContent) || '', author: (coreDoc && byTag(coreDoc, 'creator')[0]?.textContent) || '', blocks }
}

/* ---------------------------------------------------------------- PowerPoint */

/** Each slide becomes its title (a heading) and its lines. Topics are groups of slides of about 500 words. */
async function fromPptx(buf: ArrayBuffer) {
  const zip = await unzip(buf)
  const slides = Object.keys(zip.files).filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))
    .sort((a, b) => Number(/(\d+)\.xml$/.exec(a)![1]) - Number(/(\d+)\.xml$/.exec(b)![1]))
  if (!slides.length) throw new ExtractError('This PowerPoint file has no slides we can read.')
  const core = await zip.file('docProps/core.xml')?.async('string')
  const coreDoc = core ? parseXml(core) : null
  const blocks: Block[] = []
  const marks: number[] = []
  let acc = 0
  for (const [i, path] of slides.entries()) {
    const doc = parseXml((await zip.file(path)?.async('string')) ?? '')
    let title = ''
    const lines: string[] = []
    for (const sp of byTag(doc, 'sp')) {
      const ph = byTag(sp, 'ph')[0]?.getAttribute('type') ?? ''
      const paras = byTag(sp, 'p').map((p) => byTag(p, 't').map((t) => t.textContent ?? '').join('')).map((t) => t.trim()).filter(Boolean)
      if (!paras.length) continue
      if (/title/i.test(ph) && !title) title = paras.join(' ')
      else if (ph !== 'sldNum' && ph !== 'dt' && ph !== 'ftr') lines.push(...paras)
    }
    // notes under the slide often carry the lecturer's explanation
    const rel = await zip.file(path.replace('slides/', 'slides/_rels/') + '.rels')?.async('string')
    const notesTarget = rel ? /Target="\.\.\/notesSlides\/(notesSlide\d+\.xml)"/.exec(rel)?.[1] : undefined
    if (notesTarget) {
      const nd = parseXml((await zip.file(`ppt/notesSlides/${notesTarget}`)?.async('string')) ?? '')
      for (const sp of byTag(nd, 'sp')) {
        if (byTag(sp, 'ph')[0]?.getAttribute('type') !== 'body') continue
        const t = byTag(sp, 'p').map((p) => byTag(p, 't').map((x) => x.textContent ?? '').join('')).join(' ').trim()
        if (t) lines.push(t)
      }
    }
    if (!title && !lines.length) continue
    const words = countWords(title + ' ' + lines.join(' '))
    if (!blocks.length || acc >= 500) { marks.push(blocks.length); acc = 0 }
    acc += words
    blocks.push({ k: 'h', t: title || `Slide ${i + 1}`, l: 2 })
    // a bullet without a full stop still reads as its own sentence
    for (const l of lines) blocks.push({ k: 'p', t: /[.!?:;]$/.test(l) ? l : `${l}.` })
  }
  return { title: (coreDoc && byTag(coreDoc, 'title')[0]?.textContent) || '', author: (coreDoc && byTag(coreDoc, 'creator')[0]?.textContent) || '', blocks, marks: marks.length >= 2 ? marks : undefined }
}

/* ---------------------------------------------------------------- text */

function fromText(s: string) {
  const paras = s.replace(/\r\n?/g, '\n').split(/\n\s*\n/)
  const blocks: Block[] = []
  for (const raw of paras) {
    const t = raw.trim()
    if (!t) continue
    const md = /^#{1,3}\s+(.+)$/.exec(t)
    const oneLine = !t.includes('\n') && t.length < 80
    const looksHead = md || (oneLine && (/^(chapter|part|module|section|lesson)\b/i.test(t) || (t === t.toUpperCase() && /[A-Z]/.test(t) && countWords(t) <= 10)))
    // Project Gutenberg marks italics as _word_; that is markup, not the author's text
    const plain = (md ? md[1] : t).replace(/(^|[\s(“"'])_([^_\n]+)_(?=[\s.,;:!?)”"']|$)/g, '$1$2')
    blocks.push({ k: looksHead ? 'h' : 'p', t: plain, l: md ? md[0].indexOf(' ') : 1 })
  }
  return { title: '', author: '', blocks }
}

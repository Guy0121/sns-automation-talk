// Studio format renderer.
// usage: node render.cjs <project> sheet t1,t2,...      stills -> promos/<project>/build/sheet
//        node render.cjs <project> frames [WORKERS]     all frames (FPS env, default 60) + events.json -> promos/<project>/build
//        node render.cjs <project> export               events.json + music.json only
//        node render.cjs <project> scan [STEP]          text-layout probe for check.py (default every 0.25 s) -> <build>/scan.json
// Serves promos/ over http; the film page is promos/<project>/<FILM|film>/index.html and must expose window.__film = {D, seek(t), events, missing}.
// env: PORT (default 8792), FPS (default 60), FILM (default film), SHEET_DIR (sheet output folder),
//      BUILD_DIR (2026-12-18, check.py: write events/music/frames/scan here instead of promos/<project>/build — used for read-only published films),
//      SCALE (2026-12-18, check.py: deviceScaleFactor of the screenshots, e.g. 0.25 = 270x480 probe frames; layout stays 1080x1920).
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), PORT = +(process.env.PORT || 8792), FPS = +(process.env.FPS || 60);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf' };
const server = http.createServer((q, r) => {
  const p = path.normalize(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])));
  if (!p.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
});
const [proj, mode, arg] = process.argv.slice(2);
const OUT = process.env.BUILD_DIR ? path.resolve(process.env.BUILD_DIR) : path.join(ROOT, proj, 'build');
async function open(browser) {
  const pg = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: +(process.env.SCALE || 1) });
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
  await pg.goto(`http://127.0.0.1:${PORT}/${proj}/${process.env.FILM || 'film'}/index.html`);
  await pg.waitForFunction('window.__film || window.__initError', null, { timeout: 120000 });
  const ie = await pg.evaluate('window.__initError'); if (ie) throw new Error(ie);
  return [pg, errs];
}
// ---- scan mode (2026-12-18): runs inside the page. window.__scan(t) -> {t, blocks, overlaps, clips, unloaded}
// A "block" is one piece of on-screen text that moves as a unit: the nearest ancestor with data-cap / data-text, else the nearest
// position:absolute|fixed ancestor (an SVG <text> belongs to its <svg>'s positioned ancestor). data-cap="<line, 0-based>" marks a caption page.
function scanLib() {
  const ids = new WeakMap(); let nextId = 1;
  const idOf = e => { let v = ids.get(e); if (!v) { v = nextId++; ids.set(e, v); } return v; };
  const order = new WeakMap(), counts = new WeakMap();
  const SKIP = new Set(['SCRIPT', 'STYLE', 'TITLE', 'HEAD', 'NOSCRIPT']);
  window.__probe = (font, text) => {
    let p = document.getElementById('__fontprobe');
    if (!p) { p = document.createElement('div'); p.id = '__fontprobe'; p.style.cssText = 'position:absolute;left:0;top:0;white-space:pre;opacity:0.01;z-index:-1'; document.body.appendChild(p); }
    p.style.font = font.replace(/^(\S+ \S+) /, '$1 64px '); p.textContent = text;
    return p.offsetWidth;   // force layout so CDP sees the shaped text
  };
  window.__scan = function (t) {
    const cs = new Map(), opc = new Map();
    const st = e => { let v = cs.get(e); if (!v) { v = getComputedStyle(e); cs.set(e, v); } return v; };
    const opOf = e => { if (!e || e.nodeType !== 1 || e === document.documentElement) return 1; if (opc.has(e)) return opc.get(e); const v = (+st(e).opacity) * opOf(e.parentElement); opc.set(e, v); return v; };
    const isRoot = e => {
      if (e === document.body) return true;
      if (e.hasAttribute('data-cap') || e.hasAttribute('data-text')) return true;
      if (e instanceof SVGElement && !(e instanceof SVGSVGElement)) return false;
      const p = st(e).position; return p === 'absolute' || p === 'fixed';
    };
    const rootOf = e => { const mk = e.closest('[data-cap],[data-text]'); if (mk) return mk; while (e && !isRoot(e)) e = e.parentElement; return e || document.body; };
    const idxOf = (root, n) => {
      if (!order.has(n)) {
        const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let c = counts.get(root) || 0, m;
        while ((m = w.nextNode())) if (!order.has(m)) order.set(m, c++);
        counts.set(root, c);
        if (!order.has(n)) order.set(n, c++), counts.set(root, c);
      }
      return order.get(n);
    };
    const blocks = new Map(), clips = [], unloaded = [], seenClip = new Set();
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const text = n.nodeValue; if (!text || !text.trim()) continue;
      const pe = n.parentElement; if (!pe || SKIP.has(pe.tagName) || pe.id === '__fontprobe') continue;
      const s = st(pe);
      if (s.visibility !== 'visible' || s.display === 'none') continue;
      const op = opOf(pe); if (op < 0.3) continue;
      let rs;
      if (pe instanceof SVGElement) rs = [pe.getBoundingClientRect()];
      else { const rg = document.createRange(); rg.selectNodeContents(n); rs = [...rg.getClientRects()]; }
      // what is actually painted: cut each box by the ancestors that clip (overflow != visible), e.g. a clipped label, the frame (#root)
      for (let e = pe; e && e !== document.documentElement; e = e.parentElement) {
        const es = st(e);
        if (es.overflowX === 'visible' && es.overflowY === 'visible') continue;
        const c = e.getBoundingClientRect();
        rs = rs.map(r => { const x0 = Math.max(r.left, c.left), y0 = Math.max(r.top, c.top), x1 = Math.min(r.right, c.right), y1 = Math.min(r.bottom, c.bottom);
          return { left: x0, top: y0, width: x1 - x0, height: y1 - y0, right: x1, bottom: y1 }; });
      }
      rs = rs.filter(r => r.width >= 1 && r.height >= 1 && r.right > 0 && r.bottom > 0 && r.left < 1080 && r.top < 1920);
      if (!rs.length) continue;
      const root = rootOf(pe), id = idOf(root);
      let bl = blocks.get(root);
      if (!bl) { bl = { id, root, cap: root.getAttribute && root.getAttribute('data-cap'), tag: root.tagName.toLowerCase(), full: (root.textContent || '').replace(/\s+/g, ''), nodes: [] }; blocks.set(root, bl); }
      const font = `${s.fontStyle} ${s.fontWeight} ${s.fontFamily}`;
      if (!document.fonts.check(`${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`, text)) unloaded.push({ id, text: text.slice(0, 40), font });
      bl.nodes.push({ i: idxOf(root, n), text, op: +op.toFixed(2), fs: +parseFloat(s.fontSize).toFixed(1), font, rects: rs.map(r => [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]) });
      // clipping: the text's own boxes (up to its block root) that cut it off (overflow != visible) or that it spills out of (visible box)
      for (let e = pe; e; e = e.parentElement) {
        if (!(e instanceof SVGElement) && !seenClip.has(e) && st(e).display !== 'inline' && e.clientWidth > 0) {
          seenClip.add(e);
          const es = st(e), hidden = es.overflowX !== 'visible' || es.overflowY !== 'visible';
          const bg = /rgba?\(/.test(es.backgroundColor) && !/,\s*0\)$/.test(es.backgroundColor) && es.backgroundColor !== 'transparent' || es.backgroundImage !== 'none' || parseFloat(es.borderTopWidth) > 0;
          const dx = e.scrollWidth - e.clientWidth, dy = e.scrollHeight - e.clientHeight;
          if ((hidden || bg) && (dx > 2 || (hidden && dy > 2))) { const r = e.getBoundingClientRect(); clips.push({ id, hidden, dx, dy, text: (e.textContent || '').replace(/\s+/g, '').slice(0, 30), box: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] }); }
        }
        if (e === root) break;
      }
    }
    // overlaps between different blocks, both nearly opaque (>= 0.85), not hidden behind something opaque at the overlap
    const opaque = e => {
      if (opOf(e) < 0.6) return false;
      const es = st(e), tag = e.tagName.toLowerCase();
      if (e instanceof SVGGraphicsElement && !(e instanceof SVGSVGElement) && !['g', 'text', 'tspan', 'textPath'].includes(tag)) return es.fill !== 'none' && +es.fillOpacity >= 0.6;
      const m = es.backgroundColor.match(/rgba?\(([^)]+)\)/);
      if (m) { const p = m[1].split(',').map(Number); if ((p.length > 3 ? p[3] : 1) >= 0.6) return true; }
      return es.backgroundImage !== 'none';
    };
    const covered = (x, y, A, B) => {      // -> {hid: the lower text is hidden behind something opaque, top: id of the upper block}
      let top = null;
      for (const e of document.elementsFromPoint(x, y)) {
        const inA = A.root.contains(e), inB = B.root.contains(e);
        if (!top) { if (inA && inB) return { hid: false, top: null }; if (inA) top = A; else if (inB) top = B; else if (opaque(e)) return { hid: true, top: null }; continue; }
        const low = top === A ? B : A;
        if (low.root.contains(e)) return { hid: false, top: top.id };
        if (opaque(e)) return { hid: true, top: top.id };
      }
      return { hid: false, top: top && top.id };
    };
    const list = [...blocks.values()], overlaps = [];
    for (let a = 0; a < list.length; a++) for (let b = a + 1; b < list.length; b++) {
      const A = list[a], B = list[b];
      if (A.root.contains(B.root) || B.root.contains(A.root)) continue;
      let best = null;
      for (const na of A.nodes) if (na.op >= 0.85) for (const ra of na.rects) for (const nb of B.nodes) if (nb.op >= 0.85) for (const rb of nb.rects) {
        const x0 = Math.max(ra[0], rb[0]), y0 = Math.max(ra[1], rb[1]), x1 = Math.min(ra[0] + ra[2], rb[0] + rb[2]), y1 = Math.min(ra[1] + ra[3], rb[1] + rb[3]);
        if (x1 <= x0 || y1 <= y0) continue;
        const area = (x1 - x0) * (y1 - y0), frac = area / Math.min(ra[2] * ra[3], rb[2] * rb[3]);
        if (!best || frac > best.frac) best = { area, frac, x: (x0 + x1) / 2, y: (y0 + y1) / 2, ta: na.text, tb: nb.text };
      }
      if (best && best.area >= 150 && best.frac >= 0.12) overlaps.push({ a: A.id, b: B.id, frac: +best.frac.toFixed(2), area: Math.round(best.area), x: Math.round(best.x), y: Math.round(best.y), ta: best.ta.slice(0, 20), tb: best.tb.slice(0, 20), ...(c => ({ covered: c.hid, top: c.top }))(covered(best.x, best.y, A, B)) });
    }
    // captions (data-cap) hidden behind something opaque: probe up to 12 points spread over the caption's text boxes
    const capHidden = [];
    for (const B of list) {
      if (B.cap == null) continue;
      const pts = B.nodes.filter(n => n.op >= 0.85).flatMap(n => n.rects).flatMap(r => r[2] > 3 * r[3] ? [1, 3, 5].map(k => [r[0] + r[2] * k / 6, r[1] + r[3] / 2]) : [[r[0] + r[2] / 2, r[1] + r[3] / 2]])
        .filter(p => p[0] >= 0 && p[0] < 1080 && p[1] >= 0 && p[1] < 1920);
      const pick = pts.length <= 12 ? pts : Array.from({ length: 12 }, (_, k) => pts[Math.round(k * (pts.length - 1) / 11)]);
      let hit = 0, by = '';
      for (const [x, y] of pick) for (const e of document.elementsFromPoint(x, y)) {
        if (B.root.contains(e)) break;
        if (e.contains(B.root) || e.closest('[data-cap]')) break;     // the next caption page sliding over this one is a page turn, not a defect
        if (opaque(e)) { hit++; by = by || (e.id ? '#' + e.id : e.tagName.toLowerCase()) + ((e.textContent || '').trim() ? ' 「' + e.textContent.trim().slice(0, 12) + '」' : ''); break; }
      }
      if (hit) capHidden.push({ id: B.id, points: pick.length, hidden: hit, by });
    }
    return { t, blocks: list.map(b => ({ id: b.id, cap: b.cap, tag: b.tag, full: b.full.slice(0, 400), nodes: b.nodes })), overlaps, clips, capHidden, unloaded: unloaded.slice(0, 20) };
  };
}
(async () => {
  await new Promise(r => server.listen(PORT, '127.0.0.1', r));
  try {
    fs.mkdirSync(OUT, { recursive: true });
    if (mode === 'sheet') {
      const b = await chromium.launch(); const [pg, errs] = await open(b);
      const info = await pg.evaluate('({D:window.__film.D,missing:window.__film.missing,events:window.__film.events.length})');
      const out = process.env.SHEET_DIR || path.join(OUT, 'sheet'); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });   // SHEET_DIR: per-agent folder when several builders render at once
      for (const t of arg.split(',').map(Number)) { await pg.evaluate(t => window.__film.seek(t), t); await pg.screenshot({ path: `${out}/t${t.toFixed(2).replace('.', '_')}.png` }); }
      console.log(JSON.stringify(info), 'errors', JSON.stringify(errs.slice(0, 8))); await b.close();
    } else if (mode === 'frames') {
      const workers = +arg || 4;
      const b0 = await chromium.launch(); const [p0, e0] = await open(b0);
      const meta = await p0.evaluate('({D:window.__film.D,events:window.__film.events,missing:window.__film.missing,music:window.__film.music||null})'); await b0.close();
      if (meta.missing.length) throw new Error('missing assets: ' + meta.missing.join(', '));
      if (e0.length) console.log('page warnings:', JSON.stringify(e0.slice(0, 8)));
      fs.writeFileSync(path.join(OUT, 'events.json'), JSON.stringify(meta.events, null, 1));
      if (meta.music) fs.writeFileSync(path.join(OUT, 'music.json'), JSON.stringify(meta.music, null, 1));
      const N = Math.ceil(meta.D * FPS), out = path.join(OUT, 'frames'); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
      const t0 = Date.now();
      await Promise.all(Array.from({ length: workers }, async (_, w) => {
        const b = await chromium.launch(); const [pg, errs] = await open(b);
        const lo = Math.floor(N * w / workers), hi = Math.floor(N * (w + 1) / workers);   // contiguous chunks: each worker seeks forward only
        for (let i = lo; i < hi; i++) { await pg.evaluate(t => window.__film.seek(t), i / FPS); await pg.screenshot({ path: `${out}/f${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 93 }); }
        if (errs.length) console.log('worker', w, 'errors', JSON.stringify(errs.slice(0, 3))); await b.close();
      }));
      fs.writeFileSync(path.join(OUT, 'frames.json'), JSON.stringify({ D: meta.D, N, fps: FPS }));
      console.log('frames', N, 'fps', FPS, 'D', meta.D, 'events', meta.events.length, 'sec', ((Date.now() - t0) / 1000).toFixed(1));
    } else if (mode === 'export') {       // events.json + music.json only (no frames): for audio work
      const b = await chromium.launch(); const [pg, errs] = await open(b);
      const meta = await pg.evaluate('({D:window.__film.D,events:window.__film.events,music:window.__film.music})'); await b.close();
      fs.writeFileSync(path.join(OUT, 'events.json'), JSON.stringify(meta.events, null, 1));
      fs.writeFileSync(path.join(OUT, 'music.json'), JSON.stringify(meta.music, null, 1));
      console.log('exported events', meta.events.length, 'cues', meta.music.cues.length, 'D', meta.D, 'errors', JSON.stringify(errs.slice(0, 8)));
    } else if (mode === 'scan') {         // 2026-12-18, check.py: every visible DOM/SVG text box at every STEP s + font coverage -> scan.json
      const step = +arg || 0.25;
      const b = await chromium.launch(); const [pg, errs] = await open(b);
      await pg.addStyleTag({ content: '*{pointer-events:auto !important}' });   // elementsFromPoint (occlusion test) skips pointer-events:none layers
      await pg.evaluate(`(${scanLib.toString()})()`);
      const D = await pg.evaluate('window.__film.D');
      const samples = [];
      for (let k = 0; k * step <= D + 1e-6; k++) {
        const t = +(k * step).toFixed(4);
        await pg.evaluate(t => window.__film.seek(t), t);
        samples.push(await pg.evaluate(t => window.__scan(t), t));
      }
      // font coverage: every character drawn with each font spec, rendered in a probe element; CDP says which platform fonts drew it
      const specs = {};
      for (const s of samples) for (const bl of s.blocks) for (const n of bl.nodes) { const k = n.font; (specs[k] = specs[k] || new Set()); for (const ch of n.text) if (ch.trim()) specs[k].add(ch); }
      const cdp = await pg.context().newCDPSession(pg); await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
      const probe = async (font, text) => {
        await pg.evaluate(([font, text]) => window.__probe(font, text), [font, text]);
        await pg.evaluate(([font, text]) => document.fonts.load(font.replace(/^(\S+ \S+) /, '$1 64px '), text).catch(() => null), [font, text]);
        await pg.evaluate(([font, text]) => window.__probe(font, text), [font, text]);
        const { root } = await cdp.send('DOM.getDocument', { depth: 1 });
        const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: '#__fontprobe' });
        return (await cdp.send('CSS.getPlatformFontsForNode', { nodeId })).fonts;
      };
      const fonts = [];
      for (const font in specs) {
        const chars = [...specs[font]].join('');
        // one character at a time (a mixed string reports only the primary family). custom = a web font from the page's @font-face
        // (its family may read 'Zen Maru Gothic Black'); anything else is a system fallback that differs between machines.
        let fallback = ''; const fams = {};
        for (const ch of chars) {
          const u = await probe(font, ch);
          for (const f of u) fams[f.familyName + (f.isCustomFont ? '' : ' (system)')] = (fams[f.familyName + (f.isCustomFont ? '' : ' (system)')] || 0) + f.glyphCount;
          if (u.some(f => !f.isCustomFont) || !u.some(f => f.isCustomFont && f.glyphCount > 0)) fallback += ch;
        }
        fonts.push({ font, chars: [...chars].length, platform: fams, fallback });
      }
      const hasCapMarkers = await pg.evaluate('!!document.querySelector("[data-cap]")');
      fs.writeFileSync(path.join(OUT, 'scan.json'), JSON.stringify({ D, step, hasCapMarkers, samples, fonts, errors: errs.slice(0, 20) }));
      console.log('scan', samples.length, 'samples', 'fonts', fonts.length, 'errors', JSON.stringify(errs.slice(0, 8))); await b.close();
    } else throw new Error('mode must be sheet, frames, export or scan');
  } finally { server.close(); }
})().catch(e => { console.error(e); process.exit(1); });

// usage: node render.cjs <project> sheet t1,t2,...   stills -> promos/<project>/build/sheet
//        node render.cjs <project> frames [WORKERS]   all frames (30 fps) + events.json + grid.json -> promos/<project>/build
// Serves promos/ over http so a film can load ../../vox-shorts/engine, ../generated-images and timing.json.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), PORT = +(process.env.PORT || 8782), FPS = 30;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf' };
const server = http.createServer((q, r) => {
  const p = path.normalize(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])));
  if (!p.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
});
const [proj, mode, arg] = process.argv.slice(2);
const OUT = path.join(ROOT, proj, 'build');
async function open(browser) {
  const pg = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto(`http://127.0.0.1:${PORT}/${proj}/${process.env.FILM || 'film'}/index.html`);
  await pg.waitForFunction('window.__film || window.__initError', null, { timeout: 120000 });
  const ie = await pg.evaluate('window.__initError'); if (ie) throw new Error(ie);
  return [pg, errs];
}
(async () => {
  await new Promise(r => server.listen(PORT, '127.0.0.1', r));
  try {
    fs.mkdirSync(OUT, { recursive: true });
    if (mode === 'sheet') {
      const b = await chromium.launch(); const [pg, errs] = await open(b);
      const info = await pg.evaluate('({D:window.__film.D,missing:window.__film.missing,grid:window.__film.grid,events:window.__film.events.length})');
      const out = path.join(OUT, 'sheet'); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
      for (const t of arg.split(',').map(Number)) { await pg.evaluate(t => window.__film.seek(t), t); await pg.screenshot({ path: `${out}/t${t.toFixed(2).replace('.', '_')}.png` }); }
      console.log(JSON.stringify(info), 'errors', errs.slice(0, 5)); await b.close();
    } else if (mode === 'frames') {
      const workers = +arg || 4;
      const b0 = await chromium.launch(); const [p0] = await open(b0);
      const meta = await p0.evaluate('({D:window.__film.D,events:window.__film.events,grid:window.__film.grid,missing:window.__film.missing})'); await b0.close();
      if (meta.missing.length) throw new Error('missing images: ' + meta.missing.join(', '));
      fs.writeFileSync(path.join(OUT, 'events.json'), JSON.stringify(meta.events, null, 1));
      fs.writeFileSync(path.join(OUT, 'grid.json'), JSON.stringify(meta.grid, null, 1));
      const N = Math.ceil(meta.D * FPS), out = path.join(OUT, 'frames'); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
      const t0 = Date.now();
      await Promise.all(Array.from({ length: workers }, async (_, w) => {
        const b = await chromium.launch(); const [pg, errs] = await open(b);
        for (let i = w; i < N; i += workers) { await pg.evaluate(t => window.__film.seek(t), i / FPS); await pg.screenshot({ path: `${out}/f${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 }); }
        if (errs.length) console.log('worker', w, 'errors', errs.slice(0, 3)); await b.close();
      }));
      fs.writeFileSync(path.join(OUT, 'frames.json'), JSON.stringify({ D: meta.D, N, fps: FPS }));
      console.log('frames', N, 'D', meta.D, 'events', meta.events.length, 'sec', ((Date.now() - t0) / 1000).toFixed(1));
    } else throw new Error('mode must be sheet or frames');
  } finally { server.close(); }
})().catch(e => { console.error(e); process.exit(1); });

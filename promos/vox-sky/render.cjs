// usage: node render.cjs sheet t1,t2,...   (stills into build/sheet)
//        node render.cjs frames [WORKERS]   (all frames at 30 fps into build/frames, JPEG q92)
// Serves this folder over http so film/index.html can load ../generated-images and timing.json.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const HERE = __dirname, PORT = +(process.env.PORT || 8781), FPS = 30;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf' };
const server = http.createServer((q, r) => {
  const p = path.normalize(path.join(HERE, decodeURIComponent(q.url.split('?')[0])));
  if (!p.startsWith(HERE)) { r.writeHead(403); return r.end(); }
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
});
async function open(browser) {
  const pg = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto(`http://127.0.0.1:${PORT}/film/index.html`);
  await pg.waitForFunction('window.__film || window.__initError', null, { timeout: 90000 });
  const ie = await pg.evaluate('window.__initError'); if (ie) throw new Error(ie);
  return [pg, errs];
}
(async () => {
  await new Promise(r => server.listen(PORT, '127.0.0.1', r));
  const [mode, arg] = process.argv.slice(2);
  try {
    if (mode === 'sheet') {
      const b = await chromium.launch(); const [pg, errs] = await open(b);
      const info = await pg.evaluate('({D:window.__film.D,provisional:window.__film.provisional,missing:window.__film.missing})');
      const out = path.join(HERE, 'build', 'sheet'); fs.mkdirSync(out, { recursive: true });
      for (const t of arg.split(',').map(Number)) { await pg.evaluate(t => window.__film.seek(t), t); await pg.screenshot({ path: `${out}/t${t.toFixed(2).replace('.', '_')}.png` }); }
      console.log(JSON.stringify(info), 'errors', errs.slice(0, 5)); await b.close();
    } else if (mode === 'frames') {
      const workers = +arg || 4;
      const b0 = await chromium.launch(); const [p0] = await open(b0); const D = await p0.evaluate('window.__film.D'); await b0.close();
      const N = Math.ceil(D * FPS), out = path.join(HERE, 'build', 'frames'); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
      const t0 = Date.now();
      await Promise.all(Array.from({ length: workers }, async (_, w) => {
        const b = await chromium.launch(); const [pg, errs] = await open(b);
        for (let i = w; i < N; i += workers) { await pg.evaluate(t => window.__film.seek(t), i / FPS); await pg.screenshot({ path: `${out}/f${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 }); }
        if (errs.length) console.log('worker', w, 'errors', errs.slice(0, 3)); await b.close();
      }));
      fs.writeFileSync(path.join(HERE, 'build', 'frames.json'), JSON.stringify({ D, N, fps: FPS }));
      console.log('frames', N, 'D', D, 'sec', ((Date.now() - t0) / 1000).toFixed(1));
    } else throw new Error('mode must be sheet or frames');
  } finally { server.close(); }
})().catch(e => { console.error(e); process.exit(1); });

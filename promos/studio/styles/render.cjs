// node render.cjs <film> sheet t1,t2,..  → build/<film>/sheet/*.png    node render.cjs <film> frames [workers] → build/<film>/frames/*.jpg + meta.json
// node render.cjs <film> texts          → build/<film>/texts.json（0.1 秒ごとの文字の箱）　PORT で並行可
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), FPS = +(process.env.FPS || 60), [film, mode, arg] = process.argv.slice(2), OUT = path.join(__dirname, 'build', process.env.VAR ? `${film}-${process.env.VAR}` : film);
// VAR=A などを付けると build/<film>-A/spec.json の warp（出来上がりの秒 → film の秒）どおりに時間を伸び縮みさせて書き出す
const SPEC = process.env.VAR ? JSON.parse(fs.readFileSync(path.join(OUT, 'spec.json'))) : null;
const TY = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const REPO = path.resolve(ROOT, '..');
const srv = http.createServer((q, r) => { const p = path.normalize(path.join(REPO, decodeURIComponent(q.url.split('?')[0]))); if (!p.startsWith(REPO)) { r.writeHead(403); return r.end(); } fs.readFile(p, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TY[path.extname(p)] || 'application/octet-stream' }); r.end(e ? '' : d); }); });
const ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
async function open(b) {
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }), errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/studio/styles/index.html?film=${film}`); await p.waitForFunction('window.__film||window.__initError', null, { timeout: 90000 });
  const e = await p.evaluate('window.__initError'); if (e) throw new Error(e); return [p, errs];
}
const save = (f, u) => fs.writeFileSync(f, Buffer.from(u.slice(u.indexOf(',') + 1), 'base64'));
(async () => {
  await new Promise(r => srv.listen(+(process.env.PORT || 0), '127.0.0.1', r)); fs.mkdirSync(OUT, { recursive: true });
  try {
    if (mode === 'sheet' || mode === 'texts') {
      const b = await chromium.launch({ args: ARGS }), [p, errs] = await open(b), m = await p.evaluate('({D:__film.D,missing:__film.missing})');
      if (mode === 'sheet') { const d = path.join(OUT, 'sheet'); fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true }); for (const t of arg.split(',').map(Number)) save(`${d}/t${t.toFixed(2)}.png`, await p.evaluate(t => __film.shot(t), t)); }
      else { const L = []; for (let t = 0; t <= m.D + 1e-6; t += .1) L.push({ t: +t.toFixed(2), texts: await p.evaluate(t => __film.texts(t), t) }); fs.writeFileSync(path.join(OUT, 'texts.json'), JSON.stringify(L)); }
      console.log(film, JSON.stringify(m), 'errors', JSON.stringify(errs.slice(0, 5))); await b.close(); if (errs.length || m.missing.length) process.exitCode = 1;
    } else {
      const n = +arg || 4, d = path.join(OUT, 'frames'); fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true }); const t0 = Date.now(); let D, meta;
      await Promise.all(Array.from({ length: n }, async (_, w) => {
        const b = await chromium.launch({ args: ARGS }), [p, errs] = await open(b); const m = await p.evaluate('({D:__film.D,sfx:__film.sfx,beats:__film.beats,scenes:__film.scenes,style:__film.style,missing:__film.missing})'); D = m.D; meta = m;
        const N = Math.round((SPEC ? SPEC.D : D) * FPS); for (let i = w; i < N; i += n) save(`${d}/f${String(i).padStart(5, '0')}.jpg`, await p.evaluate(t => __film.shot(t), SPEC ? SPEC.warp[Math.min(SPEC.warp.length - 1, Math.round(i * 60 / FPS))][1] : i / FPS));
        if (errs.length) throw new Error(errs[0]); await b.close();
      }));
      fs.writeFileSync(path.join(OUT, 'meta.json'), JSON.stringify(Object.assign({ fps: FPS }, meta), null, 1)); console.log(film, 'frames', Math.round(D * FPS), 'sec', ((Date.now() - t0) / 1000).toFixed(0));
    }
  } finally { srv.close(); }
})().catch(e => { console.error(String(e).slice(0, 1500)); process.exit(1); });

// Dibuja la capa HUD (hud.html) cuadro a cuadro en PNG transparente: node hud.mjs [fps] [solo=t1,t2,...]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import {createRequire} from 'node:module';
const require = createRequire(import.meta.url); const {chromium} = require('playwright');
const dir = path.dirname(new URL(import.meta.url).pathname), fps = +(process.argv[2] || 30), solo = process.argv[3];
const tipos = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf'};
const srv = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(dir) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, {'Content-Type': tipos[path.extname(f)] || 'application/octet-stream'}); fs.createReadStream(f).pipe(r); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.error('ERROR', e.message));
await p.goto(`http://127.0.0.1:${srv.address().port}/hud.html`); await p.waitForFunction('window.READY === true', null, {timeout: 60000});
const J = JSON.parse(fs.readFileSync(path.join(dir, 'tiempos.json'))), out = path.join(dir, 'hud'); fs.mkdirSync(out, {recursive: true});
const ts = solo ? solo.split(',').map(Number) : Array.from({length: Math.round(J.B.end * fps)}, (_, i) => i / fps);
for (const [i, t] of ts.entries()) {
  const d = await p.evaluate(t => { window.draw(t); return document.getElementById('c').toDataURL('image/png'); }, t);
  fs.writeFileSync(path.join(out, solo ? `t-${t.toFixed(2)}.png` : `${String(i).padStart(5, '0')}.png`), Buffer.from(d.split(',')[1], 'base64'));
}
console.log('HUD:', ts.length, 'cuadros'); await b.close(); srv.close();

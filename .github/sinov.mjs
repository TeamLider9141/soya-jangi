// O‘rnatilgan o‘yinni tekshiradi: server yoqildimi, sahifa repodagi bilan bir xilmi, ikki o‘yinchi kod bilan uchrashib jang boshlay oladimi.
// node sinov.mjs [port] [necha soniya kutish]
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const [port = 3000, wait = 240] = process.argv.slice(2), url = `http://localhost:${port}`;
const sleep = ms => new Promise(ok => setTimeout(ok, ms));

let health;
for (const end = Date.now() + wait * 1000; !health && Date.now() < end;) health = await fetch(url + '/health').then(r => r.text()).catch(() => sleep(1000));
assert.match(health ?? 'server yoqilmadi', /^ok/);
assert.equal(await (await fetch(url)).text(), readFileSync(new URL('../soya-jangi.html', import.meta.url), 'utf8'), 'sahifa repodagidan farq qiladi');
// 3D qatlam fayllari: birortasi yetib bormasa, o‘yin 2D ko‘rinishda ochilib qoladi
for (const [, file] of readFileSync(new URL('../soya-jangi.html', import.meta.url), 'utf8').matchAll(/<script src="(uch\/[^"]+)"/g))
  assert.equal(await (await fetch(`${url}/${file}`)).text(), readFileSync(new URL('../' + file, import.meta.url), 'utf8'), file + ' repodagidan farq qiladi');

const open = () => new Promise((ok, no) => { const w = new WebSocket(url.replace('http', 'ws') + '/ws'); w.onopen = () => ok(w); w.onerror = no });
const next = (w, type) => new Promise(ok => w.addEventListener('message', function on(e) {
  const m = JSON.parse(e.data);
  if (m.t === type) { w.removeEventListener('message', on); ok(m) }
}));
const say = (w, m) => w.send(JSON.stringify(m));

const a = await open(), b = await open();
const room = next(a, 'room'); say(a, { t: 'new' });
const { code } = await room;
const joined = next(b, 'lobby'); say(b, { t: 'join', code });
await joined;
const start = Promise.all([next(a, 'start'), next(b, 'start')]);
for (const w of [a, b]) say(w, { t: 'ready', v: true });
const [x, y] = await start;
assert.deepEqual(x, y);
console.log(`ok: server yoqildi, sahifa to‘g‘ri, ikki o‘yinchi jang boshladi (${process.platform}, Node ${process.version})`);
process.exit(0);

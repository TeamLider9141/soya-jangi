// Soya jangi serveri: o‘yin sahifasini beradi va ikki o‘yinchini 3 xonali kod bilan bir xonaga ulaydi.
// Jangni server hisoblamaydi: ikkala qurilma bir xil hisoblaydi, server faqat bosilgan tugmalarni uzatadi.
// Shuning uchun bitta server yuzlab juftlikni ko‘taradi va xonalar bir-biriga ta’sir qilmaydi.
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path'), zlib = require('zlib'), { randomInt, randomBytes } = require('crypto');
const { WebSocketServer } = require('ws');

if (parseInt(process.versions.node) < 18) { console.error(`Node.js ${process.versions.node} eskirgan. https://nodejs.org saytidan LTS nusxasini o‘rnating.`); process.exit(1) }

const PORT = +process.env.PORT || 3000;
const PROXY = process.env.PROXY === '1';// server nginx kabi proksi ortida bo‘lsa, PROXY=1 qo‘ying
const PAGE = [process.env.PAGE, path.join(__dirname, 'soya-jangi.html'), path.join(__dirname, '..', 'soya-jangi.html')].find(p => p && fs.existsSync(p));
if (!PAGE) { console.error('soya-jangi.html topilmadi. Uni soya-server papkasining yoniga yoki ichiga qo‘ying.'); process.exit(1) }
// 3D qatlam fayllari sahifa yonidagi uch papkasida turadi. Faqat shu ro‘yxatdagilar beriladi.
const UCH = [path.join(path.dirname(PAGE), 'uch'), path.join(__dirname, '..', 'uch')].find(p => fs.existsSync(p));
const FILES = new Set(['three', 'odam', 'qiyofa', 'harakat', 'sahna', 'effekt', 'ovoz', 'yadro'].map(n => `/uch/${n}.js`)), packed = new Map();
if (!UCH) console.error('uch papkasi topilmadi: o‘yin 2D ko‘rinishda ochiladi.');
const HEROES = 4, STYLES = ['nur', 'temir', 'qum', 'muz', 'olov', 'tun', 'chaq', 'tosh', 'boron', 'kristall'];
const MAX_ROOMS = 500, IDLE = 30 * 60e3, MAX_RATE = 400, MAX_WRONG = 15, MAX_WRONG_IP = 300, STUCK = 64 * 1024;
// MAX_ROOMS kodlar sonidan (1000 ta) ancha kam bo‘lsin: bo‘sh kod qolmasa, uni qidirish hech qachon tugamaydi.
const HOLD_FIGHT = 25e3, HOLD_LOBBY = 180e3;// aloqasi uzilgan o‘yinchining joyi shuncha vaqt saqlanadi
const log = s => console.log(new Date().toTimeString().slice(0, 8), s);

// Docker, WSL va virtual mashina tarmoqlari telefonga ko‘rinmaydi, ularni ro‘yxatga qo‘shmaymiz.
// Linuxda ular nomidan, Windowsda MAC manzilidan taniladi (VirtualBox, VMware, Hyper-V va WSL).
const lan = () => {
  const all = Object.entries(os.networkInterfaces()).filter(([n]) => !/^(docker|br-|veth|virbr|vmnet|tun|tap)/.test(n))
    .flatMap(([, a]) => a).filter(a => a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.'));
  const real = all.filter(a => !/^(0a:00:27|00:50:56|00:15:5d)/i.test(a.mac));
  return (real.length ? real : all).map(a => `http://${a.address}:${PORT}`);
};

const rooms = new Map(), wrong = new Map();// kod -> xona, ip -> bir daqiqadagi noto‘g‘ri kodlar soni

const server = http.createServer((q, r) => {
  const u = q.url.split('?')[0];
  if (u === '/health') {
    const R = [...rooms.values()];
    return r.writeHead(200, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' })
      .end(`ok, ${R.length} xona, ${R.reduce((n, x) => n + x.p.filter(Boolean).length, 0)} o‘yinchi, ${R.filter(x => x.play).length} jang ketyapti\n`);
  }
  if (u === '/favicon.ico') return r.writeHead(204).end();
  if (UCH && FILES.has(u) && (q.method === 'GET' || q.method === 'HEAD')) {
    const file = path.join(UCH, path.basename(u));
    return fs.stat(file, (e, st) => {
      if (e) return r.writeHead(404).end();
      // Brauzer nusxani saqlaydi, lekin har ochilishda eskirmaganini so‘raydi: ikkala o‘yinchida bir xil fayl turadi.
      const tag = `"${st.size.toString(36)}-${Math.round(st.mtimeMs).toString(36)}"`, head = { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-cache', etag: tag, vary: 'accept-encoding', 'x-content-type-options': 'nosniff' };
      if (q.headers['if-none-match'] === tag) return r.writeHead(304, head).end();
      const gz = /\bgzip\b/.test(q.headers['accept-encoding'] || ''), was = packed.get(u);
      const give = b => r.writeHead(200, gz ? { ...head, 'content-encoding': 'gzip' } : head).end(q.method === 'HEAD' ? undefined : b);
      if (gz && was && was.tag === tag) return give(was.b);
      fs.readFile(file, (e, b) => {
        if (e) return r.writeHead(500).end();
        if (!gz) return give(b);
        zlib.gzip(b, (e, z) => { if (e) return r.writeHead(500).end(); packed.set(u, { tag, b: z }); give(z) });
      });
    });
  }
  if (u !== '/' || (q.method !== 'GET' && q.method !== 'HEAD')) return r.writeHead(404).end();
  fs.readFile(PAGE, (e, b) => {
    if (e) return r.writeHead(500).end();
    // no-store: ikkala o‘yinchida doim bir xil nusxa bo‘lishi shart
    r.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }).end(b);
  });
});

const send = (ws, m) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)) };
const ipOf = q => PROXY && q.headers['x-forwarded-for'] ? q.headers['x-forwarded-for'].split(',').pop().trim() : q.socket.remoteAddress;

function lobby(R) {
  R.at = Date.now();
  R.p.forEach((ws, i) => send(ws, { t: 'lobby', me: i, pick: R.pick, ready: R.ready, on: R.p.map(Boolean), hold: R.hold.map(Boolean) }));
}
// Joy butunlay bo‘shaydi: o‘yinchi o‘zi chiqdi yoki belgilangan vaqtda qaytmadi.
function free(R, i) {
  if (R.p[i]) R.p[i].room = null;
  R.p[i] = R.key[i] = null; R.hold[i] = 0; R.pick[i] = { h: 0, s: 'nur' }; R.ready = [false, false]; R.play = false;
  if (!R.p[1 - i] && !R.hold[1 - i]) { rooms.delete(R.code); return }
  send(R.p[1 - i], { t: 'gone' }); lobby(R);
}
const leave = ws => { if (ws.room) free(ws.room, ws.i) };
// Aloqa uzildi: joy egasi qaytguncha saqlanadi.
function drop(ws, why) {
  const R = ws.room; if (!R) return;
  ws.room = null; R.p[ws.i] = null; R.cut[ws.i] = Date.now(); R.hold[ws.i] = Date.now() + (R.play ? HOLD_FIGHT : HOLD_LOBBY); R.ready = [false, false];
  log(`xona ${R.code}: ${ws.i + 1}-o‘yinchining aloqasi uzildi (${why})${R.play ? ', jang paytida' : ''}`); lobby(R);
}
function seat(ws, R, i, back) {
  ws.room = R; ws.i = i; R.p[i] = ws; R.hold[i] = 0;
  send(ws, { t: 'room', code: R.code, key: R.key[i], back, urls: ws.local ? lan() : [] }); lobby(R);
}
const ON = {
  new(ws) {
    if (rooms.size >= MAX_ROOMS) return send(ws, { t: 'err', m: 'Server to‘la, keyinroq urinib ko‘ring' });
    leave(ws);
    let code; do code = String(randomInt(1000)).padStart(3, '0'); while (rooms.has(code));
    const R = { code, p: [null, null], key: [randomBytes(12).toString('hex'), null], hold: [0, 0], cut: [0, 0], pick: [{ h: 0, s: 'nur' }, { h: 0, s: 'nur' }], ready: [false, false], play: false, cur: null, at: Date.now(), n: 0 };
    rooms.set(code, R); seat(ws, R, 0);
  },
  join(ws, m) {
    // Cheklov asosan ulanish bo‘yicha: bitta internetdan kirgan ko‘p odamdan biri adashsa, qolganlarga xalaqit bermasin.
    if (ws.wrong >= MAX_WRONG || (wrong.get(ws.ip) || 0) >= MAX_WRONG_IP) return send(ws, { t: 'err', m: 'Juda ko‘p xato kod. Bir daqiqa kuting' });
    const R = rooms.get(String(m.code));
    if (!R) { ws.wrong++; wrong.set(ws.ip, (wrong.get(ws.ip) || 0) + 1); return send(ws, { t: 'err', m: 'Bunday xona yo‘q. Kodni tekshiring' }) }
    if (R === ws.room) return;
    // Avval butunlay bo‘sh joy, keyin (jang ketmayotgan bo‘lsa) aloqasi uzilgan o‘yinchining joyi.
    let i = [0, 1].findIndex(k => !R.p[k] && !R.hold[k]); if (i < 0 && !R.play) i = R.p.indexOf(null);
    if (i < 0) return send(ws, { t: 'err', m: 'Xona to‘la' });
    leave(ws); if (R.hold[i]) send(R.p[1 - i], { t: 'gone' });
    R.key[i] = randomBytes(12).toString('hex'); seat(ws, R, i);
  },
  // Aloqasi uzilgan o‘yinchi o‘z kaliti bilan joyiga qaytadi, jang davom etadi.
  back(ws, m) {
    const R = rooms.get(String(m.code)), i = R && typeof m.key === 'string' ? R.key.indexOf(m.key) : -1;
    if (i < 0) return send(ws, { t: 'lost', m: 'Xona yopilgan. Yangi xona yarating' });
    if (R.p[i] === ws) return;
    leave(ws); const old = R.p[i]; if (old) { old.room = null; old.terminate() } else log(`xona ${R.code}: ${i + 1}-o‘yinchi ${((Date.now() - R.cut[i]) / 1000).toFixed(1)} s da qaytdi`);
    seat(ws, R, i, true); for (const p of R.p) send(p, { t: 'back', play: R.play, start: R.play ? R.cur : null });
  },
  pick(ws, m) {
    const R = ws.room; if (!R || R.ready[ws.i]) return;
    if (!Number.isInteger(m.h) || m.h < 0 || m.h >= HEROES || !STYLES.includes(m.s)) return;
    R.pick[ws.i] = { h: m.h, s: m.s }; lobby(R);
  },
  ready(ws, m) {
    const R = ws.room; if (!R) return;
    R.ready[ws.i] = !!m.v; lobby(R);
    if (!R.ready[0] || !R.ready[1] || !R.p[0] || !R.p[1]) return;
    R.ready = [false, false]; R.n++; R.play = true;
    R.cur = { t: 'start', id: R.n, pick: R.pick.map(p => ({ ...p })), scene: randomInt(11) };
    R.p.forEach(p => send(p, R.cur));
  },
  // Jang tugagach har qurilma o‘z ko‘rsatkichini aytadi: kimdir “qotdi” desa, sababi shu yerda ko‘rinadi.
  over(ws, m) {
    const R = ws.room; if (!R || !R.n || ws.told === R.code + R.n) return;
    ws.told = R.code + R.n; R.play = false; const f = k => Math.max(0, Math.min(1e6, Math.round(+m[k]) || 0));
    log(`xona ${R.code}, ${R.n}-jang, ${ws.i + 1}-o‘yinchi: ${{ end: 'tugadi', gone: 'raqib chiqdi', bad: 'HISOB MOS KELMADI', cut: 'aloqa tiklanmadi' }[m.why] || 'chiqdi'}, ${Math.round(f('n') / 60)} s, ${f('fps')} kadr/s, ping ${f('rtt')} ms, raqibni ${(f('wait') / 60).toFixed(1)} s kutdi`);
  },
  leave
};

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 512, perMessageDeflate: false });
wss.on('error', () => {});// ws serverning xatosini takrorlaydi, xabarni pastdagi server.on('error') chiqaradi
wss.on('connection', (ws, q) => {
  ws.ip = ipOf(q); ws.local = /^(::1|127\.|::ffff:127\.)/.test(q.socket.remoteAddress) && !PROXY;
  ws.miss = ws.count = ws.wrong = 0;
  ws.on('pong', () => { ws.miss = 0 });
  ws.on('error', () => {});
  ws.on('close', c => drop(ws, c));
  ws.on('message', (d, bin) => {
    if (++ws.count > MAX_RATE) return ws.terminate();
    ws.miss = 0;
    if (bin) {
      const o = ws.room && ws.room.p[1 - ws.i]; if (!o || o.readyState !== 1) return;
      ws.room.at = Date.now();
      // Tarmog‘i tiqilib qolgan qurilma xotirani to‘ldirmasin: uziladi va qayta ulanib davom etadi.
      if (o.bufferedAmount > STUCK) return o.terminate();
      return o.send(d, { binary: true });
    }
    let m; try { m = JSON.parse(d) } catch { return }
    // Bitta xonadagi xato qolgan janglarni to‘xtatmasin.
    try { if (m && Object.hasOwn(ON, m.t)) ON[m.t](ws, m) } catch (e) { console.error(e); ws.terminate() }
  });
});
setInterval(() => { for (const ws of wss.clients) ws.count = 0 }, 1000).unref();
setInterval(() => { wrong.clear(); for (const ws of wss.clients) ws.wrong = 0 }, 60e3).unref();
// Javob bermay qolgan qurilma 15 soniyada uzilgan hisoblanadi.
setInterval(() => { for (const ws of wss.clients) { if (++ws.miss > 3) { ws.terminate(); continue } ws.ping(); send(ws, { t: 'hi' }) } }, 5000).unref();
setInterval(() => {
  const now = Date.now();
  for (const R of rooms.values()) {
    for (const i of [0, 1]) if (R.hold[i] && now > R.hold[i]) free(R, i);
    if (now - R.at > IDLE) { for (const ws of R.p) if (ws) { ws.room = null; send(ws, { t: 'lost', m: 'Xona uzoq bo‘sh turgani uchun yopildi' }) } rooms.delete(R.code) }
  }
}, 1000).unref();

server.on('error', e => {
  console.error(e.code !== 'EADDRINUSE' ? e.message : `${PORT}-port band. Server boshqa oynada ochiq bo‘lsa, o‘shani yoping.\nBoshqa port bilan yoqish: ${process.platform === 'win32' ? 'set PORT=3100&& npm start' : 'PORT=3100 npm start'}`);
  process.exit(1);
});
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Soya jangi serveri ishlayapti.\n  Shu kompyuterda:  http://localhost:${PORT}`);
  for (const u of lan()) console.log(`  Telefonda:        ${u}`);
});

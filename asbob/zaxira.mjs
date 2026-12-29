// Zaxira holatlar: ?2d, uch papkasi yo'q, file:// dan ochish. Har birida jang boshlanadi va xato yig'iladi.
import {brauzer,OY} from './chr.mjs';import http from 'node:http';import fs from 'node:fs';
const B=await brauzer(55),sl=ms=>new Promise(r=>setTimeout(r,ms)),init=`localStorage.setItem('soya2',JSON.stringify({v:2,v3:1,seen:1,lvl:12,off:[],own:[0],hero:0,coin:0,dif:1}))`;
const yoq=http.createServer((q,r)=>q.url==='/'?r.writeHead(200,{'content-type':'text/html; charset=utf-8'}).end(fs.readFileSync(OY+'/soya-jangi.html')):r.writeHead(404).end()).listen(0,'127.0.0.1');await sl(200);
for(const [n,u] of [['2d',(process.env.SAYT||'http://127.0.0.1:3000/')+'?2d'],['uchsiz',`http://127.0.0.1:${yoq.address().port}/`],['fayl','file://'+OY+'/soya-jangi.html']]){
const P=await B.page(u,1200,675,false,u.startsWith('file')?undefined:init);await sl(900);
await P.ev(`document.querySelectorAll('dialog[open]').forEach(d=>d.close());start(false,3,false);document.querySelectorAll('dialog[open]').forEach(d=>d.close());1`);await sl(3200);
await P.ev(`strike(P,'p');1`);await sl(300);await P.shot('zx_'+n);console.log(n,JSON.stringify(await P.ev(`({U3,state,tick,three:typeof THREE,yadro:typeof Yadro})`)))}
console.log([...new Set(B.log)].join('\n').slice(0,1500)||'xatosiz');process.exit(0)

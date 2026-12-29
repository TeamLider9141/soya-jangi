// Ikki o‘yinchi haqiqiy server orqali jang qiladi: hisob mosligi, takrorlangan ta’sirlar va xatolar tekshiriladi.
// node tarmoq.mjs [soniya=35] [kechikish=60]
import {brauzer} from './chr.mjs';
const S=+process.argv[2]||35,K=+process.argv[3]||60,sl=ms=>new Promise(r=>setTimeout(r,ms)),B=await brauzer(S+45);
const init=(h,gq)=>`localStorage.setItem('soya2',JSON.stringify({v:2,v3:1,seen:1,gq:${gq},lvl:1,off:[],own:[0,1,2,3],hero:${h},coin:0,dif:1}));
{const o=WebSocket.prototype.send;let bo=0;WebSocket.prototype.send=function(d){const t=performance.now(),at=Math.max(bo,t+${K}/2+Math.random()*${K}/2);bo=at;const c=typeof d==='string'?d:d.slice?d.slice():d;setTimeout(()=>{if(this.readyState===1)o.call(this,c)},at-t)}}`;
const A=await B.page((process.env.SAYT||'http://127.0.0.1:3000/'),900,506,false,init(0,1)),C=await B.page((process.env.SAYT||'http://127.0.0.1:3000/'),900,506,false,init(1,0));
await A.ev(`$('duo').click();$('nnew').click();1`);await sl(900);const code=await A.ev('room.code');
await C.ev(`$('duo').click();$('ncode').value='${code}';$('nform').requestSubmit();1`);await sl(1200);
await A.ev(`tell({t:'pick',h:0,s:'olov'});1`);await C.ev(`tell({t:'pick',h:2,s:'tun'});1`);await sl(500);await A.shot('n_xona');
for(const p of[A,C])await p.ev(`$('netgo').click();1`);await sl(1500);
// tasodifiy tugmalar; ta’sirlar sanaladi
const bot=`window.R={ev:{},maxredo:0,chk:0,bad:0,n:0,ko:0};{const e=Effekt.ev;Effekt.ev=(k,...a)=>{R.ev[k]=(R.ev[k]||0)+1;return e(k,...a)};
window.bt=setInterval(()=>{if(!NET)return;R.redo=NET.redo;R.chk=NET.chk;R.n=NET.n;R.idle=NET.idle;const K='l r d c'.split(' ');const yon=opp(P).x>P.x?'r':'l',uz=Math.abs(P.x-opp(P).x)>190;for(const k of K)keys[k]=k===yon?uz||Math.random()<.3:Math.random()<(k==='d'?.06:k==='c'?.05:.08);R.w=wins.join();R.m=Math.max(R.m||0,wins[0]+wins[1]);R.last=R.last||0;const A=HITK;if(Math.random()<.8)NET.bits|=BIT[A[Math.random()*A.length|0]];if(Math.random()<.12)NET.bits|=BIT.u},90)}1`;
await A.ev(bot);await C.ev(bot);
const t0=Date.now();let k=0;while(Date.now()-t0<S*1000){await sl(S*250);k++;if(k<4)await A.shot('n_'+k)}
const g='({...R,net:!!NET,msg:room&&room.msg,state,wins,rtt:Math.round(rtt),bad:NET&&NET.bad})',a=await A.ev(g),c=await C.ev(g);
await A.shot('n_oxir');console.log(JSON.stringify(a));console.log(JSON.stringify(c));console.log([...new Set(B.log)].join('\n').slice(0,2500)||'xatosiz');process.exit(0)

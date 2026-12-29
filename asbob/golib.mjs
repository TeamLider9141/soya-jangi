// Haqiqiy halqada g'alaba: natija tugmalari yozuv va g'olib bilan to'qnashmaydimi
import {brauzer} from './chr.mjs';const B=await brauzer(50),sl=ms=>new Promise(r=>setTimeout(r,ms));
const bir=async(n,W,H,T)=>{const P=await B.page((process.env.SAYT||'http://127.0.0.1:3000/'),W,H,T,`localStorage.setItem('soya2',JSON.stringify({v:2,v3:1,seen:1,gq:1,lvl:20,off:[],own:[0,1],hero:1,coin:0,dif:1}))`);await sl(700);
await P.ev(`for(let n=1;n<=100;n++)taleSeen.add(n);start(false,20,false);document.querySelectorAll('dialog[open]').forEach(d=>d.close());intro=0;wins=[1,0];window.zi=setInterval(()=>{if(state!=='fight'){clearInterval(zi);return}E.hp=1;E.x=P.x+165;P.br=4;strike(P,'p')},250);1`);
await sl(7500);await P.shot('g_'+n);return P.ev(`({state,wins,cls:body.className,btn:$('res').getBoundingClientRect().toJSON()})`)};
console.log(JSON.stringify(await Promise.all([bir('kom',1280,720,false),bir('yon',844,390,true),bir('tik',390,844,true)])));console.log([...new Set(B.log)].join('\n')||'xatosiz');process.exit(0)

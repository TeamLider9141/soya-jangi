// Aniq kadrlarni olish: node kadr.mjs chiqish '<js: tayyorlash>' kadr1 kadr2 ... (kadr: tayyorlashdan keyingi hisob kadri)
import {brauzer} from './chr.mjs';import {execFileSync} from 'node:child_process';
const args=process.argv.slice(2),jobs=[];for(let i=0;i<args.length;i++)if(args[i]==='--')jobs.push([]);else (jobs.length?jobs:(jobs.push([]),jobs)).at(-1).push(args[i]);
const B=await brauzer(100),sl=ms=>new Promise(r=>setTimeout(r,ms));
const [W,H,T]=(process.env.OLCHAM||'1600x900').split('x').map(Number);
const P=await B.page((process.env.SAYT||'http://127.0.0.1:3000/'),W,H,!!T,`window.SINOV=2;localStorage.setItem('soya2',JSON.stringify({v:2,v3:1,seen:1,gq:${process.env.GQ||2},lvl:100,off:[],own:[0,1,2,3],hero:0,coin:500,dif:1}))`);
await sl(600);
await P.ev(`{let vaqt=performance.now();performance.now=()=>vaqt;loop=()=>{};window.yur=n=>{for(let i=0;i<n;i++){vaqt+=16.667;step();draw()}};
window.jang=(l,o={})=>{D.hero=o.hero||0;D.style=o.sty||'nur';for(let n=1;n<=100;n++)taleSeen.add(n);start(false,l,!!o.mashq);document.querySelectorAll('dialog[open]').forEach(d=>d.close());intro=0;E.cd=1e9;E.jc=1e9;E.br=0;react=()=>{};foeCast=()=>false;Math.sahna=0;P.x=o.px||620;E.x=o.ex||980;P.ch=10;E.ch=10;P.sty=D.style;if(o.es)E.sty=o.es;E.hp=E.max=9999;P.hp=P.max;E.think=0}}1`);
for(const [out,js,...ks] of jobs){await P.ev(js+';1');let at=0,fs=[];for(const k of ks){await P.ev(`yur(${+k-at});1`);at=+k;const f=out+'_'+k;await P.shot(f);fs.push(f)}
if(fs.length===4){const s=T?'480:-1':'960:540';execFileSync('ffmpeg',['-v','error','-y',...fs.flatMap(f=>['-i',new URL('rasm/'+f+'.jpg',import.meta.url).pathname]),'-filter_complex',T?`[0]scale=${s}[a];[1]scale=${s}[b];[2]scale=${s}[c];[3]scale=${s}[d];[a][b][c][d]hstack=4`:`[0]scale=${s}[a];[1]scale=${s}[b];[2]scale=${s}[c];[3]scale=${s}[d];[a][b]hstack[x];[c][d]hstack[y];[x][y]vstack`,'-frames:v','1','-q:v','3',new URL('rasm/'+out+'.jpg',import.meta.url).pathname])}}
console.log([...new Set(B.log)].join('\n').slice(0,2500)||'xatosiz');process.exit(0)

// Ovozlar: fayl yuklanmaydi, hammasi shu yerda yig‘iladi. Har tovush bir necha qatlam: zarb (past), tana (o‘rta), shitir (baland).
const Ovoz=(()=>{
const {min,max,random,PI,exp,sin}=Math,rnd=(a,b)=>a+random()*(b-a);
let A=null,bosh,fx,mus,aks,shov,pushti,oxir=new Map(),yoq=true;
function och(){if(A){if(A.state==='suspended')A.resume();return A}
try{A=new AudioContext({latencyHint:'interactive'})}catch(e){return null}
const c=A.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=5;c.attack.value=.002;c.release.value=.16;c.connect(A.destination);bosh=A.createGain();bosh.gain.value=.85;bosh.connect(c);fx=A.createGain();fx.connect(bosh);mus=A.createGain();mus.gain.value=.5;mus.connect(bosh);
const n=A.sampleRate*1.5|0,b=A.createBuffer(1,n,A.sampleRate),p=A.createBuffer(1,n,A.sampleRate),x=b.getChannelData(0),y=p.getChannelData(0);let l=0;for(let i=0;i<n;i++){x[i]=random()*2-1;l=(l+.03*x[i])/1.03;y[i]=l*3.4}shov=b;pushti=p;
const ir=A.createBuffer(2,A.sampleRate*1.3|0,A.sampleRate);for(let k=0;k<2;k++){const d=ir.getChannelData(k);for(let i=0;i<d.length;i++)d[i]=(random()*2-1)*(1-i/d.length)**3.2}const cv=A.createConvolver();cv.buffer=ir;aks=A.createGain();aks.gain.value=.55;aks.connect(cv);const cg=A.createGain();cg.gain.value=.5;cv.connect(cg);cg.connect(bosh);return A}
const pan=x=>{const p=A.createStereoPanner();p.pan.value=max(-.7,min(.7,((x??800)-800)/900));return p};
// qatlamlar
function ohang(t,f0,f1,d,v,out,{type='sine',a=.002}={}){const o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(max(18,f1),t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d+.02)}
function shitir(t,d,v,out,{f=1200,f1=f,q=.8,type='bandpass',a=.002,past=0,r=1}={}){const s=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain();s.buffer=past?pushti:shov;s.playbackRate.value=r;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(max(30,f1),t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(b).connect(g).connect(out);s.start(t,random()*.8);s.stop(t+d+.02)}
function jarang(t,fs,d,v,out){fs.forEach((f,i)=>ohang(t,f*rnd(.995,1.005),f*.995,d*(1-i*.13),v/(1+i*.7),out,{type:i%2?'triangle':'sine',a:.001}))}
const S={
silta(t,o,k){shitir(t,.11+.07*k,.10+.16*k,o,{f:900+500*(1-k),f1:2600-900*k,q:1.1,a:.05})},
urdi(t,o,k,{oy}){const g=1-k*.35;ohang(t,rnd(150,185)*g,46,.12+.14*k,.55+.4*k,o);shitir(t,.05+.03*k,.5+.3*k,o,{f:oy?1100:1700,f1:500,q:.7});shitir(t,.10+.12*k,.35+.3*k,o,{f:420,f1:120,q:.6,past:1});if(k>.6){ohang(t,82,30,.42,.6,o);shitir(t+.01,.22,.22,aks,{f:900,f1:200})}},
tosiq(t,o,k=.7){shitir(t,.07,.4*k,o,{f:700,f1:300,q:1});ohang(t,240,110,.09,.32*k,o,{type:'triangle'});ohang(t,520,380,.05,.12*k,o,{type:'square'})},
temir(t,o,k){jarang(t,[1240,1870,2630,3410],.42+.3*k,.17,o);shitir(t,.04,.4,o,{f:4200,type:'highpass'});ohang(t,190,70,.12,.4,o);jarang(t,[1240,2630],.8,.05,aks)},
qaytar(t,o){jarang(t,[1568,2349,3136,4186],.6,.14,o);jarang(t,[2349,3136],1.1,.07,aks);ohang(t,700,1900,.12,.12,o,{type:'triangle'})},
qutuldi(t,o){ohang(t,220,900,.16,.3,o,{type:'triangle'});ohang(t,110,38,.4,.6,o);shitir(t,.4,.4,o,{f:500,f1:3600,q:.6});shitir(t,.5,.2,aks,{f:1200})},
yiqildi(t,o){ohang(t,95,34,.25,.75,o);shitir(t,.24,.5,o,{f:260,f1:90,q:.5,past:1});shitir(t+.05,.2,.12,o,{f:1500,f1:500})},
qondi(t,o){ohang(t,105,48,.09,.3,o);shitir(t,.09,.16,o,{f:600,f1:200,past:1})},sakradi(t,o){shitir(t,.14,.15,o,{f:500,f1:1300,a:.03})},
usul(t,o,k){ohang(t,130,390,.34,.22+.1*k,o,{type:'triangle',a:.08});ohang(t,196,588,.34,.10,aks,{type:'sine',a:.1});shitir(t,.34,.16+.1*k,o,{f:400,f1:2600,a:.16})},
truk(t,o){ohang(t,300,760,.16,.2,o,{type:'triangle',a:.03});shitir(t,.18,.24,o,{f:800,f1:2600,a:.06})},
zor(t,o){ohang(t,52,40,.9,.85,o);ohang(t,210,48,.5,.5,o,{type:'sawtooth'});shitir(t,.85,.7,o,{f:220,f1:1500,q:.5,past:1});shitir(t,.7,.35,aks,{f:900,f1:200});ohang(t,104,30,1.1,.3,aks)},
yigish(t,o){ohang(t,70,240,.55,.3,o,{type:'sawtooth',a:.35});shitir(t,.55,.3,o,{f:300,f1:3200,q:1.6,a:.42});ohang(t,440,1320,.55,.07,aks,{a:.4})},
yarq(t,o){jarang(t,[1046,1568,2093],.8,.2,o);shitir(t,.6,.5,o,{f:5200,f1:700,q:.5});ohang(t,160,40,.4,.6,o);jarang(t,[1568,2093],1.2,.1,aks)},
chaqmoq(t,o){shitir(t,.05,1,o,{f:3800,type:'highpass'});shitir(t+.02,.5,.8,o,{f:1800,f1:140,q:.4});ohang(t,140,30,.6,.8,o);for(let i=0;i<4;i++)shitir(t+.04+random()*.2,.03,.4,o,{f:3000});shitir(t+.1,1.1,.5,aks,{f:300,f1:80,past:1})},
guldur(t,o,k){shitir(t,1.4,1*k,o,{f:170,f1:60,q:.5,past:1,a:.1});shitir(t+.3,1.1,.8*k,aks,{f:130,f1:50,past:1,a:.2})},
muz(t,o){jarang(t,[2100,3150,4230,5400],.3,.12,o);shitir(t,.2,.5,o,{f:5200,f1:1800,q:.7});for(let i=0;i<6;i++)ohang(t+random()*.22,rnd(2200,5200),rnd(1800,3000),.06,.06,o);ohang(t,170,60,.12,.35,o)},
portlash(t,o){ohang(t,95,26,.6,.95,o);shitir(t,.6,.9,o,{f:900,f1:90,q:.4,past:1});shitir(t,.3,.3,o,{f:2600,f1:500});shitir(t,.9,.4,aks,{f:400,f1:90,past:1})},
zilzila(t,o){ohang(t,62,24,.9,1,o);shitir(t,1,.95,o,{f:240,f1:60,q:.4,past:1});for(let i=0;i<7;i++)shitir(t+.06+random()*.6,.05,.25,o,{f:rnd(300,900),q:2})},
ko(t,o){ohang(t,160,26,1,1,o);shitir(t,.16,.7,o,{f:1600,f1:300});ohang(t+.0,55,28,1.4,.7,aks);shitir(t,1.3,.4,aks,{f:600,f1:80,past:1})},
boshla(t,o){doira(t,1,fx);doira(t+.14,.7,fx);doira(t+.28,1.2,fx);jarang(t+.28,[294,440,587],1.3,.12,aks)},
yutdi(t,o){[294,370,440,587].forEach((f,i)=>tor(t+i*.13,f,.32,1.3,fx));doira(t+.52,1.2,fx)},yengildi(t,o){[294,277,220,147].forEach((f,i)=>tor(t+i*.22,f,.26,1.4,fx))},
yoq(t,o){ohang(t,150,90,.07,.12,o,{type:'square'})},ochildi(t,o){tor(t,587,.2,.5,fx);tor(t+.07,880,.2,.6,fx)},
// uslublarning uchishi
u_nur(t,o){jarang(t,[784,1175,1568],.4,.13,o);shitir(t,.35,.3,o,{f:1200,f1:4200,a:.05})},u_temir(t,o){for(let i=0;i<7;i++)jarang(t+i*.035,[rnd(1900,2600),rnd(3000,3900)],.07,.12,o);shitir(t,.3,.3,o,{f:2600,f1:900})},
u_qum(t,o){shitir(t,.6,.6,o,{f:1800,f1:700,q:.5,a:.08});shitir(t,.6,.4,o,{f:300,past:1,a:.1})},u_muz(t,o){jarang(t,[2637,3520],.3,.12,o);shitir(t,.3,.4,o,{f:3200,f1:6000,q:1.4,a:.03})},
u_olov(t,o){shitir(t,.6,.8,o,{f:500,f1:220,q:.5,past:1,a:.03});shitir(t,.35,.25,o,{f:1600,f1:600});ohang(t,150,60,.25,.45,o)},u_tun(t,o){ohang(t,420,90,.45,.24,o,{type:'sawtooth',a:.1});shitir(t,.5,.3,aks,{f:700,f1:200,a:.12})},
u_chaq(t,o){for(let i=0;i<5;i++)shitir(t+random()*.25,.03,.4,o,{f:3400,q:2});ohang(t,1200,300,.2,.1,o,{type:'square'})},u_tosh(t,o){S.zilzila(t,o)},u_boron(t,o){shitir(t,.5,.75,o,{f:500,f1:2600,q:2.2,a:.12});shitir(t+.05,.5,.3,aks,{f:900,f1:300,q:2})},
u_kristall(t,o){[1760,2217,2637].forEach((f,i)=>jarang(t+i*.05,[f,f*1.5],.4,.10,o));shitir(t,.12,.2,o,{f:6000,type:'highpass'})}};
const ORA={urdi:45,silta:60,muz:70,chaqmoq:60,portlash:80,qondi:90,yiqildi:200,temir:50};
function play(n,o={}){if(!yoq||!S[n])return;const now=performance.now();if(now-(oxir.get(n)||-1e9)<(ORA[n]||30))return;oxir.set(n,now);if(!och()||A.state!=='running'&&A.state!=='suspended')return;const p=pan(o.x);p.connect(fx);try{S[n](A.currentTime+.001,p,o.k??.5,o)}catch(e){}}
// ---- musiqa: doira usuli, dutor torlari, ohista fon ----
const torlar=new Map();function torB(f){let b=torlar.get(f);if(b)return b;const sr=A.sampleRate,n=sr*1.5|0,N=max(2,sr/f|0);b=A.createBuffer(1,n,sr);const d=b.getChannelData(0),r=new Float32Array(N);for(let i=0;i<N;i++)r[i]=(random()*2-1)*(i<N*.5?1:.6);let q=0;for(let i=0;i<n;i++){const j=i%N,v=r[j];d[i]=v;r[j]=(v*.52+q*.48)*.996;q=v}torlar.set(f,b);if(torlar.size>40)torlar.delete(torlar.keys().next().value);return b}
function tor(t,f,v,d,out){const s=A.createBufferSource(),g=A.createGain(),l=A.createBiquadFilter();s.buffer=torB(Math.round(f));l.type='lowpass';l.frequency.setValueAtTime(3600,t);l.frequency.exponentialRampToValueAtTime(700,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(l).connect(g);g.connect(out);const e=A.createGain();e.gain.value=.25;g.connect(e).connect(aks);s.start(t);s.stop(t+d+.02)}
function doira(t,k,out){if(k>.9){ohang(t,128,62,.22,.62*k,out);shitir(t,.05,.16,out,{f:700,q:.8})}else{ohang(t,330,250,.05,.15*k,out,{type:'triangle'});shitir(t,.07,.26*k,out,{f:2900,q:1.1})}for(let i=0;i<2;i++)shitir(t+.012*i,.05,.045*k,out,{f:7600,q:2.5})}
// Har maydonning o‘z ladi (yarim tonlar) va tezligi
const LAD={0:[0,1,4,5,7,8,10],5:[0,1,4,5,7,8,11],2:[0,2,3,7,8,10,12],1:[0,1,3,5,6,8,10],6:[0,2,3,6,7,8,11],7:[0,2,3,5,7,9,10],8:[0,1,3,5,7,8,10],9:[0,2,4,7,9,11,12],3:[0,2,4,6,7,9,11],10:[0,1,4,5,7,8,11],4:[0,2,4,5,7,9,10]};
const KUY=[0,-1,2,1,3,-1,2,1,4,3,2,-1,1,2,0,-1,0,2,4,-1,5,4,3,2,3,-1,2,1,2,1,0,-1],USUL=[1,0,.5,.6,0,.5,1,.4,1,0,.5,.6,1,.5,.6,.5];
let qadam=0,keyin=0,kuch=0;
function musiqa(o){if(!A||A.state!=='running')return;const v=o.on?1:0;kuch+=(v-kuch)*.12;mus.gain.setTargetAtTime(.42*kuch,A.currentTime,.15);if(!o.on){keyin=0;return}const L=LAD[o.sc]||LAD[0],b=60/(o.tez||104)/4;if(!keyin||keyin<A.currentTime-.3)keyin=A.currentTime+.05;
while(keyin<A.currentTime+.25){const i=qadam++,t=keyin,s=i%16,r=147*2**((o.sc*5%7-3)/12);if(USUL[s]&&(o.jang||s%4===0))doira(t,USUL[s]*(s===0?1.05:.95),mus);const bar=i/16|0;if(bar%4!==3||o.jang){const k=KUY[(i>>1)%KUY.length+0];if(i%2===0&&k>=0){const d=L[(k+(bar%2?2:0))%7]+(bar%8>5?12:0);tor(t,r*2*2**(d/12),.20,1.1,mus);if(s%8===0)tor(t+.01,r*2**(d/12),.16,1.4,mus)}else if(i%2&&o.jang&&random()<.4)tor(t,r*2,.07,.4,mus)}
if(s===0){ohang(t,r/2,r/2*.998,b*15,.10,mus,{type:'triangle',a:.2});ohang(t,r*.75,r*.75,b*15,.04,mus,{a:.4})}keyin+=b}}
return{play,och,musiqa,get ctx(){return A}}})();

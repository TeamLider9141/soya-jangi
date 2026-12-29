// 3D jangchining harakati. Hisob o‘yinniki: bu yerda f (jangchi holati) faqat o‘qiladi, hech narsa yozilmaydi.
// O‘yindagi 2D bo‘g‘im nuqtalari (POSE) chuqurlik bilan to‘ldiriladi, qo‘l-oyoq esa teskari kinematika bilan yetkaziladi.
const Harakat=(()=>{
const {min,max,abs,sin,cos,PI,hypot,exp}=Math,O=Odam,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),{clamp,sm}=O;
const px=v=>v/100,wx=x=>(x-800)/100;

// ---- material ----
const det=(()=>{const n=128,d=new Uint8Array(n*n*4),H=(x,y)=>{const a=sin(x/n*PI*2*16),b=sin(y/n*PI*2*16);return(((x*16/n|0)+(y*16/n|0))%2?abs(a):abs(b))*.8},R=new Float32Array(n*n);
for(let o=0,s=8;o<3;o++,s*=2){const q=Array.from({length:s*s},()=>Math.random());for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x/n*s,Y=y/n*s,i=X|0,j=Y|0,u=sm(0,1,X-i),v=sm(0,1,Y-j),g=(a,b)=>q[(a%s)+(b%s)*s];R[x+y*n]+=((g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v)/(o+1)}}
const N=(f,x,y,k)=>[(f((x+1)%n,y)-f((x+n-1)%n,y))*k,(f(x,(y+1)%n)-f(x,(y+n-1)%n))*k],r=(x,y)=>R[x+y*n];
for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=N(H,x,y,1),b=N(r,x,y,3),i=(x+y*n)*4;[a[0],a[1],b[0],b[1]].forEach((v,j)=>d[i+j]=clamp(v*.5+.5)*255)}
const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})();
const HEAD=`
flat varying float vPat;varying vec4 vMat;varying vec2 vGl;varying vec3 vB,vN0;uniform sampler2D uDet;uniform vec3 uRim,uHi,uFlash,uTrim;uniform float uDis,uIce,uT,uGhost;uniform vec2 uL;
float h1(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
const VHEAD='attribute vec4 mat;attribute vec2 glow;flat varying float vPat;varying vec4 vMat;varying vec2 vGl;varying vec3 vB,vN0;\n';
const uL={value:new THREE.Vector2(1,1)};
function material(k={}){const m=new THREE.MeshStandardMaterial({vertexColors:true,envMapIntensity:k.env??.9,side:k.side||THREE.FrontSide,transparent:!!k.ghost,depthWrite:!k.ghost,blending:k.ghost?THREE.AdditiveBlending:THREE.NormalBlending});
const u=m.userData.u={uL,uDet:{value:det},uRim:{value:new THREE.Color(k.rim||'#000')},uHi:{value:new THREE.Color(k.hi||'#fff')},uTrim:{value:new THREE.Color(k.trim||'#caa24a')},uFlash:{value:new THREE.Color(0,0,0)},uDis:{value:0},uIce:{value:0},uT:{value:0},uGhost:{value:k.ghost||0}};
m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
s.vertexShader=VHEAD+(k.mato?'attribute vec3 bpos;\n':'')+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(k.mato?'vB=bpos;vN0=vec3(0,0,1);':'vB=position;vN0=normal;')+'vMat=mat;vPat=mat.w;vGl=glow;');
s.fragmentShader=HEAD+s.fragmentShader
.replace('#include <color_fragment>',`#include <color_fragment>
bool oc=false;int pt=int(vPat+.5);vec3 bp=vB;float pr=0.;bool tr=vGl.y>-.05;if(tr){pt=3;diffuseColor.rgb=uTrim;if(vGl.y<-.043)diffuseColor.rgb*=.35;}
if(uDis>0.){float q=n3(bp*7.)*.7+n3(bp*19.)*.3;oc=q<uDis;pr=smoothstep(uDis+.12,uDis,q);}
if(pt==2){float a=atan(bp.z,bp.x+.02)*2.2,z=abs(fract(a)-.5)*2.,y=bp.y*2.6+floor(a)*.5+(n3(vec3(a*9.,bp.y*70.,1.))-.5)*.10,k=fract(y),d=abs(k-.5)*2.+z*.62;
 vec3 c0=diffuseColor.rgb;c0=mix(c0,uHi*.95,smoothstep(.92,.86,d));c0=mix(c0,vec3(.93,.86,.68),smoothstep(.66,.60,d));c0=mix(c0,vec3(.05,.03,.12),smoothstep(.44,.38,d));c0=mix(c0,vec3(.95,.62,.10),smoothstep(.22,.17,d));diffuseColor.rgb=c0;}
else if(pt==3){float a=atan(bp.z,bp.x)*7.,b=bp.y*17.+bp.x*6.;float d=abs(fract(a)-.5)+abs(fract(b)-.5);diffuseColor.rgb*=mix(.42,1.18,smoothstep(.34,.40,d)*smoothstep(.62,.5,d)+smoothstep(.16,.10,d));}
else if(pt==5){float a=atan(bp.z,bp.x+.02)*8.,r=bp.y*13.;a+=mod(floor(r),2.)*.5;vec2 q=vec2(fract(a)-.5,fract(r));float d=length(vec2(q.x*1.7,q.y-.75));diffuseColor.rgb*=mix(1.15,.33,smoothstep(.55,.85,d));}
else if(pt==9){float s=n3(vec3(bp.x*30.,bp.y*7.,bp.z*46.));diffuseColor.rgb*=.62+.8*s;}
else if(pt==10){diffuseColor.rgb*=.7+.6*n3(bp*24.);}
else if(pt==7){diffuseColor.rgb*=.84+.3*n3(bp*vec3(9.,34.,9.));}
else if(pt==4){diffuseColor.rgb*=.78+.4*n3(bp*21.);}
else if(pt==1){diffuseColor.rgb*=.93+.14*n3(bp*9.);}
if(uL.y<.5)diffuseColor.rgb=tr?uTrim:vColor;if(uL.x<.5)diffuseColor.rgb=vec3(.32);
diffuseColor.rgb*=mix(vec3(.30,.24,.30),vec3(1.),vMat.z);`)
.replace('#include <roughnessmap_fragment>','float roughnessFactor=tr?.42:clamp(vMat.x+(pt==7?(n3(bp*vec3(15.,60.,15.))-.5)*.25:0.),.04,1.);')
.replace('#include <metalnessmap_fragment>','float metalnessFactor=tr?max(.55,vMat.y):vMat.y;')
.replace('#include <normal_fragment_maps>',`{float nl=dot(normal,normal);if(!(nl>.2&&nl<4.)){normal=normalize(vViewPosition);nonPerturbedNormal=normal;}vec3 tw=abs(vN0)+.001;tw/=tw.x+tw.y+tw.z;bool wv=pt==1||pt==2||pt==3;float sc=wv?4.4:pt==6?6.:3.;
vec4 dt=texture2D(uDet,bp.zy*sc)*tw.x+texture2D(uDet,bp.xz*sc)*tw.y+texture2D(uDet,bp.xy*sc)*tw.z;vec2 dn=(wv?dt.xy:dt.zw)*2.-1.;float ka=wv?.5:pt==6?.16:pt==4?.75:pt==10?1.1:pt==9?.8:.28;
vec3 T=cross(normal,vec3(.13,1.,.21));T/=max(length(T),1e-3);vec3 Bt=cross(normal,T);normal=normalize(normal+(T*dn.x+Bt*dn.y)*ka);}`)
.replace('#include <emissivemap_fragment>',`if(oc)discard;float fr=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.4);
totalEmissiveRadiance+=diffuseColor.rgb*vGl.x*(.85+.15*sin(uT*3.+bp.y*4.))+uRim*fr*(.55+.45*vMat.z)+uFlash*(.35+fr*1.6)+uHi*pr*5.;
if(uIce>0.){diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.45,.8,1.),uIce*.75);roughnessFactor=mix(roughnessFactor,.08,uIce);totalEmissiveRadiance+=vec3(.12,.4,.6)*uIce*(fr*1.4+.12);}
if(uGhost>0.){diffuseColor.rgb*=.1;diffuseColor.a=uGhost*(.18+fr);totalEmissiveRadiance+=uHi*(fr*.9+.12);}`);
if(k.ghost)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','gl_FragColor=vec4(outgoingLight,diffuseColor.a);')};
m.customProgramCacheKey=()=>'odam'+(k.ghost?1:0)+(k.mato?2:0);return m}

function geometry(o){const g=new THREE.BufferGeometry(),A=(n,a,s,T=Float32Array)=>g.setAttribute(n,new THREE.BufferAttribute(new T(a),s));
A('position',o.pos,3);A('normal',o.nor,3);A('color',o.col,3);A('mat',o.mat,4);A('glow',o.glow,2);A('skinIndex',o.si,4,Uint16Array);A('skinWeight',o.sw,4);g.setIndex(new THREE.BufferAttribute(new Uint32Array(o.idx),1));
// qalpoq alohida bo‘lak: otilganda boshdan yechiladi
if(o.qal){const [a,b]=o.qal,n=o.idx.length;g.addGroup(0,a,0);g.addGroup(a,b-a,1);if(n>b)g.addGroup(b,n-b,0)}g.boundingSphere=new THREE.Sphere(V(0,1.7,0),6);return g}

// ---- suyak ramkasi ----
const _x=V(),_y=V(),_z=V();
function frame(m,A,Y,F,s=1){_y.copy(Y).normalize();_z.crossVectors(F,_y);if(_z.lengthSq()<1e-8)_z.set(0,0,1);_z.normalize();_x.crossVectors(_y,_z);m.makeBasis(_x,_y,_z);const e=m.elements;if(s!==1)for(let i=0;i<11;i++)if(i%4!==3)e[i]*=s;e[12]=A.x;e[13]=A.y;e[14]=A.z;return m}
const vA=a=>V(a[0],a[1],a[2]);
function bind(b){const J=O.joints(b),m=[],X=V(1,0,0),Y=V(0,1,0),f=(i,A,B,F=X)=>{m[i]=frame(new THREE.Matrix4(),vA(A),B,F).invert()};
f(0,J.hip,Y);f(1,J.spn,Y);f(2,J.chs,Y);f(3,J.nck,Y);f(4,J.hed,Y);
for(const s of[-1,1]){const i=O.side(s),a=J.arm(s),l=J.leg(s),D=vA(a.D),T=vA(l.K).sub(vA(l.H)),C=vA(l.A).sub(vA(l.K));f(i,a.S,D);f(i+1,a.E,D);f(i+2,a.W,D);f(i+3,a.W,D);f(i+4,l.H,T);f(i+5,l.K,C);f(i+6,l.A,V(0,-1,0))}return m}

// ---- 3D holatlar: 2D nuqtalarga chuqurlik ----
// y: ko‘krak burilishi, p: chanoq burilishi (gradus, musbat: kameraga qarab), hl/hr: oldingi va orqadagi qo‘l chuqurligi,
// fl/fr: oyoqlar, A/L: zarbani orqadagi qo‘l/oyoq beradi, o: kaft ochiq (1 oldingi, 2 orqadagi, 3 ikkisi), toe: oyoq uchi cho‘zilgan
const D3={y:36,p:48,hl:-.1,hr:.1,fl:-.17,fr:.2,o:0,toe:0,A:0,L:0};
const E3={idle:{},p:{y:64,p:56,hl:-.12,hr:.14},q:{y:52,p:78,fl:-.04,hl:-.2,hr:.25},x:{y:-6,p:-38,L:1,fl:.06,fr:-.16,hl:-.35,hr:.45,toe:.8},y:{y:-28,p:-8,A:1,hl:.02,hr:-.2},z:{y:58,p:70,fl:-.05,toe:.3},m:{y:-34,p:-12,A:1,hl:.0,hr:-.2},k:{y:84,p:62,hl:-.1,hr:.3},
block:{y:30,p:44,hl:-.13,hr:.12},sb:{y:30,p:44,hl:-.13,hr:.12},hurt:{y:20,p:40,hl:-.4,hr:.42},jump:{hl:-.3,hr:.32},ko:{y:20,p:20,hl:-.62,hr:.62,fl:-.25,fr:.25,o:3},sehr:{y:20,p:34,hl:-.45,hr:.45,o:3},sit:{},
cp:{y:62,p:54},cq:{y:50,p:70,fl:-.03},cz:{y:60,p:70,fl:-.05,toe:.3},cy:{y:-24,p:-6,A:1,hl:0},cm:{y:55,p:72,fl:-.03},ck:{y:78,p:62,hl:-.05,hr:.2},t:{y:14,p:26,hl:-.2,hr:.2,o:3},v:{y:6,p:20,hl:-.12,hr:.12,o:3},w:{y:52,p:86,fl:-.02,hl:-.4,hr:.4},tosh:{y:10,p:30,hl:-.4,hr:.4,L:1},
kuch:{y:58,p:58,hl:.24,hr:.34,o:3},otish:{y:8,p:26,hl:-.09,hr:.09,o:3},osmon:{y:30,p:40,hl:-.3,hr:.1,o:3},yer:{y:-20,p:14,hl:-.35,hr:-.02},ulogt:{y:12,p:30,hl:-.12,hr:.12},quloch:{y:24,p:34,hl:-.72,hr:.72,o:3},xoch:{y:16,p:34,hl:.14,hr:-.14},nayza:{y:66,p:62,hl:-.2,hr:.5,o:2},ot:{y:-30,p:0,A:1,hl:0,hr:-.25,o:2},uch:{y:70,p:70,hl:-.1,hr:.3},yugur:{y:30,p:30,hl:-.3,hr:.35},orqa:{y:120,p:100,hl:.1,hr:.5}};
const PX={kuch:[-15,-135,0,-218,18,-280,-58,-185,-42,-158,-22,-172,-38,-172,-50,-72,-82,0,45,-78,60,0],otish:[25,-138,62,-220,78,-280,105,-205,165,-225,112,-212,172,-212,-25,-72,-82,0,80,-78,92,0],osmon:[0,-152,5,-238,0,-300,20,-300,32,-368,52,-200,88,-182,-38,-78,-62,0,38,-80,52,0],
yer:[8,-88,52,-152,74,-206,86,-92,92,-26,12,-112,-22,-92,-38,-22,-88,-6,66,-82,56,0],ulogt:[-6,-152,-12,-240,0,-300,6,-312,-22,-362,12,-316,-12,-368,-42,-78,-64,0,36,-80,50,0],quloch:[0,-160,-6,-247,-6,-309,-48,-268,-88,-300,46,-268,88,-300,-30,-86,-48,0,30,-88,44,0],
xoch:[-6,-146,-4,-230,4,-292,46,-196,38,-250,48,-200,22,-256,-46,-76,-70,0,34,-78,50,0],nayza:[-18,-146,-32,-230,-22,-292,-78,-242,-62,-298,24,-222,78,-238,-52,-76,-78,0,32,-82,50,0],ot:[30,-142,66,-222,82,-280,40,-190,20,-165,118,-226,172,-214,-22,-74,-76,0,84,-78,92,0],
uch:[0,-168,62,-205,92,-256,20,-190,30,-232,120,-222,182,-232,-62,-140,-128,-126,-50,-165,-118,-160],yugur:[10,-128,62,-200,88,-256,20,-170,60,-150,70,-160,30,-140,-40,-82,-92,-48,62,-88,40,0],orqa:[-10,-150,-12,-236,-4,-298,-62,-210,-92,-232,20,-220,46,-250,-46,-78,-68,0,34,-82,50,0],
qtur:[4,-158,-22,-240,-22,-302,-48,-205,-14,-236,10,-198,44,-246,-10,-82,-14,0,62,-172,52,-112],xtur:[-2,-160,-24,-240,-18,-302,-60,-215,-28,-250,8,-210,32,-250,-8,-84,-14,0,38,-178,-28,-138],wtur:[0,-190,-18,-262,-8,-322,-50,-215,-20,-245,20,-215,50,-250,-26,-150,-62,-128,50,-200,30,-140],mtur:[-8,-152,-20,-238,-10,-300,-40,-200,-8,-228,8,-306,-22,-352,-46,-78,-70,0,32,-82,48,0]};
const EX={qtur:{y:46,p:66},xtur:{y:26,p:20,L:1,fr:.62,fl:-.1,hr:.4,hl:-.2},wtur:{y:44,p:70},mtur:{y:50,p:48,A:1,hr:.2,hl:-.1}};
// usul -> [tayyorlanish, berish]; aylan: tayyorlanishda o‘z o‘qida aylanadi
const CAST={nur:['kuch','otish'],temir:['nayza','ot'],qum:['kuch','y'],muz:['nayza','ot'],olov:['kuch','otish'],tun:['xoch','quloch'],chaq:['osmon','osmon'],tosh:['ulogt','m'],boron:['orqa','k'],kristall:['nayza','ot']};
const ZOR={nur:['quloch','otish'],temir:['ulogt','yer'],qum:['quloch','otish',1],muz:['osmon','yer'],olov:['ulogt','yer'],tun:['xoch','quloch'],chaq:['osmon','yer'],tosh:['ulogt','yer'],boron:['quloch','otish',1],kristall:['quloch','otish']};
// G‘alaba holatlari: kameraga qarab turadi. 0..3 qahramonlar (musht tepada, ta’zim, bilaklar, qalpoqqa qo‘l), 4 soyalar (qo‘l chalishtirgan)
const GAL=[[[0,-153,2,-240,4,-302,-72,-222,-36,-192,64,-274,40,-326,-20,-84,-32,0,24,-84,36,0],{hl:.12,hr:.1,o:0}],[[0,-153,3,-236,8,-295,-46,-212,-5,-234,46,-212,5,-234,-14,-84,-20,0,16,-84,24,0],{hl:.4,hr:.4,o:3}],
[[0,-150,0,-238,0,-300,-78,-240,-50,-304,78,-240,50,-304,-28,-82,-44,0,28,-82,44,0],{hl:.14,hr:.14,o:0}],[[-4,-152,-2,-238,2,-300,-70,-216,-34,-190,66,-262,26,-312,-22,-84,-34,0,20,-84,34,0],{hl:.2,hr:.1,o:1}],
[[0,-152,0,-238,2,-300,-54,-206,20,-228,54,-206,-22,-220,-26,-83,-40,0,26,-83,40,0],{hl:.34,hr:.42,o:0}]];GAL.forEach(([p,e],i)=>{PX['gal'+i]=p;EX['gal'+i]={y:82,p:76,fl:.06,fr:.06,...e}});
const KICKW={q:'qtur',x:'xtur',f3:'xtur',w:'wtur',m:'mtur',f2:'mtur'};
const pose=n=>PX[n]||POSE[n]||POSE.idle,ext=n=>({...D3,...(E3[n]||EX[n]||{})});
// Hozir qaysi holat va qanchalik tez: [nom, tezlik, aylanish (radian)]
function want(f){const a=ATK[f.act],T=f.t;if(f.dead||f.hp<=0)return['ko',.2];if(f.gal)return f.gal.t<12?['idle',.16]:['gal'+f.gal.n,.13];
if(f.act==='hurt'){if(f.down)return T>f.stun-15?['sit',.22]:['ko',.26];return['hurt',.42]}
if(a){const k=f.act,n=a.pose||k,sp=k==='z'||k==='cz'||k==='f1'||k==='cm'?1:0,w=KICKW[k];let r=0;if(sp)r=-2*PI*sm(1,a.at,T);if(k==='f3'||k==='cy'&&0)r=-2*PI*sm(1,a.at,T);
if(T<a.at-2)return[w||(a.low?'sit':'idle'),.4,r,w?0:-.24];if(T<a.at+HITS+1)return[n,.62,r];return[a.low?'sit':'idle',.24]}
if(f.sig){const s=f.st,S=f.sty,c=CAST[S];switch(f.sig){
case'u1':{const t=S==='kristall'&&s>17?(s-3)%9+3:s;return t<10?[c[0],.34]:[c[1],.6]}
case'zor':{const z=ZOR[S];return s<30?[z[0],.2,z[2]?-s*s*.028:0]:[z[1],.55]}
case'yarq':return s<34?['xoch',.25]:['quloch',.7];case'zirh':return['xoch',.25];case'kozgu':return s<20?['quloch',.3]:['xoch',.3];
case'qum':return f.dig>0?['sit',.3,-s*.5]:s<105?['kuch',.3]:['y',.6];case'ayoz':return['osmon',.3];case'olov':return s<20?['ulogt',.3]:['yer',.4];case'tun':return['xoch',.3];
case'chaq':return s<=40?['yugur',.25]:f.rush?['w',.6]:['block',.4];case'tosh':return s<22?['kuch',.3]:f.y<0?['ulogt',.4]:f.hot?['yer',.7]:['kuch',.3];
case'boron':return f.hot?s<f.hot+15?['kuch',.3]:['y',.6,-6.28*sm(f.hot+12,f.hot+24,s)]:['quloch',.3,-s*.32];
case'j1':return s<9?['kuch',.35]:f.hot&&s>f.hot+6?['idle',.3]:['uch',.55];case'j2':return s<10?['qtur',.4]:s<40?[s%10<4?'qtur':f.pz==='x'?'x':'q',.65,f.pz==='x'?0:-.2]:['idle',.3];
case'l1':return s<12?['nayza',.4,-s*.2]:s<26?['orqa',.4,-2.4-(s-12)*.28]:['idle',.3];case'l2':return s<6?['sit',.4]:s<24?['jump',.4]:s<40?['q',.65]:['idle',.3];
case'b1':return s<8?['quloch',.4]:f.hot&&s>f.hot+10?['ulogt',.4]:['t',.4];case'b2':return s<20?['tosh',.35]:['yer',.6];case's1':return s<11?['nayza',.4]:s<20?['ot',.6]:['idle',.25];case's2':return s<34?['xoch',.4]:f.pz==='x'?['x',.6]:['idle',.3]}
return[f.pz||'idle',.35]}
if(f.act==='block')return[f.low?'sb':'block',.5];if(f.y<0)return['jump',.3];return[f.low?'sit':'idle',.28]}

const _a=V(),_b=V(),_c=V(),_d=V(),_q=new THREE.Quaternion(),UP=V(0,1,0),FR=V();
const front=(phi,up,out)=>{out.set(cos(phi),0,sin(phi));_q.setFromUnitVectors(UP,up);return out.applyQuaternion(_q)};
function ik(A,B,l1,l2,pole,mid,str=1.06){_a.subVectors(B,A);let d=_a.length();const L=(l1+l2)*.998;if(d>L){const k=min(d,L*str)/L;if(d>L*str){_a.multiplyScalar(L*str/d);B.copy(A).add(_a);d=L*str}l1*=k;l2*=k}d=max(d,abs(l1-l2)+.02);_a.normalize();
_b.subVectors(pole,A);_b.addScaledVector(_a,-_b.dot(_a));if(_b.lengthSq()<1e-6)_b.set(1,0,0).addScaledVector(_a,-_a.x);_b.normalize();const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(max(0,l1*l1-x*x));mid.copy(A).addScaledVector(_a,x).addScaledVector(_b,h);return _b}
const CACHE=new Map();
const YOQ=new THREE.MeshBasicMaterial({visible:false});
class Jangchi{
constructor(def,c,q=1,key=''){this.def=def;this.b=def.b;this.c=c;this.J=O.joints(def.b);const k=key+'|'+q;let G=CACHE.get(k);if(!G||!key){const o=O.blank();o.q=q;def.make(o,def.b,c);if(c.mask)Qiyofa.mask(o,def.b,c);G=geometry(o);if(key){CACHE.set(k,G);if(CACHE.size>14){const z=CACHE.keys().next().value;CACHE.get(z).dispose();CACHE.delete(z)}}}
this.geo=G;this.mat=material({rim:c.rim,hi:c.hi,trim:c.trim});this.inv=bind(def.b);this.bones=Array.from({length:O.BONES},()=>{const b=new THREE.Bone();b.matrixAutoUpdate=b.matrixWorldAutoUpdate=false;return b});this.world=this.bones.map(b=>b.matrixWorld);
const id=this.inv,sk=new THREE.Skeleton(this.bones,id),mk=m=>{const s=new THREE.SkinnedMesh(G,m);s.bind(sk,new THREE.Matrix4());s.frustumCulled=false;s.castShadow=s.receiveShadow=true;return s};
this.mesh=mk(this.mat);this.yalang=G.groups.length?[this.mat,YOQ]:null;this.root=new THREE.Group();this.root.add(this.mesh);this.cloth=def.cloth(c).map(k=>new Mato(k,this));for(const k of this.cloth)this.root.add(k.mesh);
this.tip=V();this.hand=[V(),V()];this.foot=[V(),V()];this.head=V();this.core=V();this.hist=[];this.reset()}
reset(){this.s=null;this.spin=0;this.hit=V();this.hv=V();this.steps=[null,null];this.hp=null;this.flash=0;this.dis=0;this.settle=12}
// f: o‘yindagi jangchi, dt: 60 kadrlik birlikda, o: {x,y: silliqlangan joy, look: raqib boshi, t}
update(f,dt,o){const R=V(wx(o.x),max(0,-o.y/100),0),face=f.face,s=f.s||1;if(!this.s||this.lx!==undefined&&abs(this.lx-R.x)>3)this.reset();
const [n,v,rot=0,wind]=want(f),P=pose(n),E=ext(n),st=this.s,lead=face>0?0:1,rear=1-lead,k=st&&this.settle--<=0?1-(1-v)**dt:1;
const W=(i,z)=>[px(P[i])*face,-px(P[i+1]),z];let H=W(0,0),C=W(2,0),hd=W(4,0);const t=o.t;
const calm=!f.act&&!f.sig&&f.y===0&&f.hp>0,br=calm||f.act==='block'?1:0;C[1]+=sin(t*2.6)*.018*br;H[1]+=sin(t*2.6+.6)*.012*br-(calm&&!f.low?.02:0);
let aF=W(12,E.hl),aB=W(8,E.hr),eF=W(10,E.hl-.22),eB=W(6,E.hr+.26),lF=W(20,E.fl),lB=W(16,E.fr),kF=W(18,E.fl-.08),kB=W(14,E.fr+.1);
if(calm){aF[1]+=sin(t*2.6+1)*.025;aB[1]+=sin(t*2.6+1.7)*.025}
if(wind){aF[0]+=wind*face;eF[0]+=wind*face;C[0]+=wind*.3*face}
let hands=[],feet=[];const arA=E.A?[aB,aF,eB,eF]:[aF,aB,eF,eB],lgA=E.L?[lB,lF,kB,kF]:[lF,lB,kF,kB];
hands[lead]=[arA[0],arA[2]];hands[rear]=[arA[1],arA[3]];feet[lead]=[lgA[0],lgA[2]];feet[rear]=[lgA[1],lgA[3]];
if(E.A){hands[lead][0][2]=E.hl-.1;hands[lead][1][2]=-.35;hands[rear][0][2]=E.hr+.25;hands[rear][1][2]=.35}if(E.L){feet[lead][0][2]=E.fl;feet[lead][1][2]=E.fl-.05;feet[rear][0][2]=E.fr;feet[rear][1][2]=E.fr+.2}
const ang=d=>face>0?d*PI/180:PI-d*PI/180,pP=ang(E.p),pC=ang(E.y);
if(!st)this.s={H:V(...H),C:V(...C),hd:V(...hd),pP,pC,h:[0,1].map(i=>V(...hands[i][0])),e:[0,1].map(i=>V(...hands[i][1])),l:[0,1].map(i=>V(...feet[i][0])),k:[0,1].map(i=>V(...feet[i][1])),g:0,op:[0,0],toe:0};
const S=this.s,L=(a,b,z=k)=>a.lerp(_c.set(b[0],b[1],b[2]),z);L(S.H,H,min(1,k*1.15));L(S.C,C);L(S.hd,hd);S.pP+=(pP-S.pP)*min(1,k*1.2);S.pC+=(pC-S.pC)*k;S.toe+=(E.toe-S.toe)*k;
for(let i=0;i<2;i++){L(S.h[i],hands[i][0]);L(S.e[i],hands[i][1]);L(S.k[i],feet[i][1]);S.op[i]+=(((E.o&(i===lead?1:2))?1:0)-S.op[i])*min(1,k*1.5)}
// qadamlar: tinch turganda oyoq yerda qoladi va masofa ortsa, ko‘tarilib qadam tashlaydi
const walk=(calm||f.act==='block')&&!f.leap;for(let i=0;i<2;i++){const T=feet[i][0],gx=R.x+T[0]*s,gz=T[2];let q=this.steps[i];if(walk){if(!q)q=this.steps[i]={x:R.x+S.l[i].x*s,z:S.l[i].z,t:1};const vx=(R.x-(this.lx??R.x))/max(dt,.01);if(q.t>=1&&(abs(q.x-gx)>.3||abs(q.z-gz)>.15)&&!(this.steps[1-i]&&this.steps[1-i].t<.55)){q.t=0;q.fx=q.x;q.fz=q.z}
if(q.t<1){q.t=min(1,q.t+dt/(abs(vx)>.03?7:9));const e=sm(0,1,q.t),X=gx+vx*4;q.x=q.fx+(X-q.fx)*e;q.z=q.fz+(gz-q.fz)*e}const lift=q.t<1?sin(q.t*PI)*.17:0;S.l[i].lerp(_c.set((q.x-R.x)/s,T[1]+lift,q.z),.75)}
else{this.steps[i]=null;L(S.l[i],T,f.act&&ATK[f.act]?min(1,k*1.1):k)}}
this.lx=R.x;
// zarba yeganda gavda siltanadi
if(this.hp!==null&&f.hp<this.hp-.6){const d=o.from||-face;this.hv.x+=d*min(.16,.05+(this.hp-f.hp)*.006);this.hv.y+=.03;this.hv.z+=(Math.random()-.5)*.1;this.flash=1}this.hp=f.hp;
this.hv.addScaledVector(this.hit,-.09*dt).multiplyScalar(.86**dt);this.hit.addScaledVector(this.hv,dt);
// aylanish: butun gavda tik o‘q atrofida, sakrab oshishda esa yon o‘q atrofida
const Q=_q.clone().identity(),piv=V(0,1.9,0);let any=false;if(abs(rot-this.spin)>.01&&abs(rot)>.01||abs(this.spin)>.01){this.spin=abs(rot)>.01?rot:(()=>{const m=Math.round(this.spin/(2*PI))*2*PI,z=this.spin-m;return abs(z)<.05?0:z*.6})();if(abs(this.spin)>.01){Q.setFromAxisAngle(UP,this.spin*face);any=true}}
let air=0;if(f.leap&&!f.act){const u=min(1,f.lt/f.lT);air=-Math.sign(f.leap)*PI*2*sm(0,1,u)}else if(f.sig==='l2'&&f.st>5&&f.st<24)air=-Math.sign(f.hx||face)*PI*2*sm(5,23,f.st);else if(f.act==='hurt'&&f.down&&f.y<0)air=0;
if(air){Q.setFromAxisAngle(_d.set(0,0,1),air);any=true;piv.y=1.7}
const G=(p,out,w=0)=>{out.copy(p);if(w)out.addScaledVector(this.hit,w);if(any)out.sub(piv).applyQuaternion(Q).add(piv);return out.multiplyScalar(s).add(R)};
const h=G(S.H,V(),.35),c=G(S.C,V(),1),hh=G(S.hd,V(),1.5);if(f.dig>0){const y=f.dig*3.6*s;for(const p of[h,c,hh])p.y-=y}
const up=V().subVectors(c,h).normalize(),upP=V(0,1,0);{const w=.5+.5*(1-max(0,up.y));if(any)upP.applyQuaternion(Q);upP.lerp(up,w).normalize()}
const fP=front(S.pP,UP,V()),fC=front(S.pC,UP,V());if(any){fP.applyQuaternion(Q);fC.applyQuaternion(Q)}
const al=(F,U)=>{_q.setFromUnitVectors(any?_d.copy(UP).applyQuaternion(Q):UP,U);return F.applyQuaternion(_q)};al(fP,upP);al(fC,up);
const J=this.J,B=this.bones,set=(i,A,Y,F,z=s)=>{frame(this.world[i],A,Y,F,z)},off=(A,r,u,e,RT,U,F)=>V().copy(A).addScaledVector(RT,r*s).addScaledVector(U,u*s).addScaledVector(F,e*s);
const rP=V().crossVectors(fP,upP),rC=V().crossVectors(fC,up);
set(0,h,upP,fP);set(1,V().copy(h).lerp(c,.3),V().copy(upP).lerp(up,.5),V().copy(fP).lerp(fC,.5));set(2,off(c,0,-.32,0,rC,up,fC),up,fC);
const nb=off(c,0,.1,-.02,rC,up,fC),nd=V().subVectors(hh,c).normalize().lerp(up,.45).normalize();const lk=o.look?V().subVectors(o.look,nb).normalize():V(face,0,0);if(f.hp<=0||f.act==='hurt'||any)lk.copy(fC);else{lk.z+=.28;lk.y*=.6;lk.normalize()}
this.lk=this.lk?this.lk.lerp(lk,min(1,.25*dt)).normalize():lk;const lf=V().copy(this.lk);if(lf.dot(fC)<-.2)lf.lerp(fC,.7).normalize();
set(3,nb,nd,V().copy(fC).lerp(lf,.5));const hb=V().copy(nb).addScaledVector(nd,.17*s);const hu=V().copy(nd).lerp(UP,up.y>.6?.5:0).normalize();set(4,hb,hu,lf);this.head.copy(hb).addScaledVector(hu,.22*s);this.core.copy(h).lerp(c,.6);
for(let i=0;i<2;i++){const sd=i?1:-1,b=O.side(sd),a=J.arm(sd),shw=this.b.sh||.4,Sh=off(c,sd*shw,0,0,rC,up,fC),ha=G(S.h[i],V(),.8),el=G(S.e[i],V(),.8);if(f.dig>0){ha.y-=f.dig*3.6*s;el.y-=f.dig*3.6*s}
// yelka qo‘l tomonga biroz cho‘ziladi
const rch=V().subVectors(ha,Sh),d=rch.length();if(d>.95*s)Sh.addScaledVector(rch.normalize(),min(.13*s,(d-.95*s)*.5));Sh.y+=max(0,ha.y-Sh.y)*.09;
const mid=V(),pl=ik(Sh,ha,.6*s,.54*s,el,mid,1.04).clone().negate(),d1=V().subVectors(mid,Sh),d2=V().subVectors(ha,mid);set(b,Sh,d1,pl);set(b+1,mid,d2,pl);const op=S.op[i],hd2=d2.clone().normalize();set(b+2,ha,hd2,pl,op>.5?1e-4:s);set(b+3,ha,hd2,pl,op>.5?s:1e-4);this.hand[i].copy(ha).addScaledVector(hd2,.1*s);
const hp=off(h,sd*.18,-.04,0,rP,upP,fP),A=G(S.l[i],V()),kn=G(S.k[i],V());A.y+=.165*s;if(f.dig>0){A.y-=f.dig*3.6*s;kn.y-=f.dig*3.6*s}kn.addScaledVector(fP,.35*s);const air2=sm(.25,.7,(A.y-R.y)/s);
if(air2>0&&(f.act||f.sig)){const q=V().subVectors(A,hp).normalize();A.addScaledVector(q,-.12*s*air2)}
const km=V(),kf=ik(hp,A,.825*s,.775*s,kn,km,1.1).clone(),t1=V().subVectors(km,hp),t2=V().subVectors(A,km);set(b+4,hp,t1,kf);set(b+5,km,t2,kf);
const ty=i===lead?14:52,ya=face>0?ty*PI/180:PI-ty*PI/180,gf=V(cos(ya),0,sin(ya));if(any)gf.applyQuaternion(Q);const dn=V(0,-1,0).lerp(_c.copy(t2).normalize(),max(air2,up.y<.5?1:0)).normalize(),ff=gf.lerp(kf,max(air2,up.y<.5?1:0)).normalize();if(S.toe>.05&&air2>.3&&i===(E.L?rear:lead)){_c.copy(t2).normalize();ff.lerp(_c,S.toe*.8).normalize();dn.lerp(_d.copy(kf).negate(),S.toe*.8).normalize()}
set(b+6,A,dn,ff);this.foot[i].copy(A).addScaledVector(ff,.12*s)}
const hot=ATK[f.act];if(hot){const hn=HANDS.has(f.act),i=(hn?E.A:E.L)?rear:lead;this.tip.copy(hn?this.hand[i]:this.foot[i])}
const u=this.mat.userData.u;this.flash*=.72**dt;u.uFlash.value.setRGB(1,.75,.5).multiplyScalar(this.flash*.42);u.uT.value=t;u.uIce.value+=((f.ice>0&&f.act==='hurt'?1:0)-u.uIce.value)*.3;u.uDis.value=this.dis;
o.face=face;for(const m of this.cloth)m.step(dt,o,s);
if(this.keep){this.hist.push(this.world.map(m=>m.clone()));if(this.hist.length>9)this.hist.shift()}}
show(v){this.root.visible=v}
// boshyalang: Sarvarning qalpog‘i otilgan payt
qalpoq(v){if(!this.yalang)return;this.mesh.material=v?this.mat:this.yalang;for(const m of this.cloth)if(m.k.qal)m.mesh.visible=v}
dispose(){this.mat.dispose();for(const k of this.cloth){k.mesh.geometry.dispose();k.mesh.material.dispose()}this.root.removeFromParent()}}

// ---- mato: nuqtalar to‘ri (Verlet), gavdaga to‘qnashadi ----
class Mato{constructor(k,J){this.k=k;this.J=J;this.w=k.r?1:k.a.length;this.n=k.n;const N=this.w*this.n;this.p=new Float32Array(N*3);this.o=new Float32Array(N*3);this.seg=k.len/(k.n-1);this.ok=false;
const g=this.geo=new THREE.BufferGeometry(),ring=k.r?7:0,VN=k.r?ring*this.n:N,I=[],pos=new Float32Array(VN*3),col=new Float32Array(VN*3),mat=new Float32Array(VN*4),gl=new Float32Array(VN*2),bp=new Float32Array(VN*3),A=new THREE.Color(k.col),T=new THREE.Color(k.trim||k.col);
if(k.r){for(let i=0;i<this.n-1;i++)for(let j=0;j<ring;j++){const a=i*ring+j,b=i*ring+(j+1)%ring;I.push(a,b,a+ring,b,b+ring,a+ring)}}else for(let i=0;i<this.n-1;i++)for(let j=0;j<this.w-1;j++){const a=i*this.w+j;I.push(a,a+1,a+this.w,a+1,a+this.w+1,a+this.w)}
for(let i=0;i<VN;i++){const r=k.r?i/ring|0:i/this.w|0,c=k.r?0:i%this.w,e=k.trim&&(r===this.n-1||c===0||c===this.w-1)&&this.w>2?T:k.tie&&r>=this.n-2?new THREE.Color(k.tie):A,d=.72+.28*r/(this.n-1);col.set([e.r*d,e.g*d,e.b*d],i*3);mat.set([.88,0,1,k.pat===9?9:1],i*4);const ed=this.w>2?min(c,this.w-1-c)*k.w/(this.w-1):.2;gl[i*2+1]=k.r||!k.trim&&k.pat!==3?-1:-min(ed+.012,(this.n-1-r)*this.seg+.012);bp.set(k.r?[cos(i%ring)*.1,r*.1,sin(i%ring)*.1]:[(c/(max(1,this.w-1))-.5)*k.w,-r*this.seg,0],i*3)}g.setAttribute('bpos',new THREE.BufferAttribute(bp,3));
g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(VN*3),3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('mat',new THREE.BufferAttribute(mat,4));g.setAttribute('glow',new THREE.BufferAttribute(gl,2));g.setIndex(I);
this.ring=ring;const m=material({side:THREE.DoubleSide,mato:1,rim:J.c.rim,hi:J.c.hi,trim:J.c.trim});this.mesh=new THREE.Mesh(g,m);this.mesh.frustumCulled=false;this.mesh.castShadow=this.mesh.receiveShadow=true;
this.M=new THREE.Matrix4()}
step(dt,o,s){const {k,w,n,p,o:q}=this,M=this.M.multiplyMatrices(this.J.world[k.b],this.J.inv[k.b]),d=dt?min(1.6,dt):0,t=o.t,A=V();
const tw=(j)=>w<3?1:k.w/(k.a.length-1)/max(.01,hypot(k.a[1][0]-k.a[0][0],k.a[1][2]-k.a[0][2]));
for(let j=0;j<w;j++){A.set(...k.a[j]).applyMatrix4(M);const i=j*3;p[i]=q[i]=A.x;p[i+1]=q[i+1]=A.y;p[i+2]=q[i+2]=A.z}
if(!this.ok){this.ok=true;const e=M.elements,D=V(...k.d).normalize().transformDirection(M);for(let r=1;r<n;r++)for(let j=0;j<w;j++){const i=(r*w+j)*3,b=j*3;for(let c=0;c<3;c++)p[i+c]=q[i+c]=p[b+c]+D.getComponent(c)*this.seg*r*s}}
const wd=(o.wind||0)*-(o.face||1),g=-.0042*d*d*(k.stiff?.2:1),dr=.965**d;for(let r=1;r<n;r++)for(let j=0;j<w;j++){const i=(r*w+j)*3,gu=(sin(t*3.1+r*.7+j*.5+k.a[0][2]*20)+sin(t*5.3+r*1.1))*.0011*k.wind;
for(let c=0;c<3;c++){const v=(p[i+c]-q[i+c])*dr;q[i+c]=p[i+c];p[i+c]+=max(-.35,min(.35,v))*min(1,d||1)}p[i+1]+=g;p[i]+=(wd*.0016*k.wind+gu*.6)*d;p[i+2]+=gu*d}
const Wd=this.J.world,C=[[Wd[0],.35],[Wd[2],.34],[Wd[O.side(-1)+O.TH],.26,-1],[Wd[O.side(1)+O.TH],.26,1]].map(([m,r,l])=>{const e=m.elements;return l?[e[12]+e[4]*.42,e[13]+e[5]*.42,e[14]+e[6]*.42,r*s]:[e[12],e[13],e[14],r*s]});
const D=k.stiff?V(...k.d).normalize().transformDirection(M):null;
for(let z=0;z<4;z++){for(let r=1;r<n;r++)for(let j=0;j<w;j++){const i=(r*w+j)*3,u=i-w*3;let x=p[i]-p[u],y=p[i+1]-p[u+1],c=p[i+2]-p[u+2],l=hypot(x,y,c)||1e-6,L=this.seg*s,e=(l-L)/l,a=r===1?1:.5;p[i]-=x*e*a;p[i+1]-=y*e*a;p[i+2]-=c*e*a;if(r>1){p[u]+=x*e*.5;p[u+1]+=y*e*.5;p[u+2]+=c*e*.5}
if(j){const v=i-3,W=(k.cape?k.w/(w-1)*(.45+.55*r/(n-1)):w>2?k.w/(w-1):k.w*(r===n-1&&!k.trim?.55:1)*min(1,.45+r*.3))*s;x=p[i]-p[v];y=p[i+1]-p[v+1];c=p[i+2]-p[v+2];l=hypot(x,y,c)||1e-6;e=(l-W)/l*.5;p[i]-=x*e;p[i+1]-=y*e;p[i+2]-=c*e;p[v]+=x*e;p[v+1]+=y*e;p[v+2]+=c*e}
if(z>1){if(k.b!==O.HED||k.r)for(const [X,Y,Z,R] of C){x=p[i]-X;y=p[i+1]-Y;c=p[i+2]-Z;l=x*x+y*y+c*c;if(l<R*R&&l>1e-8){l=R/Math.sqrt(l);p[i]=X+x*l;p[i+1]=Y+y*l;p[i+2]=Z+c*l}}if(p[i+1]<.03)p[i+1]=.03}}
if(D)for(let r=1;r<n;r++)for(let j=0;j<w;j++){const i=(r*w+j)*3,b=j*3,bend=r/(n-1);for(let c=0;c<3;c++){const T=p[b+c]+(D.getComponent(c)*(1-bend*.35)+(c===1?-bend*bend*.35:0))*this.seg*r*s;p[i+c]+=(T-p[i+c])*k.stiff}}}
const P=this.geo.attributes.position;if(!k.r)P.array.set(p);else{const N=this.geo.attributes.normal,X=V(),Y=V(),Z=V();for(let r=0;r<n;r++){const i=r*3,a=max(0,r-1)*3,b=min(n-1,r+1)*3;Y.set(p[b]-p[a],p[b+1]-p[a+1],p[b+2]-p[a+2]).normalize();X.set(0,0,1).cross(Y).normalize();Z.crossVectors(Y,X);const u=r/(n-1),R=(k.r[0]+(k.r[1]-k.r[0])*u)*(1+.22*(r%2))*(r===n-1?.3:r===n-2?.62:1)*s;
for(let j=0;j<this.ring;j++){const h=j/this.ring*2*PI,cx=cos(h),cz=sin(h),v=r*this.ring+j;N.setXYZ(v,X.x*cx+Z.x*cz,X.y*cx+Z.y*cz,X.z*cx+Z.z*cz);P.setXYZ(v,p[i]+N.getX(v)*R,p[i+1]+N.getY(v)*R,p[i+2]+N.getZ(v)*R)}}N.needsUpdate=true}
P.needsUpdate=true;if(!k.r)this.geo.computeVertexNormals();this.mesh.material.userData.u.uDis.value=this.J.dis}}
return{uL,bor:(k,q)=>CACHE.has(k+'|'+q),Jangchi,material,geometry,V,wx,px,want,pose,frame,det}})();

// 3D yadro: chizuvchi, kamera, yorug‘lik, jangchilarni o‘yin holatiga ulash. O‘yin hisobi faqat o‘qiladi.
// Kadr butun oynani to‘ldiradi, o‘yin yozuvlari (jon chizig‘i, vaqt) ustidagi 16:9 tuvalda qoladi: nuqta() 3D joyni o‘sha tuvalga o‘tkazadi.
const Yadro=(()=>{
const {min,max,abs,sin,cos,PI,exp,hypot}=Math,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),wx=x=>(x-800)/100;
const sm=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
// Sifat darajalari: 0 zaif telefon, 1 telefon va oddiy noutbuk, 2 kuchli kompyuter
const SF=[{dpr:1,sh:1024,post:0,aa:0,tor:0,q:1.75},{dpr:1.5,sh:1024,post:1,aa:2,tor:2,q:1.35},{dpr:2,sh:2048,post:1,aa:4,tor:4,q:1}];
let R,sc,cam,cv,ok=false,W=1,H=1,box={x:0,y:0,w:1,h:1},tier=2,scale=1,pm,key,hem,rim,tors=[],fxl=[],skyMesh,sahna=null,sahnaN=-1,env=null,T=0,qop=null;
const at=V(0,2,0),pos=V(0,1.7,9),want={p:V(),a:V()},_v=V(),_w=V();
let slots=[null,null],ghosts=[null,null],kx=0,titr=0,yaw=0,dist=9,flash=0,flashC=new THREE.Color(),dim=0,aber=0,menuT=0,snap=true;

// ---- yakuniy tasvir: bloom, rang, vinetka ----
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const fsq=(fs,un,o={})=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 v;\n'+fs,uniforms:un,depthTest:false,depthWrite:false,toneMapped:false,...o});
let rt,mips=[],mB,mD,mU,mC,qs,qm,qc;
function postInit(){qs=new THREE.Scene();qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);qm=new THREE.Mesh(new THREE.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);
const t=()=>({value:null}),p=()=>({value:new THREE.Vector2()});
mB=fsq('uniform sampler2D t;uniform vec2 p;void main(){vec3 s=vec3(0.);float w=0.;for(int i=0;i<4;i++){vec3 c=texture2D(t,v+p*(vec2(i&1,i>>1)*2.-1.)).rgb;if(!(c.r+c.g+c.b<1e4))c=vec3(0.);c=min(c,vec3(24.));float k=1./(1.+max(c.r,max(c.g,c.b)));s+=c*k;w+=k;}s/=w;float l=max(s.r,max(s.g,s.b));s*=smoothstep(.85,2.1,l);gl_FragColor=vec4(s,1.);}',{t:t(),p:p()});
mD=fsq('uniform sampler2D t;uniform vec2 p;void main(){vec3 s=texture2D(t,v).rgb*4.;for(int i=0;i<4;i++)s+=texture2D(t,v+p*(vec2(i&1,i>>1)*2.-1.)).rgb;gl_FragColor=vec4(s/8.,1.);}',{t:t(),p:p()});
mU=fsq('uniform sampler2D t;uniform vec2 p;uniform float k;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1)*2.-1.;s+=texture2D(t,v+p*d).rgb*2.;s+=texture2D(t,v+p*2.*(i<2?vec2(d.x,0.):vec2(0.,d.x))).rgb;}gl_FragColor=vec4(s/12.*k,1.);}',{t:t(),p:p(),k:{value:1}},{blending:THREE.AdditiveBlending,transparent:true});
mC=fsq(`uniform sampler2D t,b;uniform float uB,uAb,uDim,uV,uT;uniform vec3 uF;uniform vec2 uC;
vec3 aces(vec3 c){c*=1.0/.6;const mat3 a=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),d=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=a*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(d*c,0.,1.);}
void main(){vec2 d=v-uC;vec3 c;if(uAb>.001){vec2 o=d*uAb;c=vec3(texture2D(t,v+o).r,texture2D(t,v).g,texture2D(t,v-o).b)*.5+(texture2D(t,v-o*1.5).rgb+texture2D(t,v-o*3.).rgb)*.25;}else c=texture2D(t,v).rgb;
if(!(c.r+c.g+c.b<1e4))c=vec3(0.);c+=texture2D(b,v).rgb*uB;c+=uF;c*=1.-uDim*smoothstep(.12,.75,length(d*vec2(1.4,1.)));c=aces(c);
float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,1.03);c=mix(c,c*c*(3.-2.*c),.16);vec2 q=v-.5;c*=1.-uV*smoothstep(.35,.95,length(q*vec2(1.15,1.)));
c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(sin(dot(gl_FragCoord.xy+uT,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;gl_FragColor=vec4(c,1.);}`,{t:t(),b:t(),uB:{value:.5},uAb:{value:0},uDim:{value:0},uV:{value:.42},uT:{value:0},uF:{value:new THREE.Color(0)},uC:{value:new THREE.Vector2(.5,.5)}})}
function postSize(w,h){if(rt)rt.dispose();for(const m of mips)m.dispose();mips=[];rt=null;if(!SF[tier].post)return;const o={type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false};rt=new THREE.WebGLRenderTarget(w,h,{...o,depthBuffer:true,samples:SF[tier].aa});let a=w,b=h;for(let i=0;i<5;i++){a=max(2,a>>1);b=max(2,b>>1);mips.push(new THREE.WebGLRenderTarget(a,b,o))}}
const pass=(m,src,dst,k=1)=>{m.uniforms.t.value=src.texture;m.uniforms.p.value.set(k/src.width,k/src.height);qm.material=m;R.setRenderTarget(dst);R.render(qs,qc)};
function yakun(){const ac=R.autoClear;R.autoClear=false;let kuch=0;if(L.post){pass(mB,rt,mips[0]);for(let i=1;i<mips.length;i++)pass(mD,mips[i-1],mips[i]);for(let i=mips.length-1;i>0;i--){mU.uniforms.k.value=i>2?1:.8;pass(mU,mips[i],mips[i-1])}kuch=.30}
const u=mC.uniforms;u.t.value=rt.texture;u.b.value=mips[0].texture;u.uB.value=kuch;u.uAb.value=L.post?aber:0;u.uDim.value=dim;u.uV.value=L.post?.42:0;u.uT.value=T*60%100;u.uF.value.copy(flashC).multiplyScalar(flash*.16);qm.material=mC;R.setRenderTarget(null);R.render(qs,qc);R.autoClear=ac}

// ---- ishga tushirish ----
function init(canvas,t){cv=canvas;try{const x=cv.getContext('webgl2',{antialias:t<1,alpha:false,powerPreference:'high-performance',stencil:false});if(!x)return false;
const i=x.getExtension('WEBGL_debug_renderer_info'),n=i?String(x.getParameter(i.UNMASKED_RENDERER_WEBGL)):'';if(/swiftshader|llvmpipe|software/i.test(n))t=0;
R=new THREE.WebGLRenderer({canvas:cv,context:x,antialias:t<1})}catch(e){console.warn('3D ochilmadi:',e.message);return false}
tier=t;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.info.autoReset=true;R.debug.checkShaderErrors=!!window.SINOV;
sc=new THREE.Scene();sc.fog=new THREE.FogExp2('#000',.01);cam=new THREE.PerspectiveCamera(36,16/9,.2,260);pm=new THREE.PMREMGenerator(R);
key=new THREE.DirectionalLight('#fff',3);key.castShadow=true;const s=key.shadow;s.bias=-.0004;s.normalBias=.035;s.radius=3;Object.assign(s.camera,{left:-9.5,right:9.5,top:7,bottom:-5,near:1,far:40});sc.add(key,key.target);
rim=new THREE.DirectionalLight('#fff',2);sc.add(rim,rim.target);hem=new THREE.HemisphereLight('#fff','#444',1);sc.add(hem);
for(let i=0;i<4;i++){const l=new THREE.PointLight('#fff',0,11,1.8);tors.push(l)}for(let i=0;i<2;i++){const l=new THREE.PointLight('#fff',0,10,1.8);fxl.push(l);sc.add(l)}
skyMesh=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),Sahna.skyM);skyMesh.frustumCulled=false;skyMesh.renderOrder=-5;sc.add(skyMesh);postInit();sifat(t);Effekt.init(sc,api);
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false});cv.addEventListener('webglcontextrestored',()=>location.reload());ok=true;return true}
function sifat(t){tier=t;scale=1;const s=SF[t];key.shadow.mapSize.set(s.sh,s.sh);if(key.shadow.map){key.shadow.map.dispose();key.shadow.map=null}tors.forEach((l,i)=>{if(i<s.tor)sc.add(l);else l.removeFromParent()});for(let i=0;i<2;i++)yop(i);sahnaN=-1;W=0;olcham()}
// ochiq: panel bilan tugmalar orasidagi ochiq maydon (oynadagi piksellarda). Jangchilar shu yerga sig‘adi.
const ochiq={l:0,r:1,t:0,b:1},rect=i=>document.getElementById(i).getBoundingClientRect();
function olcham(){const w=innerWidth,h=innerHeight,B=document.body.classList,jang=B.contains('fight'),c=jang&&rect('box'),b=jang?{x:c.left,y:c.top,w:c.width,h:c.height}:{x:0,y:0,w,h};
Object.assign(ochiq,{l:0,r:w,t:b.y+b.h*.1,b:h});if(jang&&!B.contains('over')){const m=rect('mv'),a=rect('atk');if(a.height>0&&m.height>0){if(B.contains('touch')&&w>h){ochiq.l=m.right;ochiq.r=a.left}else ochiq.b=min(m.top,a.top)}}

if(w!==W||h!==H||cv.sc!==scale){W=w;H=h;cv.sc=scale;const d=min(devicePixelRatio||1,SF[tier].dpr)*scale;R.setPixelRatio(d);R.setSize(w,h,false);postSize(max(2,w*d|0),max(2,h*d|0))}box=b}

// ---- maydon ----
function joy(n){if(n===sahnaN)return;sahnaN=n;if(sahna){sahna.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material!==Sahna.mat)o.material.dispose()});sahna.g.removeFromParent()}
if(qop){qop.root.removeFromParent();qop=null}sahna=Sahna.qur(n);const d=sahna.d,k=Sahna.skyU,C=c=>new THREE.Color(c);sc.add(sahna.g);
k.uA.value.set(d.sky[0]);k.uB.value.set(d.sky[1]);k.uC.value.set(d.sky[2]);const m=d.oy;if(m){k.uMp.value.set(m[0],m[1],-.86);k.uMr.value=m[2];k.uM.value.set(m[3]);k.uMk.value=m[4]||1;k.uHil.value=m[5]||0}else k.uMr.value=0;
k.uSt.value=d.star||0;k.uCl.value=d.cloud||0;k.uCc.value.set(d.cc||d.sky[1]);k.uAu.value=d.aur||0;Sahna.u.uAc.value.set(d.ac);Sahna.u.uWet.value=d.wet||0;
key.color.set(d.key[0]);key.intensity=key.k=d.key[1];key.o=V(...d.key[2]);rim.color.set(d.rim[0]);rim.k=d.rim[1];hem.color.set(d.hem[0]);hem.groundColor.set(d.hem[1]);hem.intensity=hem.k=d.hem[2];sc.fog.color.set(d.fog[0]);sc.fog.density=d.fog[1];
tors.forEach((l,i)=>{const t=sahna.tor[i];l.k=0;if(t){l.position.set(t.pos[0],t.pos[1]+.4,t.pos[2]+.5);l.color.set(t.c);l.k=t.k*22}});
const es=new THREE.Scene(),sk=new THREE.Mesh(skyMesh.geometry,Sahna.skyM),fl=new THREE.Mesh(new THREE.CircleGeometry(30,24).rotateX(-PI/2).translate(0,-2,0),new THREE.MeshBasicMaterial({color:C(d.hem[1]).multiplyScalar(.7)})),kb=new THREE.Mesh(new THREE.SphereGeometry(2.4,16,12),new THREE.MeshBasicMaterial({color:C(d.key[0]).multiplyScalar(9)})),rb=new THREE.Mesh(new THREE.SphereGeometry(2,16,12),new THREE.MeshBasicMaterial({color:C(d.rim[0]).multiplyScalar(5)}));kb.position.copy(key.o).multiplyScalar(1.4);rb.position.set(-3,6,-13);sk.frustumCulled=false;es.add(sk,fl,kb,rb);
if(env)env.dispose();env=pm.fromScene(es,.03,.1,100);sc.environment=env.texture;sc.environmentIntensity=.75;
if(n===4){qop=Sahna.qop();sc.add(qop.root)}Effekt.joy(n,d);snap=true}

// ---- kim jangda ----
const mx=(a,b,k)=>'#'+new THREE.Color(b).lerp(new THREE.Color(a),k).getHexString();
const SOCH=['#160d09','#24110d','#20120b','#120b08'],HOSH=['#f0b73f','#ffd9a0','#d9b25a','#2b5fd9'];
const qahr=(h,c)=>({...c,hair:SOCH[h],trim:c.mask?c.sash:HOSH[h],cap:c.mask?c.top:'#2b5fd9',rim:mx(c.hi,'#000000',.10)});
function soya(hi,k={}){return{skin:mx(hi,'#3a2e4e',.17),top:mx(hi,'#352b4e',.24),hi,sash:mx(hi,'#40304a',.62),leg:mx(hi,'#2a2340',.16),boot:'#191320',hair:'#120c1c',metal:mx(hi,'#5a6072',.28),plate:mx(hi,'#3a3d50',.16),trim:mx(hi,'#5a4a50',.75),eye:hi,rim:mx(hi,'#000000',.24),...k}}
function kim(i,f){if(NET||i===0){const c=i===0?HERO:f.look,h=f.hero;return{def:Qiyofa.HERO[h],c:qahr(h,c),k:'q'+h+c.top}}
if(fist)return{def:Qiyofa.YALANG,c:soya(foe[1]),k:'y'};if(boss()){const n=level/10-1,d=Qiyofa.KING[n];return{def:d,c:{...soya(foe[1]),...d.c},k:'k'+n+foe[1]}}
const n=(level-1)%10%3;return{def:Qiyofa.FOE[n],c:soya(foe[1]),k:'s'+n+foe[1]}}
function yop(i){if(slots[i]){slots[i].dispose();slots[i]=null}if(ghosts[i]){ghosts[i].root.removeFromParent();ghosts[i].mat.dispose();ghosts[i]=null}}
function ol(i,w){const s=slots[i];if(s&&s.kk===w.k)return s;yop(i);const J=new Harakat.Jangchi(w.def,w.c,SF[tier].q,w.k);J.kk=w.k;J.px=null;sc.add(J.root);slots[i]=J;return J}
// Keyingi raqib menyuda oldindan yasab qo‘yiladi: jang boshlanganda kutilmaydi.
let bosh=0;function oldindan(){if(state!=='menu'||bosh++<40)return;bosh=-1e9;try{const l=level,f=fist;level=D.lvl;fist=false;const F0=foe;foe=level%10?[foeName(level),STY[foeSty()].c]:[...KING[level/10-1]];const w=kim(1,{});level=l;fist=f;foe=F0;if(!Harakat.bor(w.k,SF[tier].q))new Harakat.Jangchi(w.def,w.c,SF[tier].q,w.k).dispose()}catch(e){console.warn(e.message)}}
function egizak(i,J,f,on){let g=ghosts[i];if(!on){if(g)g.root.visible=false;J.keep=false;J.hist.length=0;return}J.keep=true;if(J.hist.length<4)return;
if(!g){const mat=Harakat.material({ghost:.62,hi:'#9a7bff'}),bones=J.bones.map(()=>{const b=new THREE.Bone();b.matrixAutoUpdate=b.matrixWorldAutoUpdate=false;return b}),m=new THREE.SkinnedMesh(J.geo,mat);m.bind(new THREE.Skeleton(bones,J.inv),new THREE.Matrix4());m.frustumCulled=false;m.renderOrder=3;const root=new THREE.Group();root.add(m);sc.add(root);g=ghosts[i]={root,mat,bones}}
g.root.visible=true;const h=J.hist[0],d=-f.face*.85;g.bones.forEach((b,j)=>{b.matrixWorld.copy(h[j]);b.matrixWorld.elements[12]+=d;b.matrixWorld.elements[14]-=.25});g.mat.userData.u.uGhost.value=.62*min(1,f.twin/40)}

// ---- jang tugagach ----
// O‘yin hisobi oxirgi zarbada to‘xtaydi. Ko‘rinish esa davom etadi: nusxa olinadi, usul va zarba holati o‘chiriladi, g‘olib o‘z g‘alaba holatiga o‘tadi.
let gal=0;const TOZA={act:null,sig:null,t:0,st:0,y:0,low:false,leap:0,dig:0,dash:0,rush:0,arm:0,mir:0,safe:0,slow:0,ice:0,burn:0,twin:0,gal:null};
function yakunda(i,f){if(gal<14||f.hp<=0)return f;const g=Object.assign(Object.create(f),TOZA),w=NET?NET.w===(i?1-NET.me:NET.me):true;if(w)g.gal={t:gal-14,n:NET||i===0?f.hero:boss()?0:4};return g}
// Qalpoq qo‘lda yoki havoda bo‘lsa, boshda ko‘rinmaydi.
const otilgan=f=>f.sig==='s1'&&f.st>=5&&f.st<=12||haz.some(h=>h.k==='hat'&&h.f===f);

// ---- kamera ----
// Ikkala jangchi doim kadrda. Yaqin kelganda kamera ham yaqinlashadi, uzoqlashganda ortga chekinadi.
const sur={x:0,y:0};let yangiJoy=true;
function kamera(dt,a,b){const asp=box.w/box.h,tik=H>W*1.05,fov=(tik&&a?22:36)*PI/180,fk=tik&&a?1.25:1,th=Math.tan(fov/2);let A=want.a,Q=want.p,k=1-exp(-dt*.09),zor=null;
if(!a){menuT+=dt/60;const y=.32+sin(menuT*.11)*.22,d=tik?7.4:6.6;A.set(tik?0:-1.35,tik?1.25:1.85,0);Q.set(A.x+sin(y)*d,1.55+sin(menuT*.17)*.15,cos(y)*d);k=1-exp(-dt*.05)}
else{const ax=a.sx,bx=b?b.sx:0,mid=(ax+bx)/2,gap=abs(ax-bx),top=max(a.sy,b?b.sy:0),shoh=!NET&&!fist&&!train&&boss()?.62:0,bor=(ochiq.r-ochiq.l)/box.w,ph=(ochiq.b-ochiq.t)/box.h,nW=max(gap+(tik?2.1:3.1),(gap+1.2)/bor*.85),need=max(nW/(2*th*asp),(3.6+shoh+top*(tik?.3:.8))/(2*th*ph));let d=min(tik?24:17.5,max(tik?6.4:7.2,need)),y=.10*sin(T*.21)+max(-.16,min(.16,-mid*.03));
let ay=1.86+shoh*.5+top*.44+(d-8)*.05,cy=1.42+(d-8)*.1+top*.2;for(const f of[P,E])if(f&&f.sig==='zor'&&f.st<34)zor=f;
if(slow>0&&state!=='fight'){const w=P.hp<=0?1:0,o=1-slow/90,u=w===0?a:b||a;A.set(mid*.6+u.sx*.4,tik?1.6:2.4,0);const g=(u.sx>mid?-1:1)*(.55+.5*o);d=max(tik?5.4:8.2,min(9,gap*.7+4.2))*fk;Q.set(A.x+sin(g)*d,1.0+o*.8,cos(g)*d);k=1-exp(-dt*.07)}
else if(state==='over'&&!NET){const w=P.hp<=0?1:0,u=w===0?a:b||a,g=(w?-.35:.35)+sin(T*.25)*.18;d=(tik?5.8:6.7)*fk;A.set(u.sx-(tik?0:1.45),tik?2.1:2.32,0);Q.set(A.x+sin(g)*d,1.35,cos(g)*d);k=1-exp(-dt*.035)}
else if(intro>35&&!NET&&!fist&&!train&&wins[0]+wins[1]===0){const o=sm(boss()?170:125,40,intro),u=1-o;y=1.05*u;A.set((b.sx-(tik?0:1.3))*u+mid*o,1.86+.35*u,0);const z=d*(o)+(boss()?6.6:6.0)*fk*u;Q.set(A.x-sin(y)*z,cy*o+.85*u,cos(y)*z);if(snap){at.copy(A);pos.copy(Q);snap=false}k=1-exp(-dt*.16)}
else{if(zor){const u=zor===P?a:b||a,e=sm(0,16,zor.st);A.set(mid+(u.sx-mid)*.45*e,ay,0);d*=1-.16*e;y+=(u.sx<mid?-1:1)*-.22*e;cy-=.45*e}else A.set(mid,ay,0);if(top>1)k=1-exp(-dt*.16);Q.set(A.x+sin(y)*d,max(.55,cy),cos(y)*d);if(gap<2.6&&slow>0)k*=.6}}
if(snap){at.copy(A);pos.copy(Q);snap=false}else{at.lerp(A,k);pos.lerp(Q,k)}
const t=titr=max(titr*.86**dt,shake*.0042);cam.position.copy(pos);cam.position.x+=sin(T*83)*t;cam.position.y+=sin(T*97+1)*t*.8;cam.fov=fov*180/PI;cam.aspect=box.w/box.h;_v.copy(at);_v.y+=sin(T*71)*t*.6;cam.lookAt(_v);cam.rotateZ(sin(T*61)*t*.03);
let sx=0,sy=0;if(a){const p=box.h/(2*th*max(3,pos.distanceTo(at))),oy=box.y+box.h/2+1.86*p;sy=tik?(ochiq.t+box.h*.08+ochiq.b)/2+1.8*p-oy:min(0,ochiq.b-9-oy);sx=((ochiq.l+ochiq.r)/2-(box.x+box.w/2))*.7}
if(yangiJoy){sur.x=sx;sur.y=sy;yangiJoy=false}else{sur.x+=(sx-sur.x)*min(1,.15*dt);sur.y+=(sy-sur.y)*min(1,.15*dt)}
cam.setViewOffset(box.w,box.h,-box.x-sur.x,-box.y-sur.y,W,H);cam.updateMatrixWorld();dim+=((zor?.75:0)-dim)*.12*dt;aber+=(((zor&&zor.st>8?.004:0)+min(.008,max(0,shake-8)*.0005))-aber)*min(1,.35*dt)}
const _p=new THREE.Matrix4();
// 3D nuqta -> 1600x900 tuvaldagi joy
function nuqta(x,y,z=0){_w.set(x,y,z).project(cam);return[((_w.x+1)/2*W-box.x)/box.w*1600,((1-_w.y)/2*H-box.y)/box.h*900]}

// ---- kadr ----
let ot=0,sek=0,ek=0,eM=[],PF=null;
function kadr(){if(!ok)return;const now=performance.now(),ms=min(100,now-ot);ot=now;const dt=ms/16.667*(slow>0&&!NET?.4:1);T+=dt/60;olcham();const u=Sahna.u;u.uT.value=T;
const menuda=!P,n=menuda?(D.lvl>1?LANDS[(min(100,D.lvl)-1)/10|0].sc:0):scene;joy(n);
sc.fog.density=L.fog?sahna.d.fog[1]:0;if(sahna.mist)sahna.mist.visible=!!L.fog&&tier>0;sahna.rain.visible=!!L.rain;if(sahna.glm)sahna.glm.visible=!!L.light;rim.intensity=L.light?rim.k:0;tors.forEach((l,i)=>l.intensity=L.light?l.k*(.85+.15*sin(T*11+i*2)*sin(T*7.3+i)):0);key.castShadow=!!L.shade;hem.intensity=hem.k*(L.shade?1:2.1);Sahna.u.uL.value.set(L.base,L.tex);Harakat.uL.value.set(L.base,L.tex);sc.environmentIntensity=L.light?.75:.35;
if(tier<2){sahna.g.children[0].castShadow=false}
// chaqmoq chaqnashi
if(sahna.d.chaq){if(!sahna.next)sahna.next=T+2;if(T>sahna.next){sahna.next=T+3+Math.random()*6;sahna.fl=1;Effekt.osmon();if(P&&state==='fight')Ovoz.play('guldur',{k:.35})}sahna.fl=max(0,(sahna.fl||0)-.06*dt);u.uFl.value=sahna.fl*(sin(T*70)>-.2?1:.3)}else u.uFl.value=0;
let a=null,b=null,ks=[];const wind=sahna.d.yel||.6;
if(menuda){const w={def:Qiyofa.HERO[D.hero],c:qahr(D.hero,lookOf(D.hero)),k:'q'+D.hero+lookOf(D.hero).top};a=ol(0,w);if(slots[1])slots[1].show(false);egizak(0,a,null,false);MF.hero=D.hero;MF.s=HSIZE[D.hero];MF.sty=D.style;a.sx=H>W*1.05?0:.35;a.sy=0;a.show(true);a.update(MF,dt,{x:800+a.sx*100,y:0,t:T,wind,look:_v.set(6,2.4,3)});oldindan()}
else{bosh=0;gal=state==='fight'?0:gal+dt;const fs=[P,E],bo=fs.map(f=>!(state!=='fight'&&slow<=0)&&otilgan(f));fs.forEach((f,i)=>fs[i]=yakunda(i,f));ks=fs;for(let i=0;i<2;i++){const f=fs[i];if(train&&i===1){if(slots[1])slots[1].show(false);continue}
const J=ol(i,kim(i,f));if(J.px===null||abs(J.px-f.x)>260||J.of!==(i?E:P)&&!NET){J.px=f.x;J.py=f.y;if(J.of!==(i?E:P)&&!NET)J.reset();J.of=i?E:P}J.qalpoq(!bo[i]);const k=min(1,1-(1-.62)**dt);J.px+=(f.x-J.px)*k;J.py+=(f.y-J.py)*min(1,k*1.2);J.sx=wx(J.px);J.sy=max(0,-J.py/100);J.show(true)}
a=slots[0];b=train?null:slots[1];if(b)b.show(true);
for(let i=0;i<2;i++){const f=fs[i],J=i?b:a;if(!J)continue;const o=i?a:b;J.update(f,dt,{x:J.px,y:J.py,t:T,wind:wind+(f.sig==='boron'?3:0),look:f.gal?_v.copy(cam.position):o?o.head:_v.set(2,2.6,0),from:Math.sign(f.x-fs[1-i].x)||-f.face});
const m=J.mesh;m.visible=!(f.safe>0&&!f.down&&T*20%2<.8);egizak(i,J,f,f.twin>0)}
if(qop){const sw=E.act==='hurt'?sin(E.t/3)*.35*exp(-E.t*.04):sin(T)*.012;qop.bag.rotation.z=sw*(E.x>P.x?1:-1);qop.root.position.x=wx(E.x);b={sx:wx(E.x),sy:0,qop:1}}}
kamera(dt,menuda?null:a,b);kx+=(at.x-kx)*1;key.position.copy(key.o).multiplyScalar(1.7);key.position.x+=kx;key.target.position.set(kx,0,-1);const px=19/key.shadow.mapSize.x;key.position.x=Math.round(key.position.x/px)*px;key.target.position.x=key.position.x-key.o.x*1.7;rim.position.set(kx+(sahna.d.key[2][0]>0?-5:5),5.5,-7);rim.target.position.set(kx,1.5,0);skyMesh.position.copy(cam.position);
flash*=.82**dt;Effekt.kadr(dt,T,ks,[a,b],fxl,cam);
if(PF)PF();
const post=SF[tier].post&&rt;R.setRenderTarget(post?rt:null);R.render(sc,cam);if(post)yakun();moslash(ms)}
const MF={x:800,y:0,face:1,act:null,sig:null,t:0,st:0,hp:100,s:1,hero:0,sty:'nur',stun:0};
// Kadr tezligi pasaysa, avval aniqlik, keyin daraja kamayadi. O‘yin tezligi rasmdan muhim.
function moslash(ms){if(document.hidden||ms>99||window.SINOV===2){eM=[];return}eM.push(ms);sek+=ms;if(sek<1500||eM.length<12)return;const m=eM.sort((x,y)=>x-y)[eM.length>>1];eM=[];sek=0;if(m>21.5&&(ek=min(ek,0)-1)<=-2){ek=0;if(scale>.62)scale=max(.6,scale*.84);else if(tier>0)sifat(tier-1)}else if(m<=17.5)ek=min(3,ek+1);else ek=0}

// ---- tanlov oynasidagi jangchilar ----
const pv=[];function namoyish(i,ctx,w,h,hero,c,ready,on){if(!ok)return;let s=pv[i];const k='q'+hero+c.top;if(!s){const S=new THREE.Scene(),l=new THREE.DirectionalLight('#fff0d8',3.2),r=new THREE.DirectionalLight('#7fb0ff',2.4);l.position.set(2,5,6);r.position.set(-3,4,-5);S.add(l,r,new THREE.HemisphereLight('#b9d0ff','#5a4030',1.5));s=pv[i]={S,c:new THREE.PerspectiveCamera(30,1,.1,50),J:null}}
if(!s.J||s.k!==k){if(s.J)s.J.dispose();s.k=k;s.J=new Harakat.Jangchi(Qiyofa.HERO[hero],qahr(hero,c),max(1.35,SF[tier].q),k);s.S.add(s.J.root)}if(env)s.S.environment=env.texture;
s.f=s.f||{...MF};Object.assign(s.f,{face:i?-1:1,s:HSIZE[hero],sig:ready?'zirh':null,st:20});s.J.update(s.f,1,{x:800,y:0,t:T,wind:.5,look:_v.set(i?-6:6,2.6,2.5)});s.c.aspect=w/h;s.c.position.set(i?-1.2:1.2,1.9,7.2);s.c.lookAt(0,1.72,0);s.c.updateProjectionMatrix();
const d=R.getPixelRatio(),a=w/d,b=h/d;R.setRenderTarget(null);R.setScissorTest(true);R.setViewport(0,0,a,b);R.setScissor(0,0,a,b);const cc=R.getClearColor(new THREE.Color()).clone();R.setClearColor('#10163c',1);R.clear();R.render(s.S,s.c);R.setClearColor(cc,1);R.setScissorTest(false);R.setViewport(0,0,W,H);ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);ctx.globalAlpha=on?1:.25;ctx.drawImage(cv,0,cv.height-h,w,h,0,0,w,h);ctx.globalAlpha=1}
const api={flash(c,k){flashC.set(c);flash=max(flash,k)},slots,nuqta,get tier(){return tier},get cam(){return cam}};
return{init,kadr,nuqta,namoyish,sifat,get past(){return(ochiq.b-box.y)/box.h*900},yangi(){snap=yangiJoy=true;Effekt.tozala();for(const s of slots)if(s)s.px=null},get tier(){return tier},get ok(){return ok},get scale(){return scale},get R(){return R},slots,api,get cam(){return cam},get sc(){return sc}}})();

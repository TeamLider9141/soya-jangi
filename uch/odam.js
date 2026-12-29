// Jangchining 3D tanasi. Tayyor model yo‘q: tana, kiyim, yuz va zirh masofa funksiyalari (SDF) bilan
// "haykal" qilinadi va o‘yin ochilganda to‘rga aylantiriladi. Birlik: 1 = o‘yindagi 100 px. Oldi +x, o‘ng tomoni +z.
const Odam=(()=>{
const {min,max,abs,sqrt,hypot,sin,cos,exp,floor,ceil,PI}=Math;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
// Suyaklar. L (z<0) va R (z>0) tomonlar bir xil tartibda: yelka, bilak, musht, ochiq kaft, son, boldir, oyoq.
const PEL=0,SPN=1,CHS=2,NCK=3,HED=4,side=s=>s<0?5:12,UA=0,FA=1,HF=2,HO=3,TH=4,SH=5,FT=6,BONES=19;

// ---- shakllar ----
function rc(a,b,r1,r2,bone,k=.05){const X=b[0]-a[0],Y=b[1]-a[1],Z=b[2]-a[2],l2=X*X+Y*Y+Z*Z||1e-9,rr=r1-r2,a2=l2-rr*rr,il=1/l2,sr=Math.sign(rr)*rr*rr,[ax,ay,az]=a;
return{b:bone,k,c:[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],r:sqrt(l2)/2+max(r1,r2),f(x,y,z){x-=ax;y-=ay;z-=az;const y1=x*X+y*Y+z*Z,z1=y1-l2,tx=x*l2-X*y1,ty=y*l2-Y*y1,tz=z*l2-Z*y1,x2=tx*tx+ty*ty+tz*tz,y2=y1*y1*l2,z2=z1*z1*l2,q=sr*x2;
if((z1<0?-1:1)*a2*z2>q)return sqrt(x2+z2)*il-r2;if((y1<0?-1:1)*a2*y2<q)return sqrt(x2+y2)*il-r1;return(sqrt(x2*a2*il)+y1*rr)*il-r1}}}
function el(c,r,bone,k=.06){const [cx,cy,cz]=c,[a,b,d]=r,A=1/a,B=1/b,C=1/d,m=min(a,b,d);
return{b:bone,k,c,r:max(a,b,d),f(x,y,z){x=(x-cx)*A;y=(y-cy)*B;z=(z-cz)*C;const k0=sqrt(x*x+y*y+z*z);if(k0<.05)return-m;const k1=hypot(x*A,y*B,z*C);return k0*(k0-1)/k1}}}
const sub=(p,k=.02)=>({...p,sub:1,k});
const fat=(p,r)=>({...p,r:p.r+r,f:(x,y,z)=>p.f(x,y,z)-r});
const mir=fn=>[-1,1].flatMap(s=>fn(s,side(s)));
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25},smax=(a,b,k)=>-smin(-a,-b,k);
function fold(ps,x,y,z){let d=1e9;for(const p of ps){const v=p.f(x,y,z);d=p.sub?smax(d,-v,p.k):d>1e8?v:smin(d,v,p.k)}return d}
// Arzon silliq shovqin: mato burmalari va tosh yuzasi uchun
const hsh=(i,j,k)=>{let n=Math.imul(i,374761393)^Math.imul(j,668265263)^Math.imul(k,1274126177);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const L=(a,b,t)=>a+(b-a)*t,NT=new Float32Array(32768);for(let i=0;i<32768;i++)NT[i]=hsh(i&31,i>>5&31,i>>10);
function noise(x,y,z){const i=floor(x),j=floor(y),k=floor(z);x-=i;y-=j;z-=k;const u=x*x*(3-2*x),v=y*y*(3-2*y),w=z*z*(3-2*z);
const a=i&31,b=i+1&31,c=(j&31)<<5,d=(j+1&31)<<5,e=(k&31)<<10,g=(k+1&31)<<10;return L(L(L(NT[a|c|e],NT[b|c|e],u),L(NT[a|d|e],NT[b|d|e],u),v),L(L(NT[a|c|g],NT[b|c|g],u),L(NT[a|d|g],NT[b|d|g],u),v),w)*2-1}

// ---- to‘rga aylantirish (surface nets). Faqat yuzaga yaqin bo‘laklar hisoblanadi, shuning uchun tez. ----
function net(L,out){
const h=(L.h||.025)*(out.q||1),ps=L.p,cut=L.cut,mod=L.mod,lo=[9,9,9],hi=[-9,-9,-9];
for(const p of ps)if(!p.sub)for(let i=0;i<3;i++){lo[i]=min(lo[i],p.c[i]-p.r);hi[i]=max(hi[i],p.c[i]+p.r)}
if(L.box)for(let i=0;i<3;i++){lo[i]=max(lo[i],L.box[0][i]);hi[i]=min(hi[i],L.box[1][i])}
for(let i=0;i<3;i++){lo[i]-=2.5*h;hi[i]+=2.5*h}
const nx=ceil((hi[0]-lo[0])/h)+1,ny=ceil((hi[1]-lo[1])/h)+1,nz=ceil((hi[2]-lo[2])/h)+1,G=new Float32Array(nx*ny*nz).fill(NaN),V=new Int32Array(nx*ny*nz).fill(-1),at=(i,j,k)=>i+nx*(j+ny*k);
const dist=(a,x,y,z)=>{let d=fold(a,x,y,z);if(mod)d=mod(x,y,z,d);if(cut)d=max(d,cut(x,y,z));return d};
const BS=6,hd=BS*h*.9,blocks=[];
for(let bk=0;bk<nz-1;bk+=BS)for(let bj=0;bj<ny-1;bj+=BS)for(let bi=0;bi<nx-1;bi+=BS){const x=lo[0]+(bi+BS/2)*h,y=lo[1]+(bj+BS/2)*h,z=lo[2]+(bk+BS/2)*h;
let dm=1e9;const v=ps.map(p=>{const q=p.f(x,y,z);if(!p.sub)dm=min(dm,q);return q});if(dm>hd*1.5+.06||(cut&&cut(x,y,z)>hd*2.2))continue;if(dm<-hd*2&&(!cut||cut(x,y,z)<-hd*2.2)&&!ps.some((p,i)=>p.sub&&v[i]<hd*1.5))continue;
const a=ps.filter((p,i)=>p.sub?v[i]<hd*2+p.k:v[i]<dm+hd*2+p.k+.05);blocks.push([bi,bj,bk,a]);
for(let k=bk;k<=min(bk+BS,nz-1);k++)for(let j=bj;j<=min(bj+BS,ny-1);j++)for(let i=bi;i<=min(bi+BS,nx-1);i++){const q=at(i,j,k);if(G[q]!==G[q])G[q]=dist(a,lo[0]+i*h,lo[1]+j*h,lo[2]+k*h)}}
const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],g=new Float32Array(8),base=out.pos.length/3;let nv=0;
for(const [bi,bj,bk,a] of blocks)for(let k=bk;k<min(bk+BS,nz-1);k++)for(let j=bj;j<min(bj+BS,ny-1);j++)for(let i=bi;i<min(bi+BS,nx-1);i++){
let m=0,bad=false;for(let c=0;c<8;c++){const v=G[at(i+(c&1),j+(c>>1&1),k+(c>>2))];if(v!==v){bad=true;break}g[c]=v;if(v<0)m|=1<<c}if(bad||!m||m===255)continue;
let x=0,y=0,z=0,n=0;for(const [p,q] of E)if((g[p]<0)!==(g[q]<0)){const t=g[p]/(g[p]-g[q]);x+=(p&1)+((q&1)-(p&1))*t;y+=(p>>1&1)+((q>>1&1)-(p>>1&1))*t;z+=(p>>2)+((q>>2)-(p>>2))*t;n++}
x=lo[0]+(i+x/n)*h;y=lo[1]+(j+y/n)*h;z=lo[2]+(k+z/n)*h;
const e=h*.45,d=dist(a,x,y,z);let gx=dist(a,x+e,y,z)-d,gy=dist(a,x,y+e,z)-d,gz=dist(a,x,y,z+e)-d;const l=hypot(gx,gy,gz)||1;gx/=l;gy/=l;gz/=l;
const s=clamp(d,-h*.5,h*.5);x-=gx*s;y-=gy*s;z-=gz*s;
let ao=1;for(const [r,w] of [[.05,.55],[.13,.45]])ao-=w*(1-clamp(fold(a,x+gx*r,y+gy*r,z+gz*r)/r));
V[at(i,j,k)]=base+nv++;vert(L,a,x,y,z,gx,gy,gz,.35+.65*clamp(ao),out)}
const I=out.idx,P=out.pos,cap=v=>cut(P[v*3],P[v*3+1],P[v*3+2])>-h*.35,quad=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;if(L.open&&cap(a)&&cap(b)&&cap(c)&&cap(d))return;f?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
for(const [bi,bj,bk] of blocks)for(let k=max(1,bk);k<min(bk+BS,nz-1);k++)for(let j=max(1,bj);j<min(bj+BS,ny-1);j++)for(let i=max(1,bi);i<min(bi+BS,nx-1);i++){const o=G[at(i,j,k)]<0;
if((G[at(i+1,j,k)]<0)!==o)quad(V[at(i,j-1,k-1)],V[at(i,j,k-1)],V[at(i,j,k)],V[at(i,j-1,k)],o);
if((G[at(i,j+1,k)]<0)!==o)quad(V[at(i-1,j,k-1)],V[at(i-1,j,k)],V[at(i,j,k)],V[at(i,j,k-1)],o);
if((G[at(i,j,k+1)]<0)!==o)quad(V[at(i-1,j-1,k)],V[at(i,j-1,k)],V[at(i,j,k)],V[at(i-1,j,k)],o)}}
const wt=new Float32Array(BONES),tmp=new THREE.Color();
const rgb=c=>{if(Array.isArray(c))return c;tmp.set(c);return[tmp.r,tmp.g,tmp.b]};
function vert(L,a,x,y,z,nx,ny,nz,ao,o){o.pos.push(x,y,z);o.nor.push(nx,ny,nz);
if(L.bone!==undefined){o.si.push(L.bone,0,0,0);o.sw.push(1,0,0,0)}else{wt.fill(0);let dm=1e9;const ds=a.map(p=>{if(p.sub)return 9;const v=p.f(x,y,z);dm=min(dm,v);return v});a.forEach((p,i)=>{if(p.sub)return;const w=exp(-(ds[i]-dm)*(L.soft||20));if(w>wt[p.b])wt[p.b]=w});
const s=[...wt.keys()].filter(i=>wt[i]>.01).sort((p,q)=>wt[q]-wt[p]).slice(0,4),t=s.reduce((n,i)=>n+wt[i],0);for(let i=0;i<4;i++){o.si.push(s[i]??0);o.sw.push(s[i]===undefined?0:wt[s[i]]/t)}}
let c=L.col,r=L.rough??.8,m=L.metal??0,p=L.pat??0,gl=L.glow??0;if(typeof c==='function'){c=c(x,y,z,nx,ny,nz);if(c&&c.col){r=c.rough??r;m=c.metal??m;p=c.pat??p;gl=c.glow??gl;c=c.col}}
const q=rgb(c);o.col.push(q[0],q[1],q[2]);o.mat.push(r,m,ao,p);o.glow.push(gl,L.tr?L.tr(x,y,z):-1)}
// Oddiy geometriyani (tikan, toj, kristall) bitta suyakka mahkam qo‘shadi
function add(o,geo,mtx,bone,L){const g=geo.index?geo.toNonIndexed():geo;g.applyMatrix4(mtx);g.computeVertexNormals();const P=g.attributes.position,N=g.attributes.normal,b=o.pos.length/3;for(let i=0;i<P.count;i++){vert({...L,bone},[],P.getX(i),P.getY(i),P.getZ(i),N.getX(i),N.getY(i),N.getZ(i),1,o);o.idx.push(b+i)}}
const M4=(p,d,s=1,roll=0)=>{const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(...d).normalize());if(roll)q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),roll));return new THREE.Matrix4().compose(new THREE.Vector3(...p),q,typeof s==='number'?new THREE.Vector3(s,s,s):new THREE.Vector3(...s))};
const spike=(o,p,d,len,r,bone,L,n=8)=>{const g=new THREE.ConeGeometry(r,len,n);g.translate(0,len/2,0);add(o,g,M4(p,d),bone,L)};
const gem=(o,p,d,len,r,bone,L,roll=0)=>{const g=new THREE.CylinderGeometry(r*.72,r,len*.62,6,1,true);g.translate(0,len*.31,0);const t=new THREE.ConeGeometry(r*.72,len*.38,6,1,true);t.translate(0,len*.81,0);const m=M4(p,d,1,roll);add(o,g,m,bone,L);add(o,t,m,bone,L)};

// ---- tana ----
// b: gavda o‘lchami {w: mushak va vazn, sh: yelka kengligi, fem: ayol qomati}
const JC=new Map(),joints=b=>{let j=JC.get(b);if(!j)JC.set(b,j=joints0(b));return j};
function joints0(b){const mk=fn=>{const a=fn(-1),z=fn(1);return s=>s<0?a:z};const w=b.sh||.4,D=[0,-.72,.694];return{hip:[0,1.78,0],spn:[0,2.02,0],chs:[0,2.3,0],nck:[-.02,2.75,0],hed:[.01,2.92,0],arm:mk(s=>{const S=[-.02,2.62,s*w],E=[S[0],S[1]+D[1]*.6,S[2]+s*D[2]*.6],W=[E[0],E[1]+D[1]*.54,E[2]+s*D[2]*.54];return{S,E,W,D:[0,D[1],s*D[2]]}}),leg:mk(s=>({H:[0,1.74,s*.18],K:[.02,.93,s*.205],A:[-.03,.17,s*.225]}))}}
function torso(b,g=0){const w=b.w||1,f=b.fem,n=w-1;return[
el([-.01,1.80,0],[.235+n*.15,.22,(f?.345:.32)+n*.12],PEL,.1),...mir(s=>[el([-.1,1.72,s*.13],[.17,.19,.17],PEL,.08)]),
el([0+n*.12,2.03,0],[.195+n*.3,.27,(f?.235:.275)+n*.2],SPN,.12),
el([-.01,2.36,0],[(f?.205:.235)+n*.12,.34,(f?.285:.335)+n*.15],CHS,.12),el([-.03,2.56,0],[.185+n*.1,.18,(f?.31:.375)+n*.14],CHS,.1),
...mir(s=>[f?el([.12,2.42,s*.115],[.125,.125,.13],CHS,.09):el([.125+n*.05,2.47,s*.155],[.115+n*.05,.125,.175],CHS,.05),el([-.09,2.32,s*.23],[.12+n*.05,.27,.12+n*.1],CHS,.1),rc([-.05,2.84,s*.05],[-.04,2.67,s*(b.sh||.4)*.8],.085+n*.08,.1+n*.06,CHS,.08)])].map(p=>g?fat(p,g):p)}
function arm(b,s,i,g=0){const w=b.w||1,m=(b.fem?.86:1)*(.5+.5*w),{S,E,W}=joints(b).arm(s),at=(A,B,t,dx=0)=>[A[0]+(B[0]-A[0])*t+dx,A[1]+(B[1]-A[1])*t,A[2]+(B[2]-A[2])*t];
return{del:el([S[0],S[1]+.01,S[2]+s*.02],[.155*m,.175*m,.155*m],i+UA,.08),up:rc(at(S,E,.1),E,.118*m,.088*m,i+UA,.06),bi:el(at(S,E,.52,.045),[.085*m,.15*m,.085*m],i+UA,.05),tri:el(at(S,E,.45,-.05),[.08*m,.16*m,.085*m],i+UA,.05),elb:rc(E,E.map((v,j)=>v+(j===0?-.001:0)),.088*m,.088*m,i+FA,.04),fo:rc(at(E,W,.22),W,.103*m,.066*m,i+FA,.06),wr:rc(at(E,W,.85),at(E,W,1.1),.064*m,.06*m,i+FA,.03)}}
const arms=(b,keys,g=0)=>mir((s,i)=>{const a=arm(b,s,i);return keys.map(k=>g?fat(a[k],g):a[k])});
function leg(b,s,i){const w=b.w||1,m=(b.fem?.93:1)*(.55+.45*w),{H,K,A}=joints(b).leg(s);return{th:rc(H,K,.185*m,.12*m,i+TH,.09),qu:el([.05,1.42,s*.2],[.125*m,.26,.12*m],i+TH,.07),kn:el([.04,.93,s*.205],[.11*m,.12,.1*m],i+SH,.05),sh:rc(K,A,.115*m,.075*m,i+SH,.06),ca:el([-.05,.7,s*.215],[.1*m,.2,.095*m],i+SH,.06)}}
const legs=(b,keys,g=0)=>mir((s,i)=>{const a=leg(b,s,i);return keys.map(k=>g?fat(a[k],g):a[k])});

// ---- yuz ----
// Yuz sirtini oldindan (+x) nur bilan topadi: qosh, mo‘ylov va lab terining ustida aniq yotsin
const sirt=(ps,y,z,k=0)=>{let x=.36;for(let i=0;i<40;i++){const d=fold(ps,x,y,z);if(d<.0008)break;x-=d*.8;if(x<-.2)break}return x+k};
function yuz(b){const f=b.fem,B=HED,j=f?.7:1;return[el([-.015,3.165,0],f?[.216,.208,.172]:[.225,.215,.182],B,.08),el([.06,f?3.04:3.03,0],f?[.142,.18,.12]:[.156,.2,.141],B,.08),rc([.03,f?3.0:2.98,-.1*j],[f?.142:.155,f?2.902:2.885,-.032*j],.05*j,.05*j,B,.06),rc([.03,f?3.0:2.98,.1*j],[f?.142:.155,f?2.902:2.885,.032*j],.05*j,.05*j,B,.06),el([f?.158:.168,f?2.892:2.874,0],f?[.034,.034,.03]:[.046,.042,.05],B,.05),
...mir(s=>[el([f?.122:.13,f?3.06:3.048,s*(f?.082:.09)],f?[.054,.036,.042]:[.06,.04,.048],B,.05),rc([.186,3.172,s*.022],[.158,3.178,s*(f?.1:.112)],f?.013:.027,f?.012:.022,B,.035),el([-.015,3.075,s*(f?.172:.182)],f?[.038,.058,.018]:[.045,.07,.022],B,.02),sub(el([.005,3.075,s*(f?.19:.203)],f?[.018,.036,.012]:[.022,.045,.014],B),.02),sub(el([f?.222:.228,3.115,s*.072],[.045,f?.035:.032,f?.044:.047],B),.045)]),
rc([.19,3.14,0],[f?.219:.24,f?3.056:3.047,0],f?.011:.018,f?.0155:.028,B,.035),...mir(s=>[el([f?.2:.21,f?3.045:3.032,s*(f?.016:.024)],f?[.018,.013,.012]:[.026,.018,.018],B,.018)]),el([f?.178:.186,f?2.981:2.974,0],f?[.03,.0155,.036]:[.03,.014,.047],B,.02),el([f?.175:.182,f?2.955:2.948,0],f?[.031,.0185,.031]:[.031,.017,.04],B,.02),
rc([-.03,2.7,0],[.0,2.98,0],f?.09:.135+((b.w||1)-1)*.1,f?.082:.128,NCK,.07)]}
function head(b,o,c){const f=b.fem,B=HED,skin=c.skin,lip=c.lip||mixc(skin,'#8a2f2a',f?.6:.32),dk=mixc(skin,'#5a2413',.35),lash=f?'#160a07':mixc(skin,'#20100a',.8),face=yuz(b);
net({p:face,h:.0125,box:[[-1,2.6,-1],[1,9,1]],soft:30,pat:6,rough:.52,cut:(x,y)=>2.64-y,open:1,col:(x,y,z)=>{const u=abs(z)/(f?.041:.05),L=x>.14&&u<1&&abs(y-(f?2.968:2.963))<(f?.029:.024)*(1-u*u*.72),ln=x>.14&&u<1.05&&abs(y-(f?2.9675:2.9625)+u*u*(f?-.004:.004))<(f?.0032:.0045),ch=exp(-(((y-3.03)/.05)**2+((abs(z)-.1)/.045)**2))*(x>.08?1:0),so=c.stub&&y<3.0&&x>.02?.32*sm(3.0,2.94,y):0;
if(ln)return mixc(lip,'#1a0806',.75);if(L&&!f)return{col:lip,rough:.36};if(f&&x>.14){const e=(.03*(1-u*u*.8)-abs(y-2.968))/.012,k=sm(0,1,e)*sm(1.08,.86,u);if(k>.02)return{col:mixc(mixc(skin,dk,ch*.3),lip,k*.85),rough:.52-.14*k}}return mixc(mixc(skin,dk,ch*(f?.3:.3)+(x>.16&&abs(z)<.03&&y>3&&y<3.06?.2:0)),'#20130e',so)}},o);
mir(s=>{const e=[sirt(face,3.113,s*.071)-.0295,3.113,s*.071],R=f?.0415:.0385;net({p:[el(e,[R,R,R],B)],h:.009,bone:B,rough:.08,glow:c.eye?2.2:0,col:(x,y,z)=>{const q=hypot(y-e[1],z-e[2]+s*.003);return c.eye?c.eye:q<.0085?'#030303':q<.0195?mixc(c.iris||'#4a2611','#000000',sm(.013,.0195,q)*.7):y>e[1]+.007?'#a89a94':'#d9d0c8'}},o);
net({p:[el(e,[R+.0055,R+.006,R+.0075],B)],h:.0085,bone:B,pat:6,rough:.5,cut:(x,y,z)=>{const t=(z-e[2])*s;return x>e[0]?(f?.0225:.0155)-abs(y-e[1]+.0015-t*.16)*1.05-abs(t)*.3:1},col:(x,y,z)=>{const t=(z-e[2])*s,q=y-e[1]+.0015-t*.16;return q>(f?.0125:.008)&&q<(f?.036:.0235)?lash:mixc(skin,dk,.5)}},o);
const ar=f?.004:0,P=(y,z,k)=>[sirt(face,y,z,k),y,z],w=f?.0082:.0115;net({p:[rc(P(3.170,s*.03,.004),P(3.187+ar,s*.078,.004),w,w*.95,B,.01),rc(P(3.187+ar,s*.078,.004),P(3.168,s*.128,.002),w*.95,.004,B,.01)],h:f?.0062:.0085,bone:B,rough:.9,pat:9,col:c.brow||c.hair||'#160d09'},o);return[]})}
const cA=new THREE.Color(),cB=new THREE.Color(),mixc=(a,b,t)=>{const p=Array.isArray(a)?cA.setRGB(...a):cA.set(a),q=Array.isArray(b)?cB.setRGB(...b):cB.set(b);p.lerp(q,clamp(t));return[p.r,p.g,p.b]};
// ---- qo‘l panjasi: musht va ochiq kaft alohida suyakda, keraksizi yashiriladi ----
function hands(b,o,c){const m=b.fem?.88:1+((b.w||1)-1)*.3;mir((s,i)=>{const {W,D}=joints(b).arm(s),U=D,Fv=[1,0,0],Rr=[0,-D[2],D[1]].map(v=>v*1),P=(u,v,r)=>[W[0]+(U[0]*u+Fv[0]*v+Rr[0]*r)*m,W[1]+(U[1]*u+Fv[1]*v+Rr[1]*r)*m,W[2]+(U[2]*u+Fv[2]*v+Rr[2]*r)*m];
// v: panja kengligi (bosh barmoq tomoni +x), r: kaft qalinligi, manfiy tomoni kaft ichi
const q=-s,col=c.glove||c.skin,L={h:.0125,col:(x,y,z)=>col,rough:c.glove?.7:.55,pat:c.glove?4:6};
const palm=[rc(P(.01,0,0),P(.07,0,0),.05*m,.058*m,0,.04),rc(P(.08,-.045,0),P(.08,.05,0),.047*m,.05*m,0,.04)];
const F=[],O=[];for(let n=0;n<4;n++){const v=.062-n*.04,l=[.95,1.05,1,.82][n];
F.push(rc(P(.115,v,.012*q),P(.165,v,-.02*q),.026*m,.025*m,0,.012),rc(P(.165,v,-.02*q),P(.145,v,-.07*q),.025*m,.023*m,0,.012),rc(P(.145,v,-.07*q),P(.1,v,-.066*q),.022*m,.02*m,0,.012));
O.push(rc(P(.11,v,0),P(.11+.075*l,v*1.18,-.008*q),.023*m,.021*m,0,.014),rc(P(.11+.075*l,v*1.18,-.008*q),P(.11+.15*l,v*1.25,-.028*q),.02*m,.015*m,0,.01))}
F.push(rc(P(.05,.06,-.03*q),P(.11,.085,-.062*q),.027*m,.024*m,0,.015),rc(P(.11,.085,-.062*q),P(.15,.035,-.088*q),.024*m,.02*m,0,.012));
O.push(rc(P(.04,.055,-.02*q),P(.09,.115,-.03*q),.027*m,.022*m,0,.02),rc(P(.09,.115,-.03*q),P(.14,.14,-.035*q),.021*m,.016*m,0,.01));
net({...L,p:[...palm,...F],bone:i+HF},o);net({...L,p:[...palm,...O],bone:i+HO},o);return[]})}

// ---- kiyim ----
const wrinkle=(a,f=7)=>(x,y,z,d)=>d+a*noise(x*f*.8,y*f*1.6+x*3,z*f*.8)+a*.6*noise(x*f*2+9,y*f*3.1,z*f*2);
// Keng shim: etik og‘zida yig‘iladi
function shalvar(o,b,c,k=1){const w=(b.w||1)*.35+.65;net({h:.027,rough:.92,pat:1,p:[el([-.02,1.76,0],[.27*w,.25,.35*w],PEL,.1),...mir((s,i)=>[rc([0,1.68,s*.195],[.03,1.0,s*.235],.2*w,.165*k,i+TH,.07),el([.04,.95,s*.22],[.165*k,.17,.155*k],i+SH,.08),rc([.0,.9,s*.222],[-.03,.52,s*.23],.165*k,.135*k,i+SH,.08)])],
mod:(x,y,z,d)=>d+.012*noise(x*7,y*13,z*7)+.012*sin(y*46+noise(x*5,y*4,z*5)*4)*sm(1.12,.55,y),cut:(x,y,z)=>max(.46-y,y-1.98,y<1.56?min(.022+(1.56-y)*.03-abs(z),1.56-y):-1),col:c.leg},o)}
function etik(o,b,c,top=.62){net({h:.024,rough:.5,pat:4,p:mir((s,i)=>{const z=s*.225;return[rc([-.03,top,z],[-.03,.2,z],.135,.1,i+SH,.05),el([-.06,.11,z],[.115,.12,.095],i+FT,.06),rc([-.02,.12,z],[.17,.075,z+s*.012],.1,.078,i+FT,.06),rc([.17,.07,z+s*.012],[.29,.095,z+s*.012],.07,.032,i+FT,.05)]}),
cut:(x,y)=>max(.004-y,y-top-.03),tr:(x,y)=>y-top-.012,col:(x,y)=>y<.035?mixc(c.boot,'#000000',.55):c.boot},o)}
// Kamzul: gavda atrofida qalin qobiq. o‘yiq: yoqa, hem: etak, eng: yeng uzunligi (0 yo‘q, 1 tirsak, 2 bilak)
function kamzul(o,b,c,{hem=1.46,v=2.2,vw=.42,yeng=0,qalin=.05,slit=0,pat=1,flare=.1,yoqa=2.78,rough=.85,metal=0}={}){
const w=(b.w||1),J=joints(b),n=w-1,p=[...torso(b,qalin),el([-.01,1.66,0],[.335+flare*.5+n*.2,.4,.43+flare*.8+n*.2],PEL,.12),...mir((s,i)=>[rc([.0,1.66,s*.2],[.035,1.12,s*.25],.265+n*.08,.25+flare*.35+n*.06,i+TH,.1),fat(arm(b,s,i).del,yeng?qalin-.004:.05)])];
const cut=(x,y,z)=>{let g=max(hem-y,y-yoqa-sm(.2,.32,abs(z))*.5);if(x>-.05&&v)g=max(g,min((y-v)*vw-abs(z),x+.05)*.9);if(slit&&y<slit)g=max(g,min((slit-y)*.4,.035+(slit-y)*.12-abs(z)));return g};
const elka=(x,y,z)=>{const A=J.arm(z<0?-1:1),a=x-A.S[0],b=y-A.S[1],c=z-A.S[2];return .026*sm(.075,.012,a*a+b*b+c*c)};
const arm0=(x,y,z)=>{const s=z<0?-1:1,A=J.arm(s);if(yeng||y<2.25||s*z<A.S[2]*s-.05)return -1;const u=(y-A.S[1])*A.D[1]+(z-A.S[2])*A.D[2],a=y-A.S[1]-A.D[1]*u,b=z-A.S[2]-A.D[2]*u,c=x-A.S[0];return a*a+b*b+c*c<.05?u-.125:-1};
net({h:.025,soft:15,rough,metal,pat,p,mod:(x,y,z,d)=>d-(yeng?0:elka(x,y,z))+.010*noise(x*6,y*9+x*4,z*6)+.007*noise(x*14,y*19,z*14)+(y<1.85?.02*sin(Math.atan2(z,x+.02)*9)*sm(1.85,hem,y):0),cut,tr:(x,y,z)=>max(cut(x,y,z),arm0(x,y,z)),col:c.top},o);
if(yeng){const lim=yeng>1?1.05:.54,U=(x,y,z)=>{const s=z<0?-1:1,A=J.arm(s);return(y-A.S[1])*A.D[1]+(z-A.S[2])*A.D[2]};net({h:.024,soft:18,rough,metal,pat,p:mir((s,i)=>{const a=arm(b,s,i),q=[fat(a.del,qalin-.012),fat(a.up,qalin+.018),fat(a.bi,qalin+.012),fat(a.tri,qalin+.012)];if(yeng>1)q.push(fat(a.elb,qalin+.03),fat(a.fo,qalin+.02),fat(a.wr,qalin+.045));else q.push(fat(a.elb,qalin+.025));return q}),
mod:(x,y,z,d)=>{const u=U(x,y,z);return d+.011*sin(u*44+noise(x*5,y*5,z*5)*3)*sm(.2,.5,u)+.008*noise(x*12,y*14,z*12)},cut:(x,y,z)=>U(x,y,z)-lim,tr:(x,y,z)=>U(x,y,z)-lim,col:c.top},o)}}
function belbog(o,b,c,y=1.95,h=.085,r=.075){const w=b.w||1;net({h:.022,rough:.75,pat:1,p:torso(b,r).slice(0,4).concat(el([.02+(w-1)*.12,2.0,0],[.255+(w-1)*.32,.3,.32+(w-1)*.22],SPN,.1)),mod:(x,Y,z,d)=>d+.008*sin(Y*85+x*9+noise(x*4,Y*4,z*4)*3),cut:(x,Y)=>abs(Y-y+x*.05)-h,col:c.sash},o)}
function bogich(o,b,c,from=.35,to=.98,g=.016){net({h:.019,rough:.9,pat:1,p:arms(b,['fo','wr'],g),mod:(x,y,z,d)=>d+.007*sin((y*.72-abs(z)*.7)*95+x*20),cut:(x,y,z)=>{const s=z<0?-1:1,A=joints(b).arm(s),u=((y-A.E[1])*A.D[1]+(z-A.E[2])*A.D[2])/.54;return max(from-u,u-to)*.54},col:c.wrap||c.sash},o)}
function yelka(o,b,c,which=[-1,1],n=3){for(const s of which){const A=joints(b).arm(s),i=side(s)+UA;for(let k=0;k<n;k++){const u=.02+k*.115,r=.235-k*.022;net({h:.021,bone:i,rough:.32,metal:.95,pat:7,p:[el([A.S[0],A.S[1]+A.D[1]*u+.035,A.S[2]+A.D[2]*u+s*.03],[r,r*.92,r],i)],cut:(x,y,z)=>{const q=(y-A.S[1])*A.D[1]+(z-A.S[2])*A.D[2]-u,up=(y-A.S[1]-A.D[1]*u)*.7+(z*s-A.S[2]*s-A.D[2]*s*u)*.7;return max(q-.085,k?-.1-q:-.34-q,k?-.05-up:-.12-up)},col:(x,y,z)=>{const q=(y-A.S[1])*A.D[1]+(z-A.S[2])*A.D[2]-u;return c.metal||'#8f98a8'},tr:(x,y,z)=>(y-A.S[1])*A.D[1]+(z-A.S[2])*A.D[2]-u-.095},o)}}}
// Zirh ko‘krak
function sovut(o,b,c,{hem=1.62,pat=5}={}){const w=b.w||1;net({h:.024,soft:17,rough:.36,metal:.9,pat:7,p:[...torso(b,.075),el([-.01,1.66,0],[.33,.36,.42],PEL,.1)],mod:(x,y,z,d)=>y<2.1?d-.012*(((y*9)%1+1)%1):d+(x>0?.012*sm(.03,0,abs(z)):0),cut:(x,y,z)=>{const s=z<0?-1:1,A=joints(b).arm(s),u=(y-A.S[1])*A.D[1]+(z-A.S[2])*A.D[2];return max(hem-y,y-2.74,s*z>A.S[2]*s-.14?u-.02:-9)},col:(x,y,z)=>y<2.1?{col:c.plate2||c.metal,pat:5}:c.plate||c.metal,tr:(x,y,z)=>max(.03-abs(y-2.12)-.05,y-2.75,hem-y)},o)}
return{BONES,PEL,SPN,CHS,NCK,HED,UA,FA,HF,HO,TH,SH,FT,side,rc,el,sub,fat,mir,noise,sm,clamp,mixc,net,add,M4,spike,gem,joints,torso,arm,arms,leg,legs,head,hands,shalvar,etik,kamzul,belbog,bogich,yelka,sovut,yuz,sirt,wrinkle,blank:()=>({pos:[],nor:[],col:[],mat:[],glow:[],si:[],sw:[],idx:[]})};
})();

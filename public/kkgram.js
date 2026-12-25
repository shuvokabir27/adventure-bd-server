/* The way north: from Mohipur past Nizampur and Hajipur, over the Sonatala to Pakhimara and the gardens of Kumirmara, over the Andharmanik to Kalapara and its river port.
   Low fields in plots, homesteads on raised ground, ponds, brick lanes; everything is worked out from the lines and lists below. */
const KKGRAM=(()=>{
const {sin,cos,abs,min,max,hypot,floor,sqrt,PI,atan2,round,imul}=Math,cl=(v,a,b)=>v<a?a:v>b?b:v,sst=t=>{t=cl(t,0,1);return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
const X1=4170,Z0=-2816,SP=4,FY=3.34;
const RV=[{z:-3420,w:55,a:26,n:'সোনাতলা নদী'},{z:-4640,w:88,a:34,n:'আন্ধারমানিক নদী'}],rivZ=(r,x)=>r.z+r.a*sin(x/310)*sst((abs(x-60)-200)/300);
const CP=[[0,-2800,4],[0,-2900,4],[0,-2980,4],[26,-3070,4],[56,-3160,4],[60,-3240,4],[60,-3318,4.1],[60,-3370,7],[60,-3420,9.2],[60,-3470,7],[60,-3522,4.1],[60,-3600,4],[30,-3710,4],[-40,-3820,4],[-84,-3920,4],[-90,-4010,4],[-70,-4110,4],[0,-4230,4],[52,-4340,4],[60,-4430,4],[60,-4500,4.2],[60,-4570,8],[60,-4640,11],[60,-4710,8],[60,-4780,4.2],[60,-4860,4],[60,-4960,4],[60,-5060,4],[60,-5180,4],[60,-5330,4]];
const BRS=[[-3318,-3522],[-4500,-4780]];
/* side ways: kind 0 tar, 1 brick, 2 trodden earth; half width */
const SW=[{k:1,w:2.9,p:[[0,-2900],[-60,-2906],[-130,-2930],[-200,-2935],[-270,-2950],[-340,-2985],[-420,-2990]]},{k:2,w:1.5,p:[[-340,-2985],[-352,-3050],[-346,-3130],[-300,-3190],[-216,-3200]]},{k:1,w:2.9,p:[[56,-3160],[130,-3168],[200,-3186],[262,-3226],[300,-3290]]},
 {k:1,w:2.9,p:[[-90,-4010],[-20,-4030],[60,-4026],[150,-4050],[240,-4070],[340,-4060]]},{k:2,w:1.5,p:[[240,-4070],[250,-4150],[232,-4240],[180,-4290]]},{k:2,w:1.5,p:[[-90,-4010],[-170,-4004],[-250,-4030],[-300,-4090]]},
 {k:0,w:3.7,p:[[60,-5060],[-40,-5060],[-130,-5060],[-178,-5044],[-196,-4990],[-196,-4860],[-196,-4790]]},{k:0,w:3.7,p:[[60,-5060],[170,-5060],[270,-5062]]},{k:1,w:2.9,p:[[-120,-5060],[-122,-5150],[-110,-5230],[60,-5240]]}];
const sm=(C,y)=>{const D=[],f=(p0,p1,p2,p3,t,k)=>.5*(2*p1[k]+(p2[k]-p0[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t*t+(3*p1[k]-p0[k]-3*p2[k]+p3[k])*t*t*t);for(let i=0;i<C.length-1;i++){const a=C[max(0,i-1)],b=C[i],c=C[i+1],d=C[min(C.length-1,i+2)];for(let k=0;k<40;k++)D.push([f(a,b,c,d,k/40,0),f(a,b,c,d,k/40,1),y?mix(b[2],c[2],k/40):4])}const e=C[C.length-1];D.push([e[0],e[1],y?e[2]:4]);
 const R=[];let s=0,nx=0;for(let i=1;i<D.length;i++){const a=D[i-1],b=D[i],l=hypot(b[0]-a[0],b[1]-a[1]);if(l<1e-6)continue;while(nx<=s+l){const t=(nx-s)/l;R.push([mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]);nx+=SP}s+=l}if(hypot(R[R.length-1][0]-e[0],R[R.length-1][1]-e[1])>1)R.push([e[0],e[1],y?e[2]:4]);
 if(y)for(let it=0;it<2;it++){const q=R.map(p=>p[2]);for(let i=0;i<R.length;i++){let v=0,w=0;for(let k=-7;k<=7;k++){const j=cl(i+k,0,R.length-1),g=8-abs(k);v+=q[j]*g;w+=g}R[i][2]=v/w}}
 for(let i=0;i<R.length;i++){const a=R[max(0,i-1)],b=R[min(R.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1;R[i][3]=(b[0]-a[0])/l;R[i][4]=(b[1]-a[1])/l}return R};
const R=sm(CP,1),LEN=(R.length-1)*SP,isB=z=>BRS.some(b=>z<b[0]&&z>b[1]);
const WAYS=[{k:0,w:5.2,R,main:1}].concat(SW.map(s=>({k:s.k,w:s.w,R:sm(s.p)})));
const CS=32,near=new Map(),key=(x,z)=>(floor(x/CS)+4096)*8192+floor(z/CS)+4096;
WAYS.forEach((W,w)=>W.R.forEach((p,i)=>{const a=floor(p[0]/CS),b=floor(p[1]/CS);for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){const k=(a+u+4096)*8192+b+v+4096;let c=near.get(k);if(!c)near.set(k,c=[]);c.push(w,i)}}));
const o_={d:1e3,e:1e3,y:4,u:0,w:0,i:0,k:0};
/* the nearest way: d from its middle, e from its edge */
function road(x,z){const c=near.get(key(x,z));o_.d=o_.e=1e3;o_.w=-1;if(!c)return o_;let be=1e9,pw=-1,pd=1e9,pi_=0;const fin=()=>{if(pw<0)return;const W=WAYS[pw],R=W.R;for(const j of[pi_-1,pi_]){if(j<0||j>=R.length-1)continue;const p=R[j],q=R[j+1],ux=q[0]-p[0],uz=q[1]-p[1],l2=ux*ux+uz*uz||1,t=cl(((x-p[0])*ux+(z-p[1])*uz)/l2,0,1),X=p[0]+ux*t,Z=p[1]+uz*t,d=hypot(x-X,z-Z),e=d-W.w;if(e<be){be=e;o_.d=d;o_.e=e;o_.y=mix(p[2],q[2],t);o_.u=(ux*(z-Z)-uz*(x-X))/sqrt(l2);o_.w=pw;o_.i=j;o_.k=W.k}}};
 for(let n=0;n<c.length;n+=2){const w=c[n],i=c[n+1],p=WAYS[w].R[i],d=(x-p[0])**2+(z-p[1])**2;if(w!==pw){fin();pw=w;pd=1e18}if(d<pd){pd=d;pi_=i}}fin();return o_}
/* raised ground: middle, half sizes, how bare; the last number makes a square town of it */
const PAD=[[-352,-2996,96,62,.55],[52,-3170,62,104,.8],[276,-3262,62,52,.8],[-90,-4012,62,96,.8],[262,-4076,128,62,.5],[-286,-4076,58,50,.5],[30,-5084,344,268,.60,1],[-196,-4796,96,48,.95,1]];
const VILL={kumir:[262,-4120,230]};
/* homesteads scattered over the fields, each with its own pond */
let q_=90210;const r=()=>(q_=(q_*16807)%2147483647)/2147483647;const HM=[],PO=[[-404,-3040,17,12],[-300,-3036,14,10],[-20,-3130,15,11],[-150,-4066,16,12],[330,-4116,18,12],[206,-4022,13,9],[-250,-5150,26,18],[250,-5170,30,20],[-60,-5160,18,13]];
{const free=(x,z,m)=>road(x,z).e>m&&!RV.some(v=>abs(z-rivZ(v,x))<v.w+34)&&!PAD.some(p=>abs(x-p[0])<p[2]+m+6&&abs(z-p[1])<p[3]+m+6)&&abs(x-kx(z))>34&&HM.every(h=>hypot(h[0]-x,h[1]-z)>58);
 const try_=(x,z)=>{if(z<-5380||z>-2850||!free(x,z,17))return;HM.push([x,z,17+r()*4,r()*6.283]);const a=r()*6.283,px=x+cos(a)*27,pz=z+sin(a)*27;if(road(px,pz).e>15&&!RV.some(v=>abs(pz-rivZ(v,px))<v.w+22)&&abs(px-kx(pz))>26)PO.push([px,pz,10+r()*4,7.500+r()*3])};
 for(let i=4;i<R.length-60;i+=11)for(const s of[-1,1]){const p=R[i],u=s*(30+r()*18);if(r()<.55)try_(p[0]-p[4]*u,p[1]+p[3]*u);const w=s*(92+r()*80);if(r()<.7)try_(p[0]-p[4]*w,p[1]+p[3]*w)}
 for(let i=0;i<150;i++)try_((r()-.5)*1500,-2860-r()*2350)}
function kx(z){return z>-3372&&z<-2826?-214+13*sin(z/58):1e5}
/* plots: which one a point lies in and what grows there (the same sums as in the picture's own code) */
const pl_={i:0,j:0,t:0,e:0};
function plot(x,z){const u=x+6*sin(z/70)+.22*z,v=z+5*sin(x/85)-.22*x,j=floor(v/23),a=u/36+(j&1?.5:0),i=floor(a),fu=(a-i)*36,fv=(v/23-j)*23;let h=(imul(i+512,374761393)+imul(j+512,668265263))|0;h=imul(h^(h>>>13),1274126177);h=(h>>>16)&255;const k=hypot(x-VILL.kumir[0],z-VILL.kumir[1])<VILL.kumir[2];pl_.i=i;pl_.j=j;pl_.e=min(fu,36-fu,fv,23-fv);pl_.t=k?(h<96?4:h<156?6:h<206?2:1):h<92?0:h<136?1:h<176?2:h<200?3:h<222?4:5;return pl_}
const BK=new Map(),bk=(x,z)=>(floor(x/48)+4096)*8192+floor(z/48)+4096,NO=[[],[]];const into=(t,x,z,rx,rz)=>{for(let i=floor((x-rx)/48);i<=floor((x+rx)/48);i++)for(let j=floor((z-rz)/48);j<=floor((z+rz)/48);j++){const k=bk(i*48+1,j*48+1);let c=BK.get(k);if(!c)BK.set(k,c=[[],[]]);c[t].push(t?PO.find(p=>p[0]===x&&p[1]===z):HM.find(p=>p[0]===x&&p[1]===z))}};for(const p of HM)into(0,p[0],p[1],p[2]+7,p[2]+7);for(const p of PO)into(1,p[0],p[1],p[2]*1.55,p[3]*1.55);
let bare=0;
function H(x,z){let h=FY+.05*sin(x*.05)*sin(z*.043);bare=0;
 for(const p of PAD){const ax=abs(x-p[0]),az=abs(z-p[1]);if(ax>p[2]+14||az>p[3]+14)continue;let k;if(p[5])k=1-sst(max(ax-p[2],az-p[3])/7);else{const d=hypot(ax/p[2],az/p[3]);k=1-sst((d-.86)/.16)}if(k>0){h=max(h,mix(FY,4,k));bare=max(bare,k*p[4])}}
 const B_=BK.get(bk(x,z))||NO;for(const p of B_[0]){const d=(x-p[0])**2+(z-p[1])**2;if(d<(p[2]+6)**2){const k=1-sst((sqrt(d)-p[2])/5);h=max(h,mix(FY,4,k));bare=max(bare,k*.62)}}
 for(const p of B_[1]){const d=hypot((x-p[0])/p[2],(z-p[1])/p[3]);if(d<1.5){if(d>.98)h=max(h,mix(FY,3.72,1-sst((abs(d-1.12)-.08)/.28)));h=mix(1.5,h,sst((d-.62)/.42));if(d<1.2)bare=max(bare,.5)}}
 const kq=abs(x-kx(z))-4;if(kq<8){const b=min(h,-.7);h=b+(h-b)*sst(kq/8)}
 const w=road(x,z);if(w.e<9&&!(w.w===0&&isB(z))){h=mix(w.y,h,sst((w.e-1.3)/(w.k===2?3.2:5.2)));bare=max(bare,1-sst((w.e-.6)/3.4))}
 for(const v of RV){const d=abs(z-rivZ(v,x))-v.w;if(d<14){const b=min(h,-1.5);h=b+(h-b)*sst(d/12)}}
 {const d=abs(x+2850)-105;if(d<9){const b=min(h,-1.3);h=b+(h-b)*sst(d/9)}}
 if(z>Z0-26)h=mix(4,h,sst((Z0-z-4)/22));if(x>X1-60)h=mix(4,h,sst((X1-x)/60));return h}
const deck=(x,z)=>abs(x-60)<=5.5&&isB(z)?road(x,z).w===0?o_.y:mix(R[0][2],R[0][2],0):-99;
/* one-pole bridge over the little canal */const SHK=[-216,-3200];
const rail=(x,z)=>isB(z)&&abs(x-60)>4.95&&abs(x-60)<5.95;
/* ---- the skin of the land, made in squares ---- */
const CH=256,LV=[60,16,6],chunks=new Map();
function make(gl,i,j,l){const n=LV[l],s=CH/n,m=n+3,x0=i*CH,z0=j*CH,h=new Float32Array(m*m),e=new Uint8Array(m*m);
 for(let b=0;b<m;b++)for(let a=0;a<m;a++){const x=x0+(a-1)*s,z=z0+(b-1)*s;let y=H(x,z),k=bare;const w=road(x,z);/* the strip lies on top: the land dips a little beneath it */if(w.e<.6&&!(w.w===0&&isB(z)))y-=[.10,.5,1.6][l]*sst((.6-w.e)/1.4);h[b*m+a]=y;e[b*m+a]=255*(1-k)}
 const N=n+1,sk=[];for(let a=0;a<N;a++)sk.push([a,0],[a,n],[0,a],[n,a]);const V=N*N+sk.length,buf=new ArrayBuffer(V*28),f=new Float32Array(buf),u=new Uint8Array(buf);
 const put=(k,a,b,dy)=>{const q=(b+1)*m+a+1,nx=h[q-1]-h[q+1],nz=h[q-m]-h[q+m],L=hypot(nx,2*s,nz);f.set([x0+a*s,h[q]-dy,z0+b*s,nx/L,2*s/L,nz/L],k*7);u[k*28+24]=0;u[k*28+25]=e[q]};
 for(let b=0;b<N;b++)for(let a=0;a<N;a++)put(b*N+a,a,b,0);sk.forEach(([a,b],k)=>put(N*N+k,a,b,[.8,2.2,3][l]));
 const I=[];for(let b=0;b<n;b++)for(let a=0;a<n;a++){const q=b*N+a;if((a+b)&1)I.push(q,q+N,q+1,q+1,q+N,q+N+1);else I.push(q,q+N,q+N+1,q,q+N+1,q+1)}
 for(let a=0;a<n;a++)for(let k=0;k<4;k++){const p=N*N+a*4+k,r=p+4,[a0,b0]=sk[a*4+k],[a1,b1]=sk[a*4+4+k],A=b0*N+a0,B=b1*N+a1;I.push(A,p,B,B,p,r)}
 const v=gl.createVertexArray();gl.bindVertexArray(v);const vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,buf,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,3,gl.FLOAT,false,28,12);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.UNSIGNED_BYTE,false,28,24);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);gl.bindVertexArray(null);return{v,vb,ib,n:I.length,t:0}}
let tick=0;
function land(gl,eye,see,far,budget){tick++;const ci=floor(eye[0]/CH),cj=floor(eye[2]/CH),n=Math.ceil(far/CH),L=[];
 for(let i=ci-n;i<=ci+n;i++)for(let j=cj-n;j<=cj+n;j++){if(j>=-11||i*CH>=X1)continue;const u=max(i*CH-eye[0],0,eye[0]-i*CH-CH),v=max(j*CH-eye[2],0,eye[2]-j*CH-CH),d=hypot(u,v);if(d>far)continue;if(d>10&&!see(i*CH+CH/2,3,j*CH+CH/2,CH*.71+8))continue;L.push([d,i,j,d<110?0:d<520?1:2])}
 L.sort((a,b)=>a[0]-b[0]);const o=[];for(const[d,i,j,l]of L){const g=k=>chunks.get((i+100)*4000+(j+400)*4+k);let c=g(l);if(!c&&budget>0){budget-=[1,.2,.07][l];c=make(gl,i,j,l);chunks.set((i+100)*4000+(j+400)*4+l,c)}if(!c)c=g(l+1)||g(l+2)||g(l-1)||g(l-2);if(!c)continue;c.t=tick;o.push(c)}
 if(chunks.size>420)for(const[k,c]of chunks)if(tick-c.t>900){gl.deleteVertexArray(c.v);gl.deleteBuffer(c.vb);gl.deleteBuffer(c.ib);chunks.delete(k)}return o}
/* the ways as strips; u across with 40 added for brick and 80 for earth, v along */
let strip=null;const CU=[[-1.09,-.75],[-.95,-.02],[-.65,.03],[-.33,.06],[0,.075],[.33,.06],[.65,.03],[.95,-.02],[1.09,-.75]];
function ribbon(gl){if(strip)return strip;const K=CU.length,F=[],I=[];strip=[];const o=WAYS.map((W,w)=>[W,w]).reverse();/* the high road last, over the ends of the lanes */
 for(const[W,w]of o){const R=W.R,b0=F.length/8,i0=I.length,hw=W.main?5.6:W.w+.5,lift=W.main?.014:.004;R.forEach((p,i)=>{const a=R[max(0,i-1)],b=R[min(R.length-1,i+1)],g=(b[2]-a[2])/(hypot(b[0]-a[0],b[1]-a[1])||1),L=hypot(1,g);const cv_=w&&WAYS.slice(0,w).some(V=>V.R.some(q=>hypot(q[0]-p[0],q[1]-p[1])<V.w+1.4))?.10:0;CU.forEach(([c,y],k)=>{const u=c*hw;F.push(p[0]-p[4]*u,p[2]+y*(W.k===2?.5:1)+lift-cv_,p[1]+p[3]*u,-g*p[3]/L,1/L,-g*p[4]/L,u*(W.main?1:W.k===0?1.12:1)+40*W.k,i*SP)});if(i<R.length-1)for(let k=0;k<K-1;k++){const q=b0+i*K+k;I.push(q,q+K,q+1,q+1,q+K,q+K+1)}});strip.push({R,a:i0,k:(K-1)*6,w})}
 const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(F),gl.STATIC_DRAW);for(const[l,n,o]of[[0,3,0],[2,3,12],[4,2,24]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,32,o)}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);gl.bindVertexArray(null);strip.v=v;return strip}
function pieces(x,z,far){const o=[];for(const S of strip){const R=S.R,st=16;let a=-1;for(let i=0;i<R.length-1;i+=st){const p=R[min(i+8,R.length-1)],n=hypot(p[0]-x,p[1]-z)<far;if(n&&a<0)a=i;if(!n&&a>=0){o.push([S.a+a*S.k,(i-a)*S.k]);a=-1}}if(a>=0)o.push([S.a+a*S.k,(R.length-1-a)*S.k])}return o}
const PLACES=[
 {k:'nijam',n:'নিজামপুর গ্রাম',x:-338,z:-2978,s:'মাটির ঘর, পুকুর আর ধানখেত',i:'ইটের রাস্তা ধরে গ্রাম। পাশে খাল, তার ওপর বাঁশের সাঁকো।',c:'#4c8c1e',b:[-11,-2914,-PI/2]},
 {k:'hajip',n:'হাজীপুর বাজার',x:52,z:-3166,s:'সোনাতলা নদীর আগে শেষ বাজার',i:'দুই পাশে টিনের দোকান, পুবের গলি ধরে নামলে জেলেদের ঘাট।',c:'#b4501e',b:[30,-3052,PI-.3]},
 {k:'sonat',n:'সোনাতলা নদী',x:55,z:-3300,s:'হাজীপুরের সেতু',i:'সেতুর ওপর থেকে নদী, কাশবন আর পালতোলা নৌকা দেখা যায়।',c:'#0a6e8c',b:[69,-3296,PI]},
 {k:'pakhi',n:'পাখিমারা বাজার',x:-86,z:-4006,s:'নীলগঞ্জের হাট',i:'সবজি আর ধানের হাট। এখান থেকে দুই দিকে গ্রামের রাস্তা গেছে।',c:'#8c3c6e',b:[-72.5,-3916,PI-.25]},
 {k:'kumir',n:'কুমিরমারা গ্রাম',x:240,z:-4066,s:'সবজি আর ফুলের খেত',i:'মাচায় লাউ ঝোলে, খেতে গাঁদা আর সরিষা ফুল।',c:'#c88c0a',b:[14,-4038,-PI/2]},
 {k:'andha',n:'আন্ধারমানিক নদী',x:55,z:-4470,s:'কলাপাড়ার সেতু',i:'এই নদী পার হলেই কলাপাড়া। নিচে লঞ্চ আর ট্রলার চলে।',c:'#0a5a96',b:[69,-4462,PI]},
 {k:'nbond',n:'কলাপাড়া নদীবন্দর',x:-190,z:-4796,s:'লঞ্চঘাট, গুদাম আর নৌকা',i:'পন্টুনে লঞ্চ ভেড়ে, ঘাটে সবজি আর মাছ নামে।',c:'#1e468c',b:[-187,-4846,0]},
 {k:'kalap',n:'কলাপাড়া',x:55,z:-5046,s:'উপজেলা শহর',i:'কুয়াকাটার উত্তরের বড় শহর। পশ্চিমের রাস্তা গেছে নদীবন্দরে।',c:'#96281e',b:[69,-4852,PI]}];
/* ---- what stands there ---- */
let FOLK=null,WALK=null;
function plant(HAVE){q_=5501;const O={},CO=[[206,196,170],[190,176,142],[176,186,186],[216,182,144],[196,200,170],[222,212,190],[160,186,196],[216,160,134]],TI=[[160,180,190],[144,154,160],[78,118,164],[154,108,82],[186,190,186],[94,140,128]],RF=[[180,196,206],[154,170,186],[150,88,64],[118,78,64],[206,210,210],[108,140,180]];
 const pick=L=>L[floor(r()*L.length)],tone=()=>{const a=.84+r()*.30,b=r();return[170*a*(1+.08*b),170*a,170*a*(.88+.12*r())].map(v=>min(255,v|0))};
 const add=(n,x,y,z,h=0,s=1,a=[170,170,170],b=[170,170,170],p=0)=>{if(HAVE(n))(O[n]=O[n]||[]).push([x,y,z,h,s,a,b,p])},on=(n,x,z,h=0,s=1,a,b,dy=0)=>add(n,x,H(x,z)+dy,z,h,s,a||[170,170,170],b||[170,170,170]);
 const OC=[],hit=(x,z,a)=>OC.some(o=>abs(o[0]-x)<o[2]+a&&abs(o[1]-z)<o[3]+a),wet=(x,z)=>PO.some(p=>hypot((x-p[0])/p[2],(z-p[1])/p[3])<1.22)||RV.some(v=>abs(z-rivZ(v,x))<v.w+8)||abs(x-kx(z))<9;
 const bld=(n,x,z,h,w,d,a,b,s=1)=>{const k=abs(cos(h))>.7,hx=(k?w:d)/2,hz=(k?d:w)/2;for(const[u,v]of[[0,0],[-1,-1],[1,-1],[-1,1],[1,1],[0,1],[0,-1],[1,0],[-1,0]])if(road(x+u*hx,z+v*hz).e<.9||wet(x+u*hx,z+v*hz))return false;if(OC.some(o=>abs(o[0]-x)<o[2]+hx-.2&&abs(o[1]-z)<o[3]+hz-.2))return false;OC.push([x,z,hx,hz]);on(n,x,z,h,s,a,b);return true};
 const TS=['rain0','rain1','rain2','mango0','mango1','mango2','jack0','lalp0','lalp1','badam0','badam1'],FL=['krish0','krish1','sona0','sona1','jaru0','jaru1','shim0'],PM=['palm0','palm1','palm2','tal0','tal1','supa0','supa1'],
  tree=(n,x,z,s)=>{if(road(x,z).e<1.7||hit(x,z,1.3)||wet(x,z))return false;on(n,x,z,r()*6.283,s??.8+r()*.4,tone(),undefined,-.05);return true};
 /* the places' boards first, so that nothing stands before them */
 for(const p of PLACES){const[x,z,h]=p.b;OC.push([x,z,3,3]);on('zh_'+p.k,x,z,h)}
 /* bridges */for(const[a,b]of BRS)for(let z=a-10;z>b;z-=20){const y0=yAt(z+10),y1=yAt(z-10);add('cbr',60,(y0+y1)/2-.09,z,0,1,undefined,undefined,-Math.asin((y0-y1)/20))}
 add('wat',600,.10,-4560,0,1,undefined,undefined,['w',7200,3800]);for(const p of PO)add('wat',p[0],2.62,p[1],0,1,undefined,undefined,['w',p[2]*2.3,p[3]*2.3]);
 /* shops and houses in rows along a way; near: from its middle to the fronts */
 const row_=(W,s0,s1,sd,mix_,near,gap,skip=0)=>{const Q=WAYS[W].R;let s=s0;while(s<s1){const n=pick(mix_),k=n.replace(/\d+$/,''),w={nh:13,tshop:6.9,thome:9.4,rest:11.2,hs:13.4,old:13.4,khut:9,hot:32}[k]||9,d={nh:14.6,tshop:7.8,thome:9.2,rest:11,hs:13,old:13,khut:8.4,hot:25}[k]||9;if(r()<skip){s+=5+r()*9;continue}const p=Q[min(Q.length-1,round((s+w/2)/SP))],u=sd*(near+d/2+r()*.8),t=['tshop','thome','rest','khut'].includes(k),x=p[0]-p[4]*u,z=p[1]+p[3]*u,h=atan2(p[4]*sd,-p[3]*sd),hq=round(h/(PI/2))*(PI/2);bld(n,x,z,abs(h-hq)<.5?h:hq,w,d,pick(t?TI:CO),pick(t?RF:CO))?s+=w+gap*(.4+r()):s+=2}};
 const SH=['tshop0','tshop1','tshop2','tshop3','tshop4','tshop5','tshop6','tshop7','tshop8','tshop9','tshop10','tshop11'],NH=['nh0','nh1','nh2','nh3','nh4','nh5'],VH=['khut0','khut1','khut0','thome0','thome1','thome2','thome3'];
 const sAt=z=>{let b=0,d=1e9;R.forEach((p,i)=>{const e=abs(p[1]-z);if(e<d){d=e;b=i}});return b*SP};
 for(const sd of[-1,1]){row_(0,sAt(-3084),sAt(-3262),sd,[...SH,'rest0','thome3','nh3'],7.6,1.4,.06);row_(0,sAt(-3930),sAt(-4092),sd,[...SH,...SH,'rest1','thome1','nh3'],7.6,1.4,.06)}
 /* Kalapara */
 {const c=(n,x,z,h,w,d)=>bld(n,x,z,h,w,d,pick(CO),pick(CO));c('hot1',92,-5140,-PI/2,24.5,27);c('hot3',28,-4950,PI/2,28,26);c('mosq',-60,-5096,0,17,15);c('schl',-236,-5110,0,29,21);c('bterm',106,-4890,-PI/2,50,15);c('mosq',-122,-4006,PI/2,17,15);c('schl',300,-4030,PI,29,21)}
 for(const sd of[-1,1]){row_(0,sAt(-4822),sAt(-5320),sd,[...NH,...NH,'tshop1','tshop4','hs0','old2','rest2'],8.2,1.2,.03);row_(7,14,300,sd,[...NH,...NH,'tshop0','tshop8','old0','hs1'],7.6,1.2,.03);row_(8,14,205,sd,[...NH,'tshop3','tshop9','hs2'],7.6,1.4,.05);row_(9,10,300,sd,['nh2','nh3','hs0','thome3','thome1','khut1','hs3'],6.4,3.5,.2)}
 for(let i=0;i<900;i++){const x=-300+r()*660,z=-4832-r()*500,n=pick(['nh3','nh2','thome0','thome1','thome2','thome3','khut1','hs0','hs3']),w=n[0]==='n'||n[0]==='h'?13.5:9.4;if(road(x,z).e>9)bld(n,x,z,floor(r()*4)*PI/2,w,w,pick(n[0]==='t'||n[0]==='k'?TI:CO),pick(RF))}
 for(let i=sAt(-4850);i<sAt(-5320);i+=34){const p=R[round(i/SP)];for(const s of[-1,1])if((i/34|0)%2===(s>0?1:0)&&!hit(p[0]+s*6.700,p[1],.3))on('lamp1',p[0]+s*6.700,p[1],s>0?PI/2:-PI/2)}
 /* the river port */
 {const zr=-4640-88,Y=(n,x,z,h=0,s=1,a,b)=>{if(road(x,z).e>.6&&!hit(x,z,.4))on(n,x,z,h,s,a,b)};
  bld('gudam',-262,-4790,PI/2*0+PI,17.500,11);bld('gudam',-240,-4818,PI,17.500,11);bld('gudam',-150,-4818,PI,17.500,11);bld('gudam',-124,-4788,PI,17.500,11);
  add('pontn',-196,.0,zr+10,0,1);add('pontn',-232,.0,zr+10,0,1);add('launch',-198,0,zr+20.5,PI/2,1);add('launch',-240,0,zr+28.500,-PI/2,1);
  for(let i=0;i<34;i++){const x=-330+i*8.4+r()*2;if(abs(x+214)<46||abs(x-60)<14)continue;add(pick(['trawl0','trawl1','trawl2','cargo']),x,.0,zr+13+r()*5,PI+(r()-.5)*.24,1,pick([[108,62,44],[30,104,150],[60,120,90],[150,60,44]]),[190,180,160])}
  for(let i=0;i<9;i++)add('dinghy',-296+i*28+r()*8,.0,zr+20+r()*14,r()*6.283,1);
  for(let i=0;i<30;i++)Y(pick(['thela','thela','drums','fcrate0','fcrate1','fheap','fcrate2','thela']),-286+r()*184,-4750-r()*17,r()*6.283);for(let i=0;i<6;i++){bld(pick(SH),-118+i*0,-4768-i*7.2,-PI/2,6.9,7.8,pick(TI),pick(RF));bld(pick(SH),-282,-4768-i*7.2,PI/2,6.9,7.8,pick(TI),pick(RF))}for(let i=0;i<26;i++)tree(r()<.4?pick(FL):r()<.6?pick(PM):pick(TS),-290+r()*190,-4752-r()*90,.7+r()*.3);for(const x of[-274,-232,-160,-128])Y('lamp1',x,-4764,0);
  for(let i=0;i<5;i++)Y(pick(SH),-286+i*7,-4850+r(),0,1,pick(TI),pick(RF));for(let i=0;i<4;i++)Y('van',-214-r()*40,-4776-r()*6,r()*6.283);Y('rick',-180,-4776,1);Y('rick',-176,-4781,1.4)}
 /* the fishermen's landing below Hajipur, and boats along both rivers */
 {const zr=x=>rivZ(RV[0],x)+55;for(let i=0;i<20;i++){const x=206+i*7.4+r()*2;add(pick(['trawl0','trawl1','trawl2']),x,0,zr(x)-12-r()*5,(r()-.5)*.3,1,pick([[108,62,44],[30,104,150],[60,120,90]]),[190,180,160])}for(let i=0;i<110;i++){const x=218+r()*116,z=-3214-r()*92;bld(pick(VH),x,z,floor(r()*4)*PI/2,9.2,8.8,pick(TI),pick(RF))}for(let i=0;i<44;i++){const x=222+r()*110,z=-3270-r()*56;if(road(x,z).e>.8&&!hit(x,z,.6))on(pick(['fheap','fcrate0','fheap','tarp0','drums','fcrate2','fcrate1','icebox','dogs']),x,z,r()*6.283)}
  for(let i=0;i<8;i++){const x=(r()<.5?-1:1)*(90+r()*360)+60;add(pick(['palnao0','palnao1']),x,.02,rivZ(RV[0],x)+(r()-.5)*66,PI/2+(r()-.5)*.8,1)}for(let i=0;i<16;i++){const x=(r()<.5?-1:1)*(110+r()*560)+60;add(pick(['palnao0','palnao1','dinghy','trawl1','palnao0']),x,.02,rivZ(RV[1],x)+(r()-.5)*104,PI/2+(r()-.5)*.9,1,[120,70,48],[180,170,150])}
  for(let i=0;i<14;i++){const v=RV[i&1],x=60+(r()<.5?-1:1)*(16+r()*300),s=r()<.5?-1:1;if(v===RV[1]&&s<0&&x<-90)continue;add('dinghy',x,.0,rivZ(v,x)+s*(v.w-5),r()*6.283,1)}}
 /* silver grass along the banks */
 for(const v of RV)for(let x=-900;x<1000;x+=3.1)for(const s of[-1,1]){if(r()>(abs(x-60)<330?.86:.4)||v===RV[1]&&s<0&&x>-306&&x<-96)continue;const X=x+r()*3,z=rivZ(v,X)+s*(v.w+9.500+r()*13);if(road(X,z).e<1.5||hit(X,z,.6)||H(X,z)<2.2)continue;on('kash',X,z,r()*6,.7+r()*.55,tone(),undefined,-.05)}
 /* the canal: silver grass, and the bamboo bridge */on_shk();function on_shk(){add('shako',kx(SHK[1]),H(-228,SHK[1])-.35,SHK[1],PI/2,1)}for(let z=-3350;z<-2840;z+=5)for(const s of[-1,1])if(r()<.5&&abs(z-SHK[1])>4){const x=kx(z)+s*(10+r()*4);if(road(x,z).e>2)on(pick(['kash','gras2','fern0','banana']),x,z,r()*6,.6+r()*.4,tone())}
 for(let z=-3340;z<-2900;z+=64)add('dinghy',kx(z)+1,.0,z,atan2(13/58*cos(z/58),1)+(r()-.5)*.3,1);
 /* a homestead: houses round a yard, granary, straw, cattle, trellis, fruit trees, flowers at the door */
 const yard=(x,z,R_,a,n)=>{const T=(u,v)=>[x+cos(a)*u-sin(a)*v,z+sin(a)*u+cos(a)*v],cat=[],put=(k,u,v,h,s,g=.7)=>{const[X,Z]=T(u,v);if(road(X,Z).e<1.2||hit(X,Z,g)||wet(X,Z))return false;on(k,X,Z,h??r()*6.283,s??1,tone());return OC.push([X,Z,g,g])};
  for(let i=0;i<n;i++){const b=i*6.283/max(n,3)+.4,[X,Z]=T(cos(b)*R_*.56,sin(b)*R_*.56),h=round(atan2(x-X,z-Z)/(PI/2))*PI/2,k=pick(VH);bld(k,X,Z,h,8.8,8.4,pick(TI),pick(RF))}
  put('gola',R_*.72,-R_*.25,0,1,1.8);put('hay',-R_*.70,R_*.36,r()*6,1,2);put(pick(['cow0','cow1','cow2']),-R_*.5,R_*.62,undefined,1,.9);if(r()<.6)put('cow'+floor(r()*3),-R_*.34,R_*.78,undefined,1,.9);if(r()<.6)put('goat',R_*.1,R_*.4);put('kol',R_*.28,-R_*.05,undefined,1,1);if(r()<.6)put('dori',-R_*.1,-R_*.22,a,1,1);if(r()<.55)put('macha0',R_*.3,R_*.95,PI/2*round(r()),1,2.2);
  for(let i=0;i<3;i++)put(pick(['sh_joba','sh_gend','sh_pink','sh_gold','sh_white']),(r()-.5)*R_*1.1,(r()-.5)*R_*1.1,undefined,.9+r()*.5,.4);
  for(let i=0;i<13;i++){const b=r()*6.283,q=R_*(.86+r()*.26),[X,Z]=T(cos(b)*q,sin(b)*q);tree(i<3?'banana':i<5?pick(['bamb0','bamb1']):i<8?pick(PM):r()<.3?pick(FL):pick(TS),X,Z,i<3?1+r()*.4:undefined)}};
 for(const[x,z,R_,a]of HM)yard(x,z,R_,a,1+floor(r()*3));
 const vil=(cx,cz,w,d,n)=>{for(let i=0;i<n;i++){const b=r()*6.283,q=sqrt(r()),x=cx+cos(b)*w*q,z=cz+sin(b)*d*q;if(road(x,z).e>9)yard(x,z,10.500,r()*6.283,1+(r()<.5?1:0))}};
 vil(-352,-2996,78,48,9);vil(262,-4076,106,48,9);vil(-286,-4076,42,36,3);
 for(const W of[1,4,6])for(const s of[-1,1])row_(W,W===1?232:W===4?300:160,WAYS[W].R.length*SP-14,s,VH,5.5,8,.3);
 /* the gardens of Kumirmara: rows of trellises between the flower plots */
 for(let i=0;i<34;i++){const x=130+r()*270,z=-4150-r()*150+(r()<.3?150:0),w=road(x,z).e;if(w>5&&!wet(x,z)&&!hit(x,z,3.6)){on('macha0',x,z,.2,1);OC.push([x,z,3.4,2.4])}}
 /* the old trees beside the high road: every stretch has its own */
 {const G=[['krish0','krish1','rain0'],['rain0','rain1','rain2','jack0'],['sona0','sona1','jaru0','jaru1'],['tal0','tal1','palm1'],['shim0','krish0','mango0'],['jaru0','jaru1','lalp0'],['badam0','badam1','sona0'],['krish1','sona1','jaru1','rain1']];for(let i=3;i<R.length-2;i++){const p=R[i],g=G[floor(i*SP/170)%G.length];if(isB(p[1])||p[1]<-4800&&p[1]>-5325)continue;for(const s of[-1,1]){if(r()<.40){const u=s*(8.200+r()*3.2);tree(pick(g),p[0]-p[4]*u,p[1]+p[3]*u,.85+r()*.35)}if(r()<.22){const u=s*(13+r()*12);tree(pick(r()<.5?PM:TS),p[0]-p[4]*u,p[1]+p[3]*u)}if(r()<.40){const u=s*(6.900+r()*3),x=p[0]-p[4]*u+r()*3,z=p[1]+p[3]*u+r()*3;if(road(x,z).e>.9&&!hit(x,z,.6)&&!wet(x,z))on(pick(['sh_joba','sh_gend','sh_green','fern0','gras2','sh_gold','sh_pink','kash']),x,z,r()*6,.7+r()*.5)}}}
  for(let W=1;W<WAYS.length;W++){const Q=WAYS[W].R;for(let i=2;i<Q.length;i++){const p=Q[i];for(const s of[-1,1])if(r()<(W===7||W===8?.10:.34)){const u=s*(WAYS[W].w+2.2+r()*5);tree(r()<.34?pick(FL):r()<.5?pick(PM):pick([...TS,'banana','bamb0']),p[0]-p[4]*u,p[1]+p[3]*u)}else if(r()<.3){const u=s*(WAYS[W].w+1+r()*2),x=p[0]-p[4]*u,z=p[1]+p[3]*u;if(!hit(x,z,.6)&&!wet(x,z))on(pick(['sh_joba','sh_gend','sh_pink','sh_gold','fern0','gras2','bera']),x,z,atan2(-p[4],p[3]),.8+r()*.4)}}}
  /* town trees and lone trees in the fields */
  for(let i=0;i<420;i++)tree(r()<.40?pick(FL):r()<.55?pick(TS):pick(PM),-306+r()*672,-4824-r()*516,.7+r()*.35);for(let i=0;i<330;i++){const x=(r()-.5)*(i<200?1100:2600),z=-2850-r()*2700,w=plot(x,z).e;if(w<1.6)tree(r()<.3?pick(FL):r()<.55?pick(PM):pick(TS),x,z)}}
 for(const p of PO){for(let i=0;i<4;i++)add('hash',p[0]+(r()-.5)*p[2]*1.0,2.62,p[1]+(r()-.5)*p[3]*1.0,r()*6.283,1);for(let i=0;i<5;i++){const a=r()*6.283,x=p[0]+cos(a)*p[2]*1.32,z=p[1]+sin(a)*p[3]*1.32;if(road(x,z).e>2&&!hit(x,z,1.2))on(pick(['palm0','supa0','supa1','banana','kash','fern0']),x,z,r()*6,.8+r()*.3,tone())}}
 /* cattle and straw out in the stubble */for(let i=0;i<60;i++){const x=(r()-.5)*700,z=-2860-r()*1500,q=plot(x,z);if(q.t===3&&q.e>4&&road(x,z).e>5&&H(x,z)<3.6&&H(x,z)>3.2)on(r()<.75?'cow'+floor(r()*3):'hay',x,z,r()*6.283)}
 /* poles with their wires, straight stretches only */for(let z=-3536;z>-3600;z-=45)on('epole',66.900,z,0);for(let z=-4866;z>-5320;z-=45)if(!hit(66.900,z,.2)){on('epole',66.900,z,0)}
 /* who is about */
 const K=[];FOLK=K;const ppl=(x0,x1,z0,z1,n)=>{for(let i=0;i<n;i++)for(let t=0;t<9;t++){const x=mix(x0,x1,r()),z=mix(z0,z1,r());if(road(x,z).e>.4&&!hit(x,z,.35)&&!wet(x,z)&&H(x,z)>3.2){K.push([x,H(x,z),z]);break}}};
 ppl(30,80,-3080,-3262,40);ppl(-112,-66,-3930,-4090,42);ppl(46,74,-4860,-5310,64);ppl(-190,46,-5071,-5049,34);ppl(74,260,-5071,-5049,20);ppl(-280,-112,-4840,-4754,46);ppl(-430,-270,-3040,-2950,26);ppl(150,370,-4120,-4036,24);ppl(216,330,-3296,-3230,22);ppl(120,400,-4270,-4140,14);
 for(const h of HM)if(r()<.75)ppl(h[0]-9,h[0]+9,h[1]-9,h[1]+9,1+floor(r()*2));
 for(let i=0;i<46;i++){const x=(r()-.5)*560,z=-2870-r()*1500,q=plot(x,z);if(q.t!==5&&road(x,z).e>4&&!wet(x,z)&&H(x,z)<3.6)K.push([x,H(x,z),z])}
 WALK=[];for(const[W,s0,s1,n]of[[0,290,470,10],[0,1230,1400,10],[0,2130,2560,22],[1,40,400,8],[4,30,420,8],[7,10,290,12],[8,10,200,8]]){const Q=WAYS[W].R;for(let i=0;i<n;i++){const a=mix(s0,s1-60,r()),b=a+40+r()*40,p=Q[min(Q.length-1,round(a/SP))],q=Q[min(Q.length-1,round(b/SP))],u=(r()<.5?-1:1)*(WAYS[W].w+.7+r()*.9);WALK.push([p[0]-p[4]*u,p[1]+p[3]*u,q[0]-q[4]*u,q[1]+q[3]*u])}}
 return O}
const yAt=z=>{let b=R[0],d=1e9;for(const p of R){const e=abs(p[1]-z);if(e<d){d=e;b=p}}const i=R.indexOf(b),q=R[cl(b[1]>z?i+1:i-1,0,R.length-1)],l=abs(q[1]-b[1])||1;return mix(b[2],q[2],cl(abs(z-b[1])/l,0,1))};
/* ---- what grows close by: the plots' own plants, square by square ---- */
const TL=8,tiles=new Map();
function tile(i,j,mk){const k=i*65536+j;let t=tiles.get(k);if(t)return t;if(!mk)return null;if(tiles.size>900)tiles.clear();t=[];t.nw=1;const S=1.0;for(let a=0;a<TL/S;a++)for(let b=0;b<TL/S;b++){const h=abs(sin((i*TL+a)*127.1+(j*TL+b)*311.7)*43758.5453)%1,g=abs(sin((i*TL+a)*269.5+(j*TL+b)*183.3)*43758.5453)%1,x=i*TL+(a+h)*S,z=j*TL+(b+g)*S,w=road(x,z);if(w.e<1.4)continue;const y=H(x,z);if(y<2.9)continue;const f=bare<.12&&y<3.62&&y>3.2,q=plot(x,z);let n=null,s=.8+g*.35;if(!f){if(g<(bare>.3?.16:.40)){n=g<.012?'fern0':'lawnb';s=.7+h*.6}}else if(q.e<.75){if(g<.45){n=h<.12?'gras2':'lawnb';s=.8+h*.5}}else if(q.t===0)n='padi';else if(q.t===1)n='padg';else if(q.t===2)n='must';else if(q.t===3){if(g<.12){n='lawnb';s=.6}}else if(q.t===4){const v=(z+.22*x)%2;if(abs(abs(v)-1)<.42&&g<.8){n='sh_green';s=.42+h*.25}}else if(q.t===5){n='padg';s=.42+g*.12}else if(q.t===6){const v=(z+.22*x)%1.7;if(abs(abs(v)-.85)<.45){n='sh_gend';s=.55+h*.3}}if(n)t.push([n,x,y-.03,z,h*6.283,s,h])}
 tiles.set(k,t);return t}
/* ---- a picture of the land from above ---- */
const MP={x:-1000,z:-5500,w:2000,h:3104,s:.42};
function map(){if(MP.img)return MP.img;const st=8,mw=MP.w/st,mh=MP.h/st,s=document.createElement('canvas');s.width=mw;s.height=mh;const im=s.getContext('2d').createImageData(mw,mh),C=[[214,186,96],[132,176,72],[232,208,72],[186,162,124],[150,186,96],[156,190,176],[236,168,64]];for(let j=0;j<mh;j++)for(let i=0;i<mw;i++){const x=MP.x+i*st,z=MP.z+j*st,h=z<Z0?H(x,z):4,o=(j*mw+i)*4;let c;if(h<1.6)c=[102,176,206];else if(z>=Z0)c=[150,196,112];else if(bare>.2||h>3.7)c=[176,190,126];else c=C[plot(x,z).t];im.data.set([...c,255],o)}
 s.getContext('2d').putImageData(im,0,0);MP.raw=s;const c=document.createElement('canvas');c.width=MP.w*MP.s;c.height=MP.h*MP.s;const x=c.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(s,0,0,c.width,c.height);x.lineJoin=x.lineCap='round';const line=(Q,w,k)=>{x.lineWidth=w;x.strokeStyle=k;x.beginPath();Q.forEach(p=>x.lineTo((p[0]-MP.x)*MP.s,(p[1]-MP.z)*MP.s));x.stroke()};for(const W of WAYS.slice(1)){line(W.R,5,'#fff8e0');line(W.R,3,['#6e6e74','#b4643c','#a08250'][W.k])}const M=[[0,-2700],...R];line(M,8,'#fff8e0');line(M,5,'#5a5a62');for(const h of HM){x.fillStyle='#8c4628';x.fillRect((h[0]-MP.x)*MP.s-2,(h[1]-MP.z)*MP.s-2,4,4)}return MP.img=c}
const crown=(x,z)=>{const r=road(x,z);if(r.d>9||r.w<0)return 0;const W=WAYS[r.w],hw=W.main?5.6:W.w+.5,u=abs(r.d)/hw;if(u>1)return 0;let y=-.02;for(let i=5;i<8;i++)if(u<=CU[i][0]){y=mix(CU[i-1][1],CU[i][1],(u-CU[i-1][0])/(CU[i][0]-CU[i-1][0]));break}return max(0,y*(W.k===2?.5:1)+(W.main?.014:.004))};
return{crown,H,road,deck,rail,isB,R,LEN,SP,X1,Z0,RV,rivZ,WAYS,PAD,PO,HM,land,ribbon,pieces,plant,PLACES,map,MP,plot,tile,TL,get FOLK(){return FOLK},get WALK(){return WALK},SHK,kx,yAt,get bare(){return bare}}})();

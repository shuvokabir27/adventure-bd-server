/* The way east: over the river to Cox's Bazar, along the shore, and up into the hills of Bandarban.
   Everything here is worked out from one line of points (x east, z south, y up), so the land always fits the road. */
const KKHILLS=(()=>{
const {sin,cos,abs,min,max,hypot,floor,sqrt,PI,atan2,exp}=Math,cl=(v,a,b)=>v<a?a:v>b?b:v,sst=t=>{t=cl(t,0,1);return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
const X0=4170,BR=[4440,4960],SP=4;
const CP=[[3905,-118,4],[4100,-118,4],[4330,-118,4],[4440,-118,4],[4560,-118,8.6],[4700,-118,12],[4840,-118,8.6],[4960,-118,4],[5100,-118,4],[5400,-118,4],[5700,-118,4],[6000,-116,4],[6200,-112,4],[6400,-120,5],[6560,-130,8],[6700,-122,7],[6900,-111,5],[7100,-118,7],[7250,-129,9],[7400,-118,5],[7600,-118,4],[7760,-138,4],[7875,-220,4.500],[7925,-340,5],[7915,-480,6],[7960,-620,8],
[8055,-745,10],[8190,-815,19],[8300,-925,30],[8290,-1070,41],[8165,-1130,51],[8030,-1155,61],[7965,-1265,71],[8035,-1380,82],[8180,-1395,93],[8320,-1440,104],[8370,-1570,114],[8290,-1690,121],
[8330,-1820,113],[8460,-1885,101],[8600,-1860,89],[8720,-1925,77],[8745,-2060,67],[8840,-2165,61],[8975,-2150,68],[9085,-2235,81],[9050,-2370,94],[8925,-2430,106],[8895,-2560,119],[8995,-2660,132],[9135,-2635,145],[9255,-2715,158],[9235,-2855,170],[9115,-2920,181],[9100,-3060,190],
[9210,-3160,187],[9345,-3140,182],[9450,-3240,185],[9435,-3385,194],[9540,-3485,204],[9685,-3470,212],[9775,-3580,221],[9730,-3720,231],[9840,-3815,240],[9980,-3790,246],[10080,-3890,253],[10075,-4030,259]];
/* level places beside the road: x, z, radius, height */
const PAD=[[7992,-742,50,9],[8232,-1722,44,122],[8885,-2222,34,60],[9062,-3118,42,191],[10078,-4078,50,260]];

/* ---- the other hill roads. Each: key, name, corners [x, z, height, how much longer than straight it winds up to here, how much it heaves] ---- */
const NET=[
 ['than','নীলগিরি-থানচি সড়ক',[[10075,-4030,259],[10230,-4290,240,1.2],[10520,-4570,165,1.6],[10800,-4900,92,1.5],[10960,-5200,44,1.2]]],
 ['dimp','থানচি-আলীকদম সড়ক',[[10960,-5200,44],[10790,-5480,94,1.25],[10500,-5790,205,2],[10170,-6080,335,2],[9920,-6240,392,1.3],[9610,-6450,325,1.5],[9260,-6680,178,2.2],[8950,-6850,62,2.1],[8800,-6950,40]]],
 ['lama','আলীকদম-লামা-চকরিয়া সড়ক',[[8800,-6950,40],[8500,-6700,46,1.1],[8280,-6400,62,1.1,3],[8050,-6150,34],[7880,-5860,64,1.2],[7700,-5500,188,2.2],[7500,-5150,72,2],[7150,-4500,11,1.2],[7000,-3800,8,1.05],[6960,-3000,9,1.05,2],[7060,-2000,12,1.05,3],[7150,-1200,13,1.05,3],[7270,-520,9],[7400,-118,5]]],
 ['ruma','চিম্বুক-রুমা সড়ক',[[9100,-3060,190],[9500,-2960,172,1.05],[9950,-3000,150,1.1,4],[10400,-3150,96,1.5],[10900,-3190,48,1.2],[11130,-3180,38],[11300,-3180,38],[11440,-3180,38],[11560,-3200,42]]],
 ['keok','রুমা-বগালেক-কেওক্রাডং সড়ক',[[11560,-3200,42],[11900,-3350,96,1.4],[12500,-3500,292,2.15],[12900,-3750,405,1.8],[13250,-4000,505,1.7]]],
 ['rowa','বান্দরবান-রোয়াংছড়ি সড়ক',[[8110,-782,14],[8300,-650,24],[8650,-640,42,1.1],[9100,-760,72,1.1,4],[9550,-920,100,1.15,5],[10050,-1020,66,1.15,4],[10650,-1080,58,1.15,5],[11250,-1150,30,1.1]]],
 ['rowr','রোয়াংছড়ি-রুমা সড়ক',[[11250,-1150,30],[11020,-1600,118,1.6],[10800,-2100,196,1.5],[10960,-2620,128,1.5],[11130,-3180,38,1.6]]],
 ['rema','থানচি-রেমাক্রি সড়ক',[[10960,-5200,44],[11100,-5310,42],[11240,-5400,42],[11400,-5470,46],[11800,-5600,128,1.6],[12130,-6120,112,1.15,5],[12420,-6540,70,1.2]]],
 ['bord','রেমাক্রি-লিক্রি-কেওক্রাডং সীমান্ত সড়ক',[[12420,-6540,70],[12800,-6690,152,1.6],[13300,-6500,318,2.1],[13600,-5900,415,1.25,6],[13560,-5200,470,1.15,8],[13380,-4540,462,1.1,8],[13250,-4000,505,1.25,4]]],
 ['poam','আলীকদম-পোয়ামুহুরী-লিক্রি সীমান্ত সড়ক',[[8800,-6950,40],[8900,-7055,41],[8985,-7175,44],[9260,-7420,122,1.6],[9650,-7650,222,1.6],[10100,-7900,160,1.3,5],[10500,-8200,92,1.4],[11200,-8260,228,1.6],[12000,-7950,320,1.2,8],[12750,-7720,345,1.1,8],[13280,-7360,338,1.1,8],[13460,-6900,330,1.1,7],[13300,-6500,318]]],
 ['naik','আলীকদম-নাইক্ষ্যংছড়ি-ঘুমধুম সড়ক',[[8800,-6950,40],[8705,-7045,41],[8640,-7170,44],[8450,-7430,122,1.5],[8050,-7850,172,1.15,7],[7450,-8250,34,1.6],[7050,-8480,58,1.1,5],[6620,-8680,15,1.1]]],
 ['rajs','রোয়াংছড়ি-রাজস্থলী-কাপ্তাই সড়ক',[[11250,-1150,30],[11450,-1120,25],[11640,-1110,24],[11830,-1130,30],[12300,-1000,126,1.6],[12900,-900,70,1.25],[13400,-740,92,1.15,5],[13800,-620,46,1.15]]],
 ['rang','কাপ্তাই-রাঙ্গামাটি-খাগড়াছড়ি সড়ক',[[13800,-620,46],[13900,-500,40],[14040,-430,38],[14300,-430,52],[14800,-520,76,1.1,4],[15300,-700,72,1.1,5],[15560,-1020,47],[15900,-1500,72,1.1,5],[16130,-2200,54,1.1,3],[16200,-2470,46],[16250,-2720,47],[16300,-3000,46]]],
 ['ramg','খাগড়াছড়ি-আলুটিলা-রামগড় সড়ক',[[16300,-3000,46],[15950,-3250,146,1.8],[15560,-3480,52,1.7],[15280,-3580,48],[14960,-3700,92,1.3,3],[14450,-3900,32,1.4]]],
 ['saje','খাগড়াছড়ি-দীঘিনালা-সাজেক সড়ক',[[16300,-3000,46],[16480,-3400,62,1.05,3],[16600,-3800,58,1.05,3],[16720,-4180,62],[16790,-4420,62],[16840,-4640,66],[17000,-5000,84,1.1,5],[17150,-5400,196,2],[17300,-5800,340,2.3],[17350,-6250,428,1.4],[17330,-6600,462,1.1]]],
 ['bnor','সাজেক-ঠেগামুখ-দুমদুমিয়া সীমান্ত সড়ক',[[17330,-6600,462],[17000,-7020,396,1.2,8],[16300,-7300,412,1.1,9],[15500,-7000,262,1.35,6],[14800,-6620,330,1.2,8],[14200,-6200,385,1.15,8],[13600,-5900,415]]]];
/* ---- rivers: x, z, level, half width; the lakes ---- */
const RIV=[{n:'সাঙ্গু নদী',p:[[12780,-7230,74,5],[12620,-6980,60,11],[12300,-6700,52,17],[11980,-6440,46,18],[11700,-6010,40,20],[11330,-5560,33,22],[11240,-5400,32,23],[11330,-4950,31,23],[11380,-4500,30,24],[11180,-3950,29,24],[11300,-3180,27,25],[11640,-2820,24,25],[11900,-2450,21,26],[11760,-1800,17,26],[11640,-1110,13,27],[11860,-600,7,30],[11850,-20,0,34]]},
 {n:'মাতামুহুরী নদী',p:[[9900,-7330,70,5],[9600,-7240,52,10],[9250,-7110,40,15],[8940,-7112,33,18],[8672,-7108,31,18],[8400,-6950,29,19],[8140,-6480,26,20],[7830,-6200,23,20],[7520,-5760,18,21],[7260,-5400,14,22],[7000,-4900,8,23],[6800,-4300,5,25],[6200,-3800,3,28],[5200,-3400,1.4,30],[4760,-3120,.2,40]]},
 {n:'কর্ণফুলী নদী',p:[[14060,-690,17,20],[14010,-560,16,22],[13970,-464,15,24],[13940,-300,9,28],[13900,-20,0,34]]},
 {n:'চেঙ্গী নদী',p:[[17350,-3350,66,6],[17000,-3000,52,11],[16700,-2700,42,14],[16440,-2530,38,16],[16200,-2470,37,17],[15900,-2380,35.500,20],[15560,-2160,34.500,26]]},
 {n:'কাসালং নদী',p:[[17700,-4200,84,6],[17300,-4270,64,11],[17000,-4400,55,15],[16790,-4420,51,16],[16300,-4600,46,18],[15800,-4640,42,19],[15520,-4100,39,20],[15420,-3530,37,21],[15380,-3000,36,23],[15330,-2230,34.500,30]]}];
const LAKE=[{y:34,k:1,x0:13980,x1:15760,z0:-2300,z1:-740,e:[[14820,-1300,690,430],[15300,-1880,390,340],[14290,-960,250,190]]},{y:283,k:0,x0:12424,x1:12612,z0:-3446,z1:-3310,e:[[12518,-3378,70,49]]}];
/* ---- noise ---- */
const N_=256,tb=new Float32Array(N_*N_);{let q=1234567;for(let i=0;i<tb.length;i++){q=(q*16807)%2147483647;tb[i]=q/2147483647}}
const vn=(x,z)=>{const a=floor(x),b=floor(z);let u=x-a,v=z-b;u=u*u*u*(u*(u*6-15)+10);v=v*v*v*(v*(v*6-15)+10);const i=a&255,j=(b&255)*N_,k=(a+1)&255,l=((b+1)&255)*N_;return(tb[i+j]*(1-u)+tb[k+j]*u)*(1-v)+(tb[i+l]*(1-u)+tb[k+l]*u)*v};
/* slopes that run at every angle, so that the hills look worn and not cut */const GT=new Float32Array(N_*N_*2);for(let i=0;i<N_*N_;i++){const a=tb[(i*7+13)%tb.length]*6.2832;GT[i*2]=cos(a);GT[i*2+1]=sin(a)}
const gn=(x,z)=>{const a=floor(x),b=floor(z),u=x-a,v=z-b,U=u*u*u*(u*(u*6-15)+10),V=v*v*v*(v*(v*6-15)+10),i=a&255,j=(b&255)*N_,k=(a+1)&255,l=((b+1)&255)*N_,g=(c,p,q)=>GT[c*2]*p+GT[c*2+1]*q;return((g(i+j,u,v)*(1-U)+g(k+j,u-1,v)*U)*(1-V)+(g(i+l,u,v-1)*(1-U)+g(k+l,u-1,v-1)*U)*V)*1.45};
const rid=(x,z)=>{const wx=x+.42*gn(z*.7+9.1,x*.7),n=1-sqrt(gn(wx,z)**2*1.9+.004)*1.25;return n>0?n*n:0};
/* a bend tighter than a lorry can take is drawn out, a little at a time, until it is wide enough; the ends stay where they are */
const relax=(Q,rm,n=900)=>{const N=Q.length,W=new Float32Array(N),K=new Float32Array(N);for(let it=0;it<n;it++){let any=0;K.fill(0);for(let i=2;i<N-2;i++){const a=Q[i-2],b=Q[i],c=Q[i+2],ux=b[0]-a[0],uz=b[1]-a[1],vx=c[0]-b[0],vz=c[1]-b[1],A=hypot(ux,uz),B=hypot(vx,vz),C=hypot(c[0]-a[0],c[1]-a[1]),cr=abs(ux*vz-uz*vx);const k=ux*vx+uz*vz<0?1:cr>1e-6?2*cr/(A*B*C):0;if(k*rm>1){K[i]=min(1,(k*rm-1)*1.6+.12);any=1}}if(!any)break;
  W.fill(0);for(let i=0;i<N;i++)if(K[i])for(let m=-9;m<=9;m++){const j=i+m;if(j>=0&&j<N)W[j]=max(W[j],K[i]*(1-abs(m)/10))}
  const o=Q.map(p=>[p[0],p[1]]);for(let i=1;i<N-1;i++)if(W[i]){const m=min(4,i,N-1-i);let x=0,z=0;for(let u=-m;u<=m;u++){x+=o[i+u][0];z+=o[i+u][1]}x/=2*m+1;z/=2*m+1;Q[i][0]+=(x-Q[i][0])*W[i];Q[i][1]+=(z-Q[i][1])*W[i]}}return Q};
/* ---- the road: one point every four metres ---- */
let R=[];{const D=[];const cr=(p0,p1,p2,p3,t)=>[0,1].map(k=>.5*(2*p1[k]+(p2[k]-p0[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t*t+(3*p1[k]-p0[k]-3*p2[k]+p3[k])*t*t*t));
 for(let i=0;i<CP.length-1;i++){const a=CP[max(0,i-1)],b=CP[i],c=CP[i+1],d=CP[min(CP.length-1,i+2)];for(let k=0;k<60;k++){const t=k/60,p=cr(a,b,c,d,t);/* on the hills it never runs straight: a snaking to the side, a rise and fall on the way */const g=(i+t)*165,w=sst((-p[1]-830)/220)*sst((CP.length-2.2-i-t)/1.2),lx=c[0]-b[0],lz=c[1]-b[1],l=hypot(lx,lz),o=w*(9.500*sin(g*.052)+5*sin(g*.021+1));D.push([p[0]-lz/l*o,p[1]+lx/l*o,mix(b[2],c[2],t)+w*3*sin(g*.031+.6)])}}D.push(CP[CP.length-1].slice());
 let s=0,nx=0;for(let i=1;i<D.length;i++){const a=D[i-1],b=D[i],l=hypot(b[0]-a[0],b[1]-a[1]);while(nx<=s+l){const t=(nx-s)/l;R.push([mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]);nx+=SP}s+=l}
 for(let it=0;it<3;it++){const y=R.map(p=>p[2]);for(let i=0;i<R.length;i++){let q=0,w=0;for(let k=-9;k<=9;k++){const j=cl(i+k,0,R.length-1),g=10-abs(k);q+=y[j]*g;w+=g}R[i][2]=q/w}}
 relax(R,15);
 for(let i=0;i<R.length;i++){const a=R[max(0,i-1)],b=R[min(R.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1]);R[i][3]=(b[0]-a[0])/l;R[i][4]=(b[1]-a[1])/l}
 for(let i=0;i<R.length;i++){const a=R[max(0,i-4)],b=R[min(R.length-1,i+4)];R[i][5]=(a[3]*b[4]-a[4]*b[3])/(SP*8)}}
const LEN=(R.length-1)*SP;
/* the same for the others: long climbs go to and fro across the slope, and every road begins and ends on one laid before */
const ALL=R.slice(),WAYS=[{k:'main',n:'কক্সবাজার-বান্দরবান-নীলগিরি সড়ক',R,o:0}],BRG=new Uint8Array(40000);
for(const[k,n,P]of NET){const C=[P[0].concat([1,0]).slice(0,3).concat([0,0])];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],f=b[3]||1,ro=b[4]||0,l=hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;
  if(f>=1.28){const N=max(2,Math.round(l/(f>1.9?118:f>1.55?136:165))),am=l/N/2*sqrt(f*f-1)*1.12;for(let q=0;q<N;q++){const e1=tb[(i*97+q*31+k.charCodeAt(1)*7)%6000],e2=tb[(i*57+q*83+k.charCodeAt(2)*11)%6000],t=(q+.5+(e1-.5)*.42)/N,g=(q&1?-1:1)*am*(i&1?1:-1)*(.72+.56*e2);C.push([a[0]+(b[0]-a[0])*t-uz*g,a[1]+(b[1]-a[1])*t+ux*g,0,1,ro,t,a[2],b[2]])}}C.push([b[0],b[1],b[2],b[3]?1:0,ro])}
 /* heights go evenly with the way really gone */
 const D=[];const f_=(p0,p1,p2,p3,t,j)=>.5*(2*p1[j]+(p2[j]-p0[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t*t+(3*p1[j]-p0[j]-3*p2[j]+p3[j])*t*t*t);
 for(let i=0;i<C.length-1;i++){const a=C[max(0,i-1)],b=C[i],c=C[i+1],d=C[min(C.length-1,i+2)],lx=c[0]-b[0],lz=c[1]-b[1],l=hypot(lx,lz);for(let q=0;q<40;q++){const t=q/40;D.push([f_(a,b,c,d,t,0),f_(a,b,c,d,t,1),q===0&&b.length===5?b[2]:null,mix(b[3],c[3],t),mix(b[4],c[4],t),lx/l,lz/l])}}{const e=C[C.length-1];D.push([e[0],e[1],e[2],0,0,1,0])}
 let S=[0];for(let i=1;i<D.length;i++)S.push(S[i-1]+hypot(D[i][0]-D[i-1][0],D[i][1]-D[i-1][1]));const Lt=S[S.length-1],sd=k.charCodeAt(0)+k.charCodeAt(1)*3;
 for(let i=0,j=0;i<D.length;i=j){for(j=i+1;j<D.length&&D[j][2]===null;j++);if(j>=D.length)break;for(let q=i+1;q<j;q++){const t=(S[q]-S[i])/(S[j]-S[i]);D[q][2]=mix(D[i][2],D[j][2],t)}}
 for(let i=0;i<D.length;i++){const p=D[i],g=S[i],w=sst(g/90)*sst((Lt-g)/90),o=w*p[3]*(5.500*sin(g*.055+sd)+4*sin(g*.023+sd*2));p[2]+=w*p[4]*sin(g*.0235+sd);p[7]=p[0]-p[6]*o;p[8]=p[1]+p[5]*o}
 const Q=[];let nx=0;for(let i=1;i<D.length;i++){const l=S[i]-S[i-1];if(l<1e-6)continue;while(nx<=S[i]){const t=(nx-S[i-1])/l,a=D[i-1],b=D[i];Q.push([mix(a[7],b[7],t),mix(a[8],b[8],t),mix(a[2],b[2],t)]);nx+=SP}}{const e=D[D.length-1];Q.push([e[7],e[8],e[2]])}
 /* to the roads that are there already */for(const e of[0,1]){const p=e?Q[Q.length-1]:Q[0];let b=null,bd=70*70;for(const q of ALL){const d=(q[0]-p[0])**2+(q[1]-p[1])**2;if(d<bd){bd=d;b=q}}if(!b)continue;const dx=b[0]-p[0],dz=b[1]-p[1],dy=b[2]-p[2];for(let m=0;m<min(26,Q.length);m++){const q=Q[e?Q.length-1-m:m],g=1-sst(m/26);q[0]+=dx*g;q[1]+=dz*g;q[2]+=dy*g}}
 /* no kinks: bends of a real width, even steps, and nowhere steeper than a jeep can climb */
 for(let it=0;it<9;it++){const o=Q.map(p=>[p[0],p[1]]);for(let i=2;i<Q.length-2;i++)for(const j of[0,1])Q[i][j]=(o[i-2][j]+2*o[i-1][j]+2*o[i][j]+2*o[i+1][j]+o[i+2][j])/8}
 relax(Q,16);
 {const o=Q.slice();let s=0,nx=SP;Q.length=1;for(let i=1;i<o.length;i++){const a=o[i-1],b=o[i],l=hypot(b[0]-a[0],b[1]-a[1]);if(l<1e-6)continue;while(nx<=s+l){const t=(nx-s)/l;Q.push([mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]);nx+=SP}s+=l}const e=o[o.length-1],z=Q[Q.length-1];if(hypot(e[0]-z[0],e[1]-z[1])>1.5)Q.push(e.slice());else Q[Q.length-1]=e.slice()}
 for(let it=0;it<3;it++){const y=Q.map(p=>p[2]),n=Q.length-1;for(let i=1;i<n;i++){const m=min(9,i,n-i);let q=0,w=0;for(let u=-m;u<=m;u++){const g=m+1-abs(u);q+=y[i+u]*g;w+=g}Q[i][2]=q/w}}
 for(let it=0;it<260;it++){let c=0;for(let i=1;i<Q.length;i++){const a=Q[i-1],b=Q[i],l=.165*hypot(b[0]-a[0],b[1]-a[1]),d=b[2]-a[2];if(abs(d)>l){const e=(abs(d)-l)*.5*(d>0?1:-1);if(i>1)a[2]+=i<Q.length-1?e:2*e;if(i<Q.length-1)b[2]-=i>1?e:2*e;c=1}}if(!c)break}
 /* side by side with another at the fork they share one height */for(let i=0;i<Q.length;i++){if(i>45&&i<Q.length-46)continue;const p=Q[i];let d=1e9,y=0;for(let j=0;j<ALL.length;j++){const e=(ALL[j][0]-p[0])**2+(ALL[j][1]-p[1])**2;if(e<d){d=e;y=ALL[j][2]}}d=sqrt(d);if(d<34)p[6]=[y,1-sst((d-9)/25)]}for(let i=0;i<Q.length;i++)if(Q[i][6]){Q[i][2]=mix(Q[i][2],Q[i][6][0],Q[i][6][1]);Q[i].length=3}
 for(let it=0;it<2;it++){const y=Q.map(p=>p[2]),n=Q.length-1;for(let i=1;i<n;i++){const m=min(5,i,n-i);let q=0,w=0;for(let u=-m;u<=m;u++){const g=m+1-abs(u);q+=y[i+u]*g;w+=g}Q[i][2]=q/w}}
 for(let i=0;i<Q.length;i++){const a=Q[max(0,i-1)],b=Q[min(Q.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1;Q[i][3]=(b[0]-a[0])/l;Q[i][4]=(b[1]-a[1])/l}
 for(let i=0;i<Q.length;i++){const a=Q[max(0,i-4)],b=Q[min(Q.length-1,i+4)];Q[i][5]=(a[3]*b[4]-a[4]*b[3])/(SP*8)}
 WAYS.push({k,n,R:Q,o:ALL.length});ALL.push(...Q)}
/* and it is broader there */for(const W of WAYS){const Q=W.R,k=Q.map(p=>cl((abs(p[5])-.020)/.040,0,1));for(let i=0;i<Q.length;i++){let a=0,n=0;for(let m=-7;m<=7;m++){const j=i+m;if(j>=0&&j<Q.length){a+=k[j];n++}}Q[i][6]=1+.24*sst(a/n*1.5)*sst(min(i,Q.length-1-i)/12)}}
const WO=new Uint8Array(ALL.length),ENDS=new Uint8Array(ALL.length);WAYS.forEach((W,w)=>{WO.fill(w,W.o,W.o+W.R.length);ENDS[W.o]=1;ENDS[W.o+W.R.length-1]=2});
/* ---- rivers as lines of points, and how far off their water is ---- */
const RP=[],rn=new Map(),RK=64,rkey=(x,z)=>(floor(x/RK)+64)*4096+floor(z/RK)+2048;
for(const V of RIV){V.R=[];const C=V.p;for(let i=0;i<C.length-1;i++){const a=C[max(0,i-1)],b=C[i],c=C[i+1],d=C[min(C.length-1,i+2)],l=hypot(c[0]-b[0],c[1]-b[1]),m=Math.ceil(l/14);for(let q=0;q<m;q++){const t=q/m,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);const st=sst((sst((t-.62)/.30)));V.R.push([f(0),f(1),mix(b[2],c[2],st),mix(b[3],c[3],t)])}}V.R.push(C[C.length-1].slice());V.o=RP.length;V.R.forEach((p,i)=>{p[4]=i<V.R.length-1?1:0;RP.push(p)})}
RP.forEach((p,i)=>{const a=floor(p[0]/RK),b=floor(p[1]/RK);for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){const k=(a+u+64)*4096+b+v+2048;let c=rn.get(k);if(!c)rn.set(k,c=[]);c.push(i)}});
const r_={e:1e3,y:0};
function river(x,z){r_.e=1e3;const c=rn.get(rkey(x,z));if(!c)return r_;for(const i of c){const p=RP[i];if(!p[4])continue;const q=RP[i+1],ux=q[0]-p[0],uz=q[1]-p[1],l2=ux*ux+uz*uz||1,t=cl(((x-p[0])*ux+(z-p[1])*uz)/l2,0,1),d=hypot(x-p[0]-ux*t,z-p[1]-uz*t)-mix(p[3],q[3],t);if(d<r_.e){r_.e=d;r_.y=mix(p[2],q[2],t)}}return r_}
const lake=(x,z)=>{for(const L of LAKE){if(x<L.x0-190||x>L.x1+190||z<L.z0-190||z>L.z1+190)continue;let e=9;for(const p of L.e)e=min(e,hypot((x-p[0])/p[2],(z-p[1])/p[3]));e+=(vn(x/90,z/90)-.5)*(L.k?.26:.12);return[L,e]}return null};
/* a road goes over the water on a bridge */
for(let i=R.length;i<ALL.length;i++){const p=ALL[i],r=river(p[0],p[1]);if(r.e<9&&p[2]>r.y+3)BRG[i]=1}
const isB=i=>i<R.length?R[i][0]>BR[0]&&R[i][0]<BR[1]:BRG[i]===1;
/* near look-up: which points lie within ninety metres */
const CS=32,near=new Map(),key=(x,z)=>floor(x/CS)*4096+floor(z/CS)+2048;
for(let i=0;i<ALL.length;i++){const a=floor(ALL[i][0]/CS),b=floor(ALL[i][1]/CS);for(let u=-3;u<=3;u++)for(let v=-3;v<=3;v++){const k=(a+u)*4096+b+v+2048;let c=near.get(k);if(!c)near.set(k,c=[]);c.push(i)}}
const o_={d:1e3,y:0,s:0,u:0,i:0,yn:0};
/* ---- where roads meet or end: arms of the roads round one middle, and how far a place is from them all, with the corners filled */
const CU=[[-5.700,-1.05],[-4.900,-.03],[-3.400,.03],[-1.700,.065],[0,.085],[1.700,.065],[3.400,.03],[4.900,-.03],[5.700,-1.05]],prof=d=>{d=abs(d);for(let i=5;i<9;i++)if(d<=CU[i][0])return mix(CU[i-1][1],CU[i][1],(d-CU[i-1][0])/(CU[i][0]-CU[i-1][0]));return -1.05};
const JN=[],jh=new Map();{const pvd=(w,z)=>w?(WAYS[w].pv?1:0):z<-800?0:1,arm=(w,i,s,n)=>{const R=WAYS[w].R,P=[];for(let k=0;k<=n&&R[i+k*s];k++)P.push(R[i+k*s]);return{w,i,s,P,get pv(){return pvd(w,P[min(3,P.length-1)][1])},L:0}};
 WAYS.forEach((W,w)=>{for(const e of[0,1]){const i=e?W.R.length-1:0,p=W.R[i];if(!w&&!e)continue;let J=JN.find(j=>hypot(j.x-p[0],j.z-p[1])<20);if(!J){JN.push(J={x:p[0],z:p[1],y:p[2],A:[]});/* through roads */WAYS.forEach((V,v)=>{let b=-1,bd=64;V.R.forEach((q,m)=>{const d=(q[0]-p[0])**2+(q[1]-p[1])**2;if(d<bd&&m>8&&m<V.R.length-9){bd=d;b=m}});if(b>=0)J.A.push(arm(v,b,1,44),arm(v,b,-1,44))})}J.A.push(arm(w,i,e?-1:1,44))}});
 for(const J of JN){const A=J.A,dir=a=>{const p=a.P[0],q=a.P[min(4,a.P.length-1)];return Math.atan2(q[1]-p[1],q[0]-p[0])};J.K=A.map(a=>A.map(b=>{const g=abs(Math.atan2(sin(dir(a)-dir(b)),cos(dir(a)-dir(b))))*180/PI;return a===b||a.w===b.w?0:14*sst((168-g)/55)}));
  for(const a of A){let n=4;for(;n<a.P.length-1;n++){const p=a.P[n];if(A.every(b=>b===a||b.w===a.w||b.P.every(q=>hypot(q[0]-p[0],q[1]-p[1])>18)))break}a.L=n}
  J.b=[1e9,-1e9,1e9,-1e9];for(const a of A)for(const p of a.P.slice(0,a.L+1)){J.b[0]=min(J.b[0],p[0]-16);J.b[1]=max(J.b[1],p[0]+16);J.b[2]=min(J.b[2],p[1]-16);J.b[3]=max(J.b[3],p[1]+16)}
  for(let a=floor(J.b[0]/32);a<=floor(J.b[1]/32);a++)for(let b=floor(J.b[2]/32);b<=floor(J.b[3]/32);b++){const k=a*4096+b+2048;(jh.get(k)||jh.set(k,[]).get(k)).push(J)}}}
const j_={f:1e3,y:0,w:0},jd=[],jy=[];
function meet(J,x,z){const A=J.A;j_.f=1e3;let sw=0,sy=0,sp=0,out=0,bd=1e9;for(let k=0;k<A.length;k++){const a=A[k],P=a.P;let b=1e9,y=0,at=0;for(let i=0;i<P.length-1;i++){const p=P[i],q=P[i+1],ux=q[0]-p[0],uz=q[1]-p[1],t=cl(((x-p[0])*ux+(z-p[1])*uz)/(ux*ux+uz*uz||1),0,1),d=hypot(x-p[0]-ux*t,z-p[1]-uz*t)/mix(p[6]||1,q[6]||1,t);if(d<b){b=d;y=mix(p[2],q[2],t);at=i+t}}jd[k]=b;if(b<bd){bd=b;out=at>a.L}const w=1/(b*b+.6)**2;sw+=w;sy+=w*y;sp+=w*a.pv}
 if(out)return j_;let f=bd;for(let a=0;a<A.length;a++)for(let b=a+1;b<A.length;b++){const K=J.K[a][b];if(K>.1){const h=max(K-abs(jd[a]-jd[b]),0)/K;f=min(f,min(jd[a],jd[b])-h*h*K*.25)}}
 /* a road that simply ends gets a round place to turn */if(A.length===1){const d=hypot(x-J.x,z-J.z)-5,h=max(8-abs(d-f),0)/8;f=min(d,f)-h*h*2}
 j_.f=f;j_.y=sy/sw;j_.w=sp/sw;return j_}
const joint=(x,z)=>{const c=jh.get(floor(x/32)*4096+floor(z/32)+2048);j_.f=1e3;if(c)for(const J of c)if(x>J.b[0]&&x<J.b[1]&&z>J.b[2]&&z<J.b[3]&&meet(J,x,z).f<30)return j_;j_.f=1e3;return j_};
/* distance to the road, its height there, the way gone, the side (+ right of the way east) */
function road(x,z,full){const c=near.get(key(x,z));o_.d=1e3;if(!c)return o_;let b=1e9,bi=-1,w=0,wy=0;for(const i of c){const p=ALL[i],a=x-p[0],e=z-p[1],q=a*a+e*e;if(q<b){b=q;bi=i}if(full&&!isB(i)){const g=1/(q+30);const h=g*g*g;w+=h;wy+=h*p[2]}}
 const B=ALL[bi],E=ENDS[bi],j=E===2||E!==1&&(x-B[0])*B[3]+(z-B[1])*B[4]<0?bi-1:bi,p=ALL[j],q=ALL[j+1],ux=q[0]-p[0],uz=q[1]-p[1],l2=ux*ux+uz*uz||1,t=cl(((x-p[0])*ux+(z-p[1])*uz)/l2,0,1),X=p[0]+ux*t,Z=p[1]+uz*t;o_.d=hypot(x-X,z-Z);o_.y=mix(p[2],q[2],t);o_.w=WO[j];o_.x=X;o_.z=Z;o_.j=j;o_.i=j;o_.s=(j-WAYS[o_.w].o+t)*SP;o_.u=(ux*(z-Z)-uz*(x-X))/sqrt(l2);o_.yn=w?wy/w:o_.y;o_.a=0;if(o_.d<40){const m=joint(x,z);if(m.f<30){o_.a=1;o_.d=min(o_.d,max(0,m.f));if(m.f<9)o_.y=m.y}}return o_}
/* how much higher than its middle line the tar lies here */const clr=(x,z,w=6.6)=>{for(let n=0;n<30;n++){const f=joint(x,z).f;if(f>=w)break;const gx=joint(x+.3,z).f-joint(x-.3,z).f,gz=joint(x,z+.3).f-joint(x,z-.3).f,l=hypot(gx,gz)||1;x+=gx/l*.5;z+=gz/l*.5}return[x,z]},crown=(x,z)=>{const r=road(x,z);if(r.d>5.7*1.3)return 0;const p=ALL[r.j],c=prof(r.a?r.d:r.d/(p[6]||1));return max(-.03,c)+.012};
/* the wide shape: how high the road runs hereabouts and how far off it is, on a coarse net */
const GX=6300,GZ=-9500,GS=62,GW=193,GH=154,gA=new Float32Array(GW*GH),gD=new Float32Array(GW*GH),gM=new Float32Array(GW*GH);
{const L=[];ALL.forEach((p,i)=>{if((i<R.length?i%7===0&&p[0]>7500:(i-R.length)%11===0))L.push([p[0],p[1],p[2],i<R.length?1:0])});for(let i=0;i<RP.length;i+=5)if(RP[i][1]<-500&&RP[i][0]>6500)L.push([RP[i][0],RP[i][1],RP[i][2]+9,2]);for(const K of LAKE)if(K.k)for(const e of K.e)for(let a=0;a<6.28;a+=.35)L.push([e[0]+cos(a)*e[2]*.8,e[1]+sin(a)*e[3]*.8,K.y+6,2]);
 /* only what lies within two kilometres and a half has a say */const BS=620,bk=new Map();for(const p of L){const k=floor(p[0]/BS)*1000+floor(p[1]/BS);let c=bk.get(k);if(!c)bk.set(k,c=[]);c.push(p)}
 for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const x=GX+i*GS,z=GZ+j*GS;let w=0,y=0,d=9e6,dm=9e6;const a=floor(x/BS),b=floor(z/BS);for(let u=-3;u<=3;u++)for(let v=-3;v<=3;v++){const c=bk.get((a+u)*1000+b+v);if(c)for(const p of c){const q=(x-p[0])**2+(z-p[1])**2,t=1/(q+12000),g=t*sqrt(t);w+=g;y+=g*p[2];if(q<d&&p[3]<2)d=q;if(p[3]===1&&q<dm)dm=q}}gA[j*GW+i]=w?y/w:60;gD[j*GW+i]=sqrt(d);gM[j*GW+i]=sqrt(dm)}}
const bil=(g,x,z)=>{const u=cl((x-GX)/GS,0,GW-1.001),v=cl((z-GZ)/GS,0,GH-1.001),i=floor(u),j=floor(v),a=u-i,b=v-j,k=j*GW+i;return(g[k]*(1-a)+g[k+1]*a)*(1-b)+(g[k+GW]*(1-a)+g[k+GW+1]*a)*b};
const base=z=>z<-95?4:z<-66?4-(z+95)*2.4/29:z<0?-z*1.6/66:z<60?-z/30:max(-6,-2-(z-60)/60);
const rivX=z=>4700+34*sin(z/190)*sst((-z-170)/200);
/* the land without the road */
function wild(x,z){let h=base(z);const n=sst((x-6230)/230)*sst((-z-150)/130),W=sst((x-mix(7560,6420,sst((-z-2600)/1900)))/420)*sst((-z-mix(560,130,sst((x-11300)/900)))/280);
 if(n>0&&W<1){const a=rid(x/260+3.1,z/210)*34+vn(x/95,z/95)*18+vn(x/34,z/34)*5;h+=n*(1-W)*(a+6*sst((-z-300)/500))}
 if(W>0){const A=bil(gA,x,z),d=bil(gD,x,z),f=sst((d-24)/430),k=cl(A/190,.12,1.15);
  let q=A-128*k*f+(rid(x/560+z/2600+.37,z/1150+.71)-.36)*(44+118*k*sst(d/330))+(rid(x/250+7.3,z/330+x/900+2.1)-.36)*(34+40*k*sst(d/150))+(rid(x/112+3.3,z/126+z/700)-.36)*(13+17*k)+gn(x/47,z/47)*(6+5*k)+(vn(x/21+9,z/21)-.5)*3.4;
  q+=190*sst((d-900)/900)*rid(x/1500+.2,z/1300+.6);if(q<24)q=24+(q-24)*.42;if(q<5)q=5+(q-5)*.12;h=mix(h,q,W)}
 return h}
const PH=new Map(),PB=128;let phn=0;const padIn=()=>{for(;phn<PAD.length;phn++){const p=PAD[phn],r=p[2]*2.15;for(let a=floor((p[0]-r)/PB);a<=floor((p[0]+r)/PB);a++)for(let b=floor((p[1]-r)/PB);b<=floor((p[1]+r)/PB);b++){const k=a*4096+b+2048;let c=PH.get(k);if(!c)PH.set(k,c=[]);c.push(p)}}},pads=(x,z)=>PH.get(floor(x/PB)*4096+floor(z/PB)+2048)||NOP,NOP=[];
function H(x,z){const r=road(x,z,1),d=r.d,yn=r.yn,ry=r.y,br=d<90&&isB(r.i);let h=wild(x,z);const wet=river(x,z).e,wy=r_.y;
 if(wet<96&&z<-60)h=mix(wy+.5+max(0,wet)*.035,h,sst((wet-7)/88));
 const K=x>12000?lake(x,z):null;if(K){const L=K[0],y=L.y,e=K[1],o=max(L.x0-x,x-L.x1,L.z0-z,z-L.z1,0);if(e>.96)h=mix(mix(y+1.1,max(h,y+1.3),sst((e-.96)/(L.k?.6:1.7))),h,sst(o/(L.k?88:190)));else{const i_=L.k?max(0,gn(x/170+1.7,z/210+.4)-.10+.12*gn(x/60,z/60))*95*sst((.95-e)/.2):0;h=y+.8-7.5*sst((.97-e)/.13)+i_}}
 if(d<76&&!br&&z<-60)h=mix(yn,h,sst((d-8.300)/46));
 for(const p of pads(x,z)){const q=hypot(x-p[0],z-p[1]);if(q<p[2]*2.1)h=mix(p[3],h,sst((q/p[2]-.92)/1.1)*(d<76?sst((d-2)/12):1))}
 if(d<8.500&&!br&&z<-60)h=ry;
 if(wet<2&&z<-40&&(br||d>9.5))h=min(h,wy+.45-3.2*sst((2-wet)/11));
 if(x<5150){const e=abs(x-rivX(z))-215;if(e<16){const b=min(h,-1.6);h=b+(h-b)*sst(e/16)}}
 return h}
const deck=(x,z)=>{if(x>BR[0]-2&&x<BR[1]+2)return abs(z+118)<=5.6?road(x,z).y:-99;if(x<6500)return -99;const r=road(x,z);return r.d<=5.6&&(isB(r.i)||BRG[r.i+1]||BRG[max(0,r.i-1)])?r.y:-99},rail=(x,z)=>{if(x<6500)return x>BR[0]-1&&x<BR[1]+1&&abs(z+118)>4.95&&abs(z+118)<5.9;const r=road(x,z);return r.d>4.95&&r.d<5.9&&isB(r.i)&&r.i>=R.length};
/* how deep one would stand in a river or lake of the hills */const deep=(x,z,h)=>{if(x<5200)return 0;const r=river(x,z);if(r.e<0)return r.y-h;if(x>12000){const K=lake(x,z);if(K&&K[1]<1&&x>K[0].x0&&x<K[0].x1&&z>K[0].z0&&z<K[0].z1)return K[0].y-h}return 0};
const pad=(x,z,k=1)=>pads(x,z).some(p=>hypot(x-p[0],z-p[1])<p[2]*k);
/* where a car may not go: past the guard posts on the hill road */
const wall=(x,z)=>{if(z>-820&&x<11000||z>-330||x<7600&&z>-4300)return false;return road(x,z).d>7.300&&!pad(x,z,.93)};
/* ---- the skin of the land, in squares that are made when one comes near ---- */
const CH=256,LV=[48,16,8];const chunks=new Map();
function make(gl,i,j,l){const n=LV[l],s=CH/n,m=n+3,x0=i*CH,z0=j*CH,h=new Float32Array(m*m),e=new Uint8Array(m*m),dip=[[.34,5.6,8.4],[1.1,9,17],[2.6,18,42]][l];
 for(let b=0;b<m;b++)for(let a=0;a<m;a++){const x=x0+(a-1)*s,z=z0+(b-1)*s;let y=H(x,z);const r=road(x,z);if(r.d<dip[2]&&!isB(r.i)&&z<-60){const k=1-sst((r.d-dip[1])/(dip[2]-dip[1]));y=l?min(y,mix(y,r.y-dip[0],k)):y-dip[0]*k}h[b*m+a]=y;e[b*m+a]=r.d<90?255*(1-(1-sst((r.d-7)/19))*.95):pad(x,z,1.15)?90:255;if(x>6000){const w=river(x,z).e;let k=w<30?1-sst((w-3+8*(vn(x/17,z/17)-.5))/13):0;if(x>12000){const q=lake(x,z);if(q)k=max(k,1-sst((abs(h[b*m+a]-q[0].y)-.8)/2.6))}if(k>0)e[b*m+a]=min(e[b*m+a],255*(1-.92*k))}}
 const N=n+1,sk=[];for(let a=0;a<N;a++)sk.push([a,0],[a,n],[0,a],[n,a]);const V=N*N+sk.length*1,buf=new ArrayBuffer(V*28),f=new Float32Array(buf),u=new Uint8Array(buf);
 const put=(k,a,b,dy)=>{const q=(b+1)*m+a+1,nx=h[q-1]-h[q+1],nz=h[q-m]-h[q+m],L=hypot(nx,2*s,nz);f.set([x0+a*s,h[q]-dy,z0+b*s,nx/L,2*s/L,nz/L],k*7);u[k*28+24]=0;u[k*28+25]=e[q]};
 for(let b=0;b<N;b++)for(let a=0;a<N;a++)put(b*N+a,a,b,0);sk.forEach(([a,b],k)=>put(N*N+k,a,b,[1.5,7,22][l]));
 const I=[];for(let b=0;b<n;b++)for(let a=0;a<n;a++){const q=b*N+a;if((a+b)&1)I.push(q,q+N,q+1,q+1,q+N,q+N+1);else I.push(q,q+N,q+N+1,q,q+N+1,q+1)}
 for(let a=0;a<n;a++)for(let k=0;k<4;k++){const p=N*N+a*4+k,r=p+4,[a0,b0]=sk[a*4+k],[a1,b1]=sk[a*4+4+k],A=b0*N+a0,B=b1*N+a1;I.push(A,p,B,B,p,r)}
 const v=gl.createVertexArray();gl.bindVertexArray(v);const vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,buf,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,3,gl.FLOAT,false,28,12);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.UNSIGNED_BYTE,false,28,24);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);gl.bindVertexArray(null);let lo=1e9,hi=-1e9;for(const y of h){lo=min(lo,y);hi=max(hi,y)}return{v,vb,ib,n:I.length,lo:lo-8,hi,t:0}}
let tick=0;
function land(gl,eye,see,far,budget){tick++;const ci=floor(eye[0]/CH),cj=floor(eye[2]/CH),n=Math.ceil(far/CH),L=[];
 for(let i=ci-n;i<=ci+n;i++)for(let j=cj-n;j<=cj+n;j++){if(i*CH+CH<=X0||j>4||i>70||j<-38)continue;const u=max(i*CH-eye[0],0,eye[0]-i*CH-CH),v=max(j*CH-eye[2],0,eye[2]-j*CH-CH),d=hypot(u,v);if(d>far)continue;const cx=i*CH+CH/2,cz=j*CH+CH/2;if(d>10&&!see(cx,eye[1]*.5+60,cz,CH*.71+190))continue;L.push([d,i,j,d<150?0:d<700?1:2])}
 L.sort((a,b)=>a[0]-b[0]);const o=[];for(const[d,i,j,l]of L){const g=k=>chunks.get(i*4000+(j+100)*4+k);let c=g(l);if(!c&&budget>0){budget-=[1,.28,.1][l];c=make(gl,i,j,l);chunks.set(i*4000+(j+100)*4+l,c)}if(!c)c=g(l+1)||g(l+2)||g(l-1)||g(l-2);if(!c)continue;c.t=tick;o.push(c)}
 if(chunks.size>420)for(const[k,c]of chunks)if(tick-c.t>900){gl.deleteVertexArray(c.v);gl.deleteBuffer(c.vb);gl.deleteBuffer(c.ib);chunks.delete(k)}return o}
/* the road itself: a strip with a crown and falling edges; u across, v along */
function strip(gl,w){const W=WAYS[w];if(W.v)return W;const R=W.R,K=CU.length,f=new Float32Array(R.length*K*8),I=[];R.forEach((p,i)=>{const a=R[max(0,i-1)],b=R[min(R.length-1,i+1)],g=(b[2]-a[2])/(hypot(b[0]-a[0],b[1]-a[1])||1);/* under the one it joins */let lo=0;for(const J of JN)for(const a of J.A)if(a.w===w){const m=(i-a.i)*a.s;if(m>=0&&m<=a.L-1)lo=.6}CU.forEach(([u,y],k)=>{const L=hypot(1,g);f.set([p[0]-p[4]*u*p[6],p[2]+y+.012-lo,p[1]+p[3]*u*p[6],-g*p[3]/L,1/L,-g*p[4]/L,u+(W.pv?40:0),i*SP],(i*K+k)*8)});if(i<R.length-1)for(let k=0;k<K-1;k++){const q=i*K+k;I.push(q,q+K,q+1,q+1,q+K,q+K+1)}});
 const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,f,gl.STATIC_DRAW);for(const[l,n,o]of[[0,3,0],[2,3,12],[4,2,24]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,32,o)}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);gl.bindVertexArray(null);W.v=v;return W}
WAYS.forEach(W=>{W.b=[1e9,-1e9,1e9,-1e9];for(const p of W.R){W.b[0]=min(W.b[0],p[0]);W.b[1]=max(W.b[1],p[0]);W.b[2]=min(W.b[2],p[1]);W.b[3]=max(W.b[3],p[1])}});
/* pieces of the strips that lie within reach: [strip, first, how many] */
const JQ=[];function joints(gl,x,z,far){const o=[];for(const J of JN){if(hypot(J.x-x,J.z-z)>far+60)continue;if(!J.v){const S=1.1,nx=Math.ceil((J.b[1]-J.b[0])/S),nz=Math.ceil((J.b[3]-J.b[2])/S),id=new Int32Array((nx+1)*(nz+1)).fill(-1),F=[],I=[],G=new Float32Array((nx+1)*(nz+1)*3);for(let b=0;b<=nz;b++)for(let a=0;a<=nx;a++){const m=meet(J,J.b[0]+a*S,J.b[2]+b*S);G.set([m.f,m.y,m.w],(b*(nx+1)+a)*3)}
  const vt=(a,b)=>{const q=b*(nx+1)+a;if(id[q]>=0)return id[q];let X=J.b[0]+a*S,Z=J.b[2]+b*S;const g=(u,v)=>{const k=((min(nz,max(0,b+v)))*(nx+1)+min(nx,max(0,a+u)))*3;return G[k]>900?G[q*3+1]:G[k+1]},dx=(g(1,0)-g(-1,0))/(2*S),dz=(g(0,1)-g(0,-1))/(2*S),L=hypot(1,dx,dz);let f=G[q*3],Y=G[q*3+1],pw=G[q*3+2];/* the rims run smooth: points near them are put right on them */const T_=f>4.45?4.9:0;if(T_&&f<900){for(let n=0;n<4;n++){const e=.15,f0=meet(J,X,Z).f,gx=(meet(J,X+e,Z).f-f0)/e,gz=(meet(J,X,Z+e).f-f0)/e,g2=gx*gx+gz*gz;if(f0>900||g2<.05||abs(gx)>9||abs(gz)>9)break;const k=cl((T_-f0)/g2,-1.4,1.4);X+=gx*k;Z+=gz*k}const m=meet(J,X,Z);if(m.f<900){f=m.f;Y=m.y;pw=m.w}else{X=J.b[0]+a*S;Z=J.b[2]+b*S}}
  F.push(X,Y+prof(max(0,f))+.018,Z,-dx/L,1/L,-dz/L,80+min(9,max(.32,f)),pw);return id[q]=F.length/8-1};
  for(let b=0;b<nz;b++)for(let a=0;a<nx;a++){const q=[b*(nx+1)+a,b*(nx+1)+a+1,(b+1)*(nx+1)+a,(b+1)*(nx+1)+a+1].map(k=>G[k*3]);if(Math.max(...q)>900||Math.min(...q)>4.45)continue;const A=vt(a,b),B=vt(a+1,b),C=vt(a,b+1),D=vt(a+1,b+1);I.push(A,C,B,B,C,D)}
  /* the falling rim, drawn out from the edge */{const E=new Map(),rim=new Map(),k_=(a,b)=>a<b?a*1e5+b:b*1e5+a;for(let i=0;i<I.length;i+=3)for(let e=0;e<3;e++){const a=I[i+e],b=I[i+(e+1)%3],k=k_(a,b);E.set(k,E.has(k)?0:[a,b])}const ed=i=>{if(rim.has(i))return rim.get(i);const X=F[i*8],Z=F[i*8+2],e=.2,f=meet(J,X,Z).f,gx=meet(J,X+e,Z).f-f,gz=meet(J,X,Z+e).f-f,l=hypot(gx,gz);let r=-1;if(f>4.6&&f<900&&l>1e-4&&l<3){const x=X+gx/l*.85,z=Z+gz/l*.85;r=F.length/8;F.push(x,F[i*8+1]-1.02,z,F[i*8+3],F[i*8+4],F[i*8+5],85.7,F[i*8+7])}rim.set(i,r);return r};for(const q of E.values())if(q){const[a,b]=q,c=ed(a),d=ed(b);if(c>=0&&d>=0)I.push(b,a,d,d,a,c)}}
  const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(F),gl.STATIC_DRAW);for(const[l,n,o]of[[0,3,0],[2,3,12],[4,2,24]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,32,o)}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);gl.bindVertexArray(null);J.v=v;J.n=I.length}o.push([J.v,0,J.n])}return o}
function pieces(gl,x,z,far){const o=joints(gl,x,z,far),st=20,KK=(CU.length-1)*6;for(let w=0;w<WAYS.length;w++){const W=WAYS[w],R=W.R;if(max(W.b[0]-x,x-W.b[1],W.b[2]-z,z-W.b[3])>far)continue;let a=-1;const put=(a,b)=>o.push([strip(gl,w).v,a*KK*2,(b-a)*KK]);for(let i=0;i<R.length-1;i+=st){const p=R[min(i+10,R.length-1)],n=hypot(p[0]-x,p[1]-z)<far;if(n&&a<0)a=i;if(!n&&a>=0){put(a,i);a=-1}}if(a>=0)put(a,R.length-1)}return o}
/* ---- what stands there: name -> rows of 14 numbers' worth (place, turn, size, tint) ---- */
function plant(HAVE){let q=4711;const r=()=>(q=(q*16807)%2147483647)/2147483647,O={},add=(n,x,y,z,h=0,s=1,ca=[170,170,170],cb=[170,170,170],p=0)=>{if(HAVE(n))(O[n]=O[n]||[]).push([x,y,z,h,s,ca,cb,p])};
 const tone=()=>{const a=.80+r()*.34,b=r();return[170*a*(1+.10*b),170*a,170*a*(.84+.14*r())].map(v=>min(255,v|0))};
 const pick=L=>L[floor(r()*L.length)],on=(n,x,z,h,s,c,b)=>add(n,x,H(x,z)-.06,z,h,s,c||tone(),b);
 /* forest over the hills: thick by the road, thinner where nobody looks closely */
 const T0=['gorj0','gorj1','rain0','rain1','rain2','mango0','mango1','mango2','gorj0','bamb0','bamb1'],slope=(x,z)=>hypot(H(x+3,z)-H(x-3,z),H(x,z+3)-H(x,z-3))/6;
 for(let j=-6000;j<-600;j+=11)for(let i=7560;i<11000;i+=11){const x=i+r()*11,z=j+r()*11,k=r(),d=bil(gM,x,z);if(d>240)continue;const e=road(x,z).d;if(e<10.500||k>(d<46?.92:d<110?.42:.22)||pad(x,z,1.12))continue;if(slope(x,z)>1.15)continue;if(z>-690&&x<7900)continue;const jum=vn(x/120+5,z/120)>.70&&d>30;if(jum&&r()<.8){if(r()<.5)on('banana',x,z,r()*6,1+r()*.4);continue}on(pick(T0),x,z,r()*6.283,.78+r()*.55)}
 for(let i=0;i<R.length;i+=1){const p=R[i];if(p[1]>-640)continue;for(const s of[-1,1])for(let k=0;k<4;k++){const u=s*(8.300+r()*(k<2?3:11)),x=p[0]-p[4]*u+(r()-.5)*4,z=p[1]+p[3]*u+(r()-.5)*4;if(road(x,z).d<(k<2?7.600:8.800)||pad(x,z))continue;const n=r();on(n<.30?'fern0':n<.52?'fern1':n<.72?'gras2':n<.86?'sh_green':n<.95?'banana':'sh_gold',x,z,r()*6,n<.52?1.1+r()*1.1:.8+r()*.6)}}
 /* Himchari: the wooded slopes above the shore road */
 for(let j=-520;j<-132;j+=13)for(let i=6330;i<7900;i+=13){const x=i+r()*13,z=j+r()*13;if(r()>(z>-300?.62:.30)||road(x,z).d<13||slope(x,z)>1.2)continue;on(pick(['rain0','rain1','mango0','mango2','gorj0','bamb0','jhau1','palm0']),x,z,r()*6.283,.8+r()*.45)}
 for(let i=0;i<460;i++){const x=6300+r()*1500,z=-132-r()*26;if(road(x,z).d<9)continue;on(pick(['fern0','gras2','sh_green','banana','sh_pink']),x,z,r()*6,.9+r()*.6)}
 /* the shore: casuarinas and palms on the seaward side, parasols on the sand */
 for(let x=4080;x<7700;x+=7.500){if(x>4430&&x<4975)continue;for(let k=0;k<2;k++)if(r()<.62)on(pick(['jhau0','jhau1','jhau2','jhau0','palm1']),x+r()*6,-102+k*10+r()*7,r()*6,.8+r()*.4)}
 for(let x=5330;x<6130;x+=9.500)for(let k=0;k<2;k++)if(r()<.7){const z=-34-k*9;on('umbrella',x+r()*2,z,r()*6,1,pick([[200,52,40],[230,180,40],[40,110,180],[60,150,90]]));on('lounger',x+1.3,z+.6,PI/2+(r()-.5)*.2,1);on('lounger',x-1.1,z+.6,PI/2+(r()-.5)*.2,1)}
 /* Cox's Bazar: hotels in two rows behind the road, stalls before them */
 const HO=['hot0','high1','hot2','high3','hot1','high0','hot3','high2'],CO=[[200,186,160],[186,196,204],[206,176,140],[178,200,186],[210,204,196]];let k=0;for(let x=5230;x<6200;x+=46){if(abs(x-5700)<30)continue;add(HO[k%8],x,4,-172-6*r(),0,1,pick(CO),pick(CO));if(k%2)add(HO[(k*3+2)%8],x+18,4,-246-8*r(),0,1,pick(CO),pick(CO));k++}
 for(let x=5215;x<6210;x+=8.500)if(abs(x-5700)>16&&r()<.74)add('tshop'+floor(r()*12),x,4,-136,0,1,pick(CO),pick(CO));
 for(let x=4990;x<6230;x+=38){add('lamp_solar',x,4,-128.500,0,1);if(x%3)on('palm'+floor(r()*3),x+19,-128,r()*6,.9)}
 for(let i=0;i<120;i++){const x=4990+r()*1240,z=-300-r()*420;add(pick(['nh0','nh1','nh3','hs2','nh2']),x,4,z,(floor(r()*4))*PI/2,1,pick(CO),pick(CO));on(pick(['mango0','rain1','palm1','banana']),x+13+r()*4,z+r()*8,r()*6)}
 for(let i=0;i<9;i++)add('samp',5300+i*86+r()*30,base(-20)-.02,-19-r()*8,.3+r()*.7,1,pick([[190,60,44],[40,90,150],[210,160,40],[50,130,90]]),[190,170,130]);
 add('wat',4700,.10,-1600,0,1,undefined,undefined,'river');
 for(let x=BR[0];x<BR[1]-1;x+=20){const a=road(x,-118).y,b=road(x+20,-118).y;add('cbr',x+10,(a+b)/2-.09,-118,PI/2,1,undefined,undefined,-Math.asin((b-a)/20))}
 /* guard posts on the outer side of the hill road, stones every kilometre, signs before the bends */
 for(let i=0;i<R.length-1;i++){const p=R[i];if(p[1]>-800)continue;for(const s of[-1,1]){const at=u=>[p[0]-p[4]*u*s,p[1]+p[3]*u*s],[x,z]=at(6.300*p[6]),[a,b]=at(24);if(road(x,z).d<6||pad(x,z,1.02))continue;if(H(a,b)<p[2]-2.6){const k=(i+(s>0?37:0))%86;if(abs(p[5])>.022)add('gwal',x,p[2]-.05,z,atan2(-p[4],p[3]),1,undefined,undefined,['x',Math.atan2(R[i+1][2]-R[max(0,i-1)][2],SP*2)]);else if(k<30)add('bfen',x,p[2]-.22,z,atan2(-p[4],p[3]),1,undefined,undefined,['x',Math.atan2(R[i+1][2]-R[max(0,i-1)][2],SP*2)]);else if(k%4===1)add('mpost',x,H(x,z)-.02,z,0,1)}}}
 /* bare rock where the road is cut into the slope */
 for(let i=3;i<R.length-3;i+=1){const p=R[i];if(p[1]>-860)continue;for(const s of[-1,1]){const at=u=>[p[0]-p[4]*u*s,p[1]+p[3]*u*s],[a,b]=at(23);if(H(a,b)<p[2]+2.6||vn(i/9+s*40,3.7)<.47||r()<.38)continue;const u=9.6+r()*3.2,[x,z]=at(u);if(road(x,z).d<9||pad(x,z,1.05))continue;const n=r(),sc=.75+r()*.65;add(n<.5?'rock0':n<.82?'rock1':'rock2',x,H(x,z)-.35*sc,z,atan2(-p[4],p[3])+(r()-.5)*.7+(r()<.5?PI:0),sc);if(r()<.7){const[e,f]=at(8.500+r());add('rock2',e,H(e,f)-.12,f,r()*6.283,.5+r()*.6)}}}
 for(let i=250;i<R.length;i+=250){const p=R[i],u=6.900;if(!isB(i))add('kms',p[0]+p[4]*u,p[2],p[1]-p[3]*u,atan2(-p[3],-p[4]),1)}
 for(let i=30,l=-99;i<R.length-30;i++){const p=R[i];if(p[1]>-700||i-l<70||abs(R[i+14][5])<.018)continue;l=i;if(JN.some(J=>hypot(J.x-p[0],J.z-p[1])<34))continue;add('zwar',p[0]+p[4]*6.700,p[2],p[1]-p[3]*6.700,atan2(-p[3],-p[4]),1)}
 /* the places */
 for(const p of PLACES)if(p.b&&HAVE('zh_'+p.k)){const[x,z]=clr(p.b[0],p.b[1],7.4),h=p.b[2];add('zh_'+p.k,x,H(x,z),z,h,1)}
 const hut=(x,z,h,s=1)=>on('mhut',x,z,h,s,[190,170,140]);
 for(let i=0;i<9;i++){const a=i*.62+.4,p=PAD[0];hut(p[0]-34+(i%5)*17,p[1]-30-(i>4?18:0),0);}for(let i=0;i<6;i++)add('tshop'+(i*2%12),7950+i*8.500,9,-706,0,1,pick(CO),pick(CO));
 for(const p of PAD.slice(1,5)){add('hview',p[0]-p[2]*.45,p[3],p[1]-p[2]*.38,0,1);for(let a=0;a<6.283;a+=3/p[2]){const x=p[0]+cos(a)*p[2]*.95,z=p[1]+sin(a)*p[2]*.95;if(road(x,z).d>8&&H(p[0]+cos(a)*p[2]*1.7,p[1]+sin(a)*p[2]*1.7)<p[3]-2)add('gwal',x,p[3]-.05,z,atan2(-cos(a),-sin(a)),1)}for(let i=0;i<4;i++)add('bench',p[0]-6+i*4,p[3],p[1]-p[2]*.72,PI,1)}
 for(let i=0;i<4;i++){const p=PAD[4];hut(p[0]-20-(i%2)*13,p[1]+8+floor(i/2)*14,-PI/2)}for(let i=0;i<3;i++){const p=PAD[3];hut(p[0]+22,p[1]-12+i*13,-PI/2)}
 for(let i=0;i<R.length;i+=90){const p=R[i];if(p[1]>-900||r()<.35)continue;const s=r()<.5?-1:1;for(let k=0;k<3;k++){const u=s*(17+r()*5+k*4),x=p[0]-p[4]*u+p[3]*(k*11-11),z=p[1]+p[3]*u+p[4]*(k*11-11);if(road(x,z).d>13&&slope(x,z)<.55)hut(x,z,atan2(p[4]*s,-p[3]*s),.95)}}
 add('wfal',8908,H(8908,-2262),-2262,0,1);works(add);
 return O}
/* ---- places along the new roads: key, name, a point of the road near it, side, size of the level ground, what it is ---- */
const SP_=[['than','থানচি বাজার',10960,-5200,1,52,'t','সাঙ্গু নদীর পাড়ের বাজার','এখান থেকে সেতু পার হয়ে রেমাক্রি, আর পশ্চিমে ডিম পাহাড়ের খাড়া রাস্তা।'],
['dimp','ডিম পাহাড়',9920,-6240,1,30,'v','দেশের সবচেয়ে উঁচু রাস্তাগুলোর একটা','থানচি আর আলীকদমের মাঝের চূড়া। দুই দিকেই খাড়া ঢাল, ব্রেক দেখে চালান।'],
['alik','আলীকদম',8800,-6950,1,56,'t','মাতামুহুরী নদীর পাড়ের বাজার','চার দিকে চার রাস্তা: থানচি, লামা, পোয়ামুহুরী আর নাইক্ষ্যংছড়ি।'],
['lamab','লামা বাজার',8050,-6150,1,48,'t','নদী আর পাহাড়ে ঘেরা','সামনে মিরিঞ্জার খাড়া চড়াই।'],
['miri','মিরিঞ্জা পাহাড়',7700,-5500,-1,30,'v','মেঘ দেখার জায়গা','এখান থেকে নিচে মাতামুহুরী নদী দেখা যায়।'],
['chok','চকরিয়া',7150,-4500,1,52,'t','পাহাড় শেষ, সমতল শুরু','সোজা দক্ষিণে গেলে আবার কক্সবাজারের রাস্তা।'],
['rumab','রুমা বাজার',11560,-3200,1,50,'t','সাঙ্গু নদীর পাড়ে','বগালেক আর কেওক্রাডং যাওয়ার শেষ বাজার।'],
['boga','বগালেক',12522,-3482,1,16,'l','পাহাড়ের মাথায় নীল লেক','চারদিকে পাহাড়, মাঝখানে শান্ত পানি।'],
['keok','কেওক্রাডং',13250,-4000,1,40,'v','মেঘের উপরের চূড়া','চারদিকে যতদূর চোখ যায় শুধু পাহাড়।'],
['rowab','রোয়াংছড়ি বাজার',11250,-1150,-1,46,'t','পাহাড়ি ছোট শহর','দক্ষিণে রুমা, পুবে রাজস্থলী ও কাপ্তাই।'],
['remab','রেমাক্রি',12420,-6540,1,34,'p','সাঙ্গুর পাথুরে পাড়','নদীতে পাথর আর ছোট ছোট জলপ্রপাত।'],
['likr','লিক্রি সীমান্ত',13300,-6500,1,32,'b','সীমান্ত সড়ক','পাহাড়ের পিঠ বেয়ে সীমান্তের রাস্তা।'],
['poamu','পোয়ামুহুরী',10500,-8200,1,34,'p','দুর্গম পাহাড়ি পাড়া','এখান থেকে সীমান্ত সড়ক পুব দিকে উঠেছে।'],
['naikh','নাইক্ষ্যংছড়ি',7450,-8250,1,44,'t','পাহাড় আর রাবার বাগান','ঘুমধুম সীমান্ত আর বেশি দূরে নয়।'],
['ghum','ঘুমধুম সীমান্ত',6640,-8670,1,34,'b','সীমান্ত সড়কের এক মাথা','এখান থেকে সীমান্ত সড়কের শুরু।'],
['rajsb','রাজস্থলী',12900,-900,-1,38,'p','ছোট পাহাড়ি বাজার','সামনে কাপ্তাই লেক।'],
['kapt','কাপ্তাই',13800,-620,-1,44,'t','লেক আর কর্ণফুলী নদী','পাহাড়ের মাঝে বড় লেক, নিচে কর্ণফুলী।'],
['ranga','রাঙ্গামাটি',15560,-1020,-1,52,'r','লেকের শহর','ঝুলন্ত সেতু, লেকের পানি আর ছোট ছোট দ্বীপ।'],
['maha','মহালছড়ি',16130,-2200,1,38,'p','চেঙ্গী নদীর পাশে','সামনে খাগড়াছড়ি।'],
['khag','খাগড়াছড়ি',16300,-3000,1,60,'t','উত্তরের পাহাড়ি শহর','পশ্চিমে আলুটিলা, উত্তরে সাজেক।'],
['alut','আলুটিলা',15950,-3250,1,30,'v','শহর দেখার চূড়া','এখান থেকে পুরো খাগড়াছড়ি দেখা যায়।'],
['ramga','রামগড়',14460,-3895,1,42,'b','সীমান্ত শহর','সীমান্ত সড়কের উত্তরের মাথা।'],
['digh','দীঘিনালা',16600,-3800,1,48,'t','সাজেকের পথে বড় বাজার','সাজেক যাওয়ার আগে তেল নিয়ে নিন।'],
['bagh','বাঘাইহাট',16840,-4640,1,34,'p','কাসালং নদীর সেতু','এর পরেই সাজেকের খাড়া চড়াই।'],
['saje','সাজেক ভ্যালি',17350,-6250,-1,54,'s','মেঘের রাজ্য','লাল-নীল ছাদের কটেজ, নিচে মেঘের সাগর।'],
['kong','কংলাক পাহাড়',17330,-6590,-1,26,'v','সাজেকের সবচেয়ে উঁচু চূড়া','এখান থেকে সীমান্ত সড়ক শুরু।'],
['theg','ঠেগামুখ',15500,-7000,1,34,'b','সীমান্তের পাড়া','রাস্তা এখানে নেমে আবার উঠেছে।'],
['dumd','দুমদুমিয়া',14200,-6200,1,34,'p','দুর্গম সীমান্ত সড়ক','ঢেউয়ের মতো উঠানামা রাস্তা।']];
const HP=[],COL={t:'#965a1e',v:'#0a5a96',l:'#0f7f8c',p:'#4c8c1e',b:'#96281e',r:'#0a6e8c',s:'#5a3c8c'};
const nearPt=(x,z)=>{let b=0,d=1e12;for(let i=R.length;i<ALL.length;i++){const q=(ALL[i][0]-x)**2+(ALL[i][1]-z)**2;if(q<d&&!isB(i)){d=q;b=i}}return b};
for(const[k,n,x,z,sd,r,t,s,i]of SP_){const g=nearPt(x,z),p=ALL[g];let pad=null;if(r){const u=sd*(r*.80+2);pad=[p[0]-p[4]*u,p[1]+p[3]*u,r,p[2]];PAD.push(pad)}const v=sd*6.8,q={k,n,x:p[0]-p[4]*v,z:p[1]+p[3]*v,s,i,c:COL[t],nw:1};let m=g+(ENDS[g]===2?-9:9);if(WO[m]!==WO[g])m=g;const e=ALL[m];q.b=[e[0]-e[4]*-sd*8.9,e[1]+e[3]*-sd*8.9,atan2(-e[3],-e[4])];HP.push({...q,t,g,sd,r,pad,p})}
for(const W of WAYS)W.pv=W.o>0&&!['keok','rema','rowr'].includes(W.k)?1:0;
/* level ground for fuel pumps, a little way out of the towns: x, z, which way it looks */
const PMP=[];for(const[k,dm]of[['than',-34],['alik',36],['chok',34],['rumab',30],['rowab',-34],['naikh',-32],['kapt',36],['khag',-40],['digh',34],['saje',-46],['likr',34]]){const o=HP.find(p=>p.k===k);for(const s of[1,-1]){const g=o.g+dm*s,p=ALL[g];if(!p||WO[g]!==WO[o.g]||isB(g)||abs(p[5])>.02)continue;let ok=0;for(const sd of[o.sd,-o.sd]){const at=u=>[p[0]-p[4]*u*sd,p[1]+p[3]*u*sd],[a,b]=at(14),[c,d]=at(24);if(road(c,d).d<20||river(c,d).e<14||PAD.some(q=>hypot(q[0]-a,q[1]-b)<q[2]+17))continue;PAD.push([a,b,17,p[2]]);PMP.push([a,b,atan2(p[4]*sd,-p[3]*sd)]);ok=1;break}if(ok)break}}
/* a hospital and a yard for recovered cars at four of the towns: x, z, which way it looks, kind, town. The road runs 24 m before the middle */
const SIT=[];for(const k of['rowab','khag','chok'])for(const t of['h','y']){const o=HP.find(p=>p.k===k);if(!o)continue;let done=0;for(let dm=26;dm<230&&!done;dm+=2)for(const s of[1,-1]){const g=o.g+dm*s,p=ALL[g];if(!p||WO[g]!==WO[o.g]||isB(g))continue;let bend=0;for(let m=-9;m<=9;m++){const q=ALL[g+m];if(!q||WO[g+m]!==WO[g]||isB(g+m)||hypot(q[0]-p[0]-p[3]*m*3,q[1]-p[1]-p[4]*m*3)>abs(m)*1.1+.5||abs(q[2]-p[2])>abs(m)*.30+.3)bend=1}if(bend)continue;for(const sd of[o.sd,-o.sd]){const at=u=>[p[0]-p[4]*u*sd,p[1]+p[3]*u*sd],[a,b]=at(24),[c,d]=at(50);if(road(c,d).d<40||river(a,b).e<44||river(c,d).e<34||PAD.some(q=>hypot(q[0]-a,q[1]-b)<q[2]+44))continue;{const K=lake(a,b);if(K&&K[1]<1.6)continue}PAD.push([a,b,36,p[2]]);SIT.push([a,b,atan2(p[4]*sd,-p[3]*sd),t,k,p[2]]);done=1;break}if(done)break}}
/* the hanging bridge of Rangamati goes from the shore to an island of its own */
const JH=(()=>{const o=HP.find(p=>p.k==='ranga'),a=o.pad,dx=14900-a[0],dz=-1230-a[1],l=hypot(dx,dz),u=dx/l,v=dz/l;let t=30;while(t<l){const K=lake(a[0]+u*t,a[1]+v*t);if(K&&K[1]<.93)break;t+=3}t-=6;const at=t=>[a[0]+u*t,a[1]+v*t];PAD.push([...at(t-7),11,38.2],[...at(t+105),16,38.2]);return[...at(t+49),atan2(u,v)]})();
padIn();
/* ---- water, bridges and the bigger things of the new roads: always there ---- */
function works(add){
 for(const V of RIV)for(let i=0;i<V.R.length-1;i++){const a=V.R[i],b=V.R[i+1],l=hypot(b[0]-a[0],b[1]-a[1])||1;add('wat',(a[0]+b[0])/2,(a[2]+b[2])/2,(a[1]+b[1])/2,atan2(b[0]-a[0],b[1]-a[1]),1,undefined,undefined,['r',(a[3]+b[3])+9,l+(abs(a[2]-b[2])>.05?.6:7),-Math.asin((b[2]-a[2])/l)])}
 {let q=77;const r=()=>(q=(q*16807)%2147483647)/2147483647;for(const V of RIV)for(let i=20;i<V.R.length-3;i+=34){const a=V.R[i],b=V.R[i+1];if(a[3]<14||a[2]<2||abs(a[2]-b[2])>.05||road(a[0],a[1]).d<26)continue;add(r()<.6?'dinghy':'sboat',a[0]+(b[1]-a[1])/14*(r()-.5)*a[3],a[2]-.02,a[1]-(b[0]-a[0])/14*(r()-.5)*a[3],atan2(b[0]-a[0],b[1]-a[1])+(r()-.5)*.5,1)}const L=LAKE[0];for(let i=0;i<40;i++){const x=L.x0+r()*(L.x1-L.x0),z=L.z0+r()*(L.z1-L.z0),K=lake(x,z);if(K&&K[1]<.85&&H(x,z)<L.y-2.5&&H(x+8,z)<L.y-2&&H(x,z+8)<L.y-2)add(r()<.7?'dinghy':'sboat',x,L.y-.02,z,r()*6.283,1)}}
 for(const L of LAKE)add('wat',(L.x0+L.x1)/2,L.y,(L.z0+L.z1)/2,0,1,undefined,undefined,['w',L.x1-L.x0+(L.k?0:-10),L.z1-L.z0+(L.k?0:-6)]);
 for(let i=R.length;i<ALL.length;i++)if(BRG[i]&&!BRG[i-1]){let j=i;while(BRG[j+1])j++;const n=Math.ceil((j-i+4)/5),st=(j-i+4)/n;for(let q=0;q<n;q++){const u=i-2+q*st,A=ALL[Math.round(u)],B=ALL[Math.round(u+st)],l=hypot(B[0]-A[0],B[1]-A[1]);add('cbr',(A[0]+B[0])/2,(A[2]+B[2])/2-.09,(A[1]+B[1])/2,atan2(B[0]-A[0],B[1]-A[1]),1,undefined,undefined,-Math.asin((B[2]-A[2])/l))}i=j}}
/* ---- everything smaller is planted square by square, when one comes near. A generator: it stops now and then so that the picture never stalls ---- */
const SS=256,SQ=new Map(),FE=new Map(),skey=(i,j)=>i*1000+j+100;for(let i=R.length;i<ALL.length;i++){const k=skey(floor(ALL[i][0]/SS),floor(ALL[i][1]/SS));let c=SQ.get(k);if(!c)SQ.set(k,c=[]);c.push(i)}
let fe=0;function features(){if(fe)return;fe=1;let q=815;const r=()=>(q=(q*16807)%2147483647)/2147483647,pick=L=>L[floor(r()*L.length)],put=(n,x,z,h,s=1,a,b,y)=>{if(y===undefined){const r=river(x,z);if(r.e<3&&!/^(gwal|lamp)/.test(n))return;if(x>12000){const K=lake(x,z);if(K&&K[1]<1.12)return}}const k=skey(floor(x/SS),floor(z/SS));let c=FE.get(k);if(!c)FE.set(k,c=[]);c.push([n,x,z,h,s,a,b,y])};
 const CO=[[206,196,170],[190,176,142],[176,186,186],[216,182,144],[196,200,170],[222,212,190],[160,186,196]],RF=[[170,60,44],[44,96,150],[52,128,84],[196,140,40],[150,64,110]];
 for(const o of HP){const{p,sd,r:rd,t,g,pad}=o,at=(v,u)=>{const j=cl(g+Math.round(v/SP),WAYS[WO[g]].o,WAYS[WO[g]].o+WAYS[WO[g]].R.length-1),e=ALL[j];return[e[0]-e[4]*sd*u,e[1]+e[3]*sd*u,atan2(e[4]*sd,-e[3]*sd)]},ok=(x,z,m)=>road(x,z).d>m&&(!pad||hypot(x-pad[0],z-pad[1])<rd*1.02);
  if(t==='t'||t==='r'){for(let v=-rd*.82,k=0;v<rd*.82;v+=8.5,k++){const[x,z,h]=at(v,13.6);if(ok(x,z,11.5))put('tshop'+floor(r()*12),x,z,h,1,pick(CO),pick(CO))}for(let v=-rd*.6;v<rd*.6;v+=17){const[x,z,h]=at(v+r()*3,30);if(ok(x,z,20))put(pick(['nh0','nh1','nh3','hs2','nh2']),x,z,h,1,pick(CO),pick(CO))}for(let v=-rd*.5;v<rd*.5;v+=15){const[x,z,h]=at(v+r()*4,rd*.82+10);if(ok(x,z,26))put(r()<.5?'mhut':'hs2',x,z,h,1,pick(CO),pick(CO))}for(let v=-rd*.8;v<=rd*.8;v+=rd*.8){const[x,z,h]=at(v,8.6);{const q=clr(x,z);put('lamp_solar',q[0],q[1],h,1)}}for(let i=0;i<9;i++){const[x,z]=at((r()-.5)*rd*1.7,21+r()*rd);if(ok(x,z,18))put(pick(['mango0','mango2','jack0','krish0','jaru0','palm1','badam0']),x,z,r()*6,.8+r()*.3)}}
  if(t==='v'||t==='l'||t==='s'){const c=pad||[p[0]-p[4]*sd*-18,p[1]+p[3]*sd*-18,14,p[2]];put('hview',c[0]-p[3]*rd*.3,c[1]-p[4]*rd*.3,0,1);for(let i=0;i<3;i++){const[x,z,h]=at(-6+i*6,rd*.62+3);if(ok(x,z,9))put('bench',x,z,h+PI,1)}if(pad)for(let a=0;a<6.283;a+=3.6/rd){const x=pad[0]+cos(a)*rd*.95,z=pad[1]+sin(a)*rd*.95;if(road(x,z).d>8.5&&H(pad[0]+cos(a)*rd*1.7,pad[1]+sin(a)*rd*1.7)<pad[3]-2)put('gwal',x,z,atan2(-cos(a),-sin(a)),1,undefined,undefined,pad[3]-.05)}for(let i=0;i<2;i++){const[x,z,h]=at(-rd*.55+i*9,13.6);if(ok(x,z,11.5))put('tshop'+floor(r()*12),x,z,h,1,pick(CO),pick(CO))}}
  if(t==='s'){for(let v=-rd*.8,k=0;v<rd*.85;v+=12,k++)for(const u of[15.5,33,51]){const[x,z,h]=at(v+(u===33?6:0),u);if(ok(x,z,12))put('sajc',x,z,h,1,RF[(k+u|0)%5],pick(CO))}}
  if(t==='p'||t==='b'){for(let v=-rd*.7,k=0;v<rd*.75;v+=14,k++)for(const u of[17,34]){const[x,z,h]=at(v+(u>20?7:0),u);if(ok(x,z,13)&&r()<.9)put('mhut',x,z,h+(r()-.5)*.4,1,[190,170,140])}for(let i=0;i<2;i++){const[x,z,h]=at(-rd*.5+i*9,12.6);if(ok(x,z,11))put('tshop'+floor(r()*12),x,z,h,1,pick(CO),pick(CO))}}
  if(t==='b'){const[x,z,h]=at(rd*.55,rd*.55+8);put('bgbp',x,z,h,1)}
  if(t==='r')put('jhul',JH[0],JH[1],JH[2],1,undefined,undefined,38.35)}
 /* here and there a few stilt houses above the road */
 for(let i=R.length+60;i<ALL.length;i+=84){const p=ALL[i];if(isB(i)||r()<.3||pad(p[0],p[1],1.6))continue;const s=r()<.5?-1:1;for(let k=0;k<3;k++){const u=s*(17+r()*6+k*4),x=p[0]-p[4]*u+p[3]*(k*12-12),z=p[1]+p[3]*u+p[4]*(k*12-12);if(road(x,z).d>13.5&&river(x,z).e>14&&hypot(H(x+3,z)-H(x-3,z),H(x,z+3)-H(x,z-3))/6<.5)put('mhut',x,z,atan2(p[4]*s,-p[3]*s),.95,[190,170,140])}}}
function*sector(i,j,HAVE){features();let q=(i*73856093^j*19349663)&0x7fffffff||77;q%=2147483646;q+=1;const r=()=>(q=(q*16807)%2147483647)/2147483647;r();r();const O={},add=(n,x,y,z,h=0,s=1,ca=[170,170,170],cb=[170,170,170],p=0)=>{if(HAVE(n))(O[n]=O[n]||[]).push([x,y,z,h,s,ca,cb,p])};
 const tone=()=>{const a=.80+r()*.34,b=r();return[170*a*(1+.10*b),170*a,170*a*(.84+.14*r())].map(v=>min(255,v|0))},pick=L=>L[floor(r()*L.length)],on=(n,x,z,h,s,c,b)=>add(n,x,H(x,z)-.06,z,h,s,c||tone(),b);
 const F=FE.get(skey(i,j))||[],X0_=i*SS,Z0_=j*SS;for(const[n,x,z,h,s,a,b,y]of F)add(n,x,y??H(x,z)-(n==='mhut'||n[0]==='n'||n[0]==='t'?.05:.04),z,h,s,a,b);let NF=[];for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)NF=NF.concat(FE.get(skey(i+u,j+v))||[]);NF=NF.filter(f=>!/^(bench|gwal|lamp)/.test(f[0]));const clear=(x,z,m)=>!NF.some(f=>abs(f[1]-x)<m&&abs(f[2]-z)<m);
 const zn=vn(X0_/900+3.3,Z0_/900+1.7),TB=['bamb0','bamb1','bamb0','gorj0','rain1','bamb1','mango1'],TM=['gorj0','gorj1','rain0','rain1','rain2','mango0','mango1','mango2','bamb0','jack0'],TT=['gorj0','gorj1','gorj0','gorj1','rain0','rain2','bamb1'],T0=zn<.36?TB:zn<.62?TM:TT,FL=['krish0','krish1','sona0','sona1','jaru0','jaru1','shim0','lalp0'];
 yield;let n=0;for(let b=0;b<23;b++){for(let a=0;a<23;a++){const x=X0_+(a+r())*11.13,z=Z0_+(b+r())*11.13,k=r(),d=bil(gD,x,z);if(d>300||bil(gM,x,z)<=240&&x>7560&&x<11000&&z>-6000&&z<-600)continue;const e=road(x,z).d;if(e<10.500||k>(d<60?.92:d<130?.50:.24)||pad(x,z,1.10)||river(x,z).e<7)continue;if(x>12000){const K=lake(x,z);if(K&&K[1]<1.05&&H(x,z)<K[0].y+1.2)continue}if(!clear(x,z,9))continue;const hx=H(x+2.5,z)-H(x-2.5,z),hz=H(x,z+2.5)-H(x,z-2.5);if(hypot(hx,hz)/5>1.35)continue;
   const jum=vn(x/120+5,z/120)>.72&&d>26;if(jum&&r()<.85){const m=r();on(m<.40?'banana':m<.75?'gras2':'sh_gold',x,z,r()*6,1+r()*.4);if(r()<.6&&river(x,z).e>16&&!(x>12000&&lake(x,z)))on('gras2',x+4,z+3,r()*6,.9+r()*.4);continue}
   on(e<34&&r()<.055?pick(FL):pick(T0),x,z,r()*6.283,.76+r()*.58);if(e<30&&r()<.35&&river(x,z).e>16&&!(x>12000&&lake(x,z)))on(pick(['fern0','fern1','sh_green','banana','gras2']),x+3*(r()-.5)*2,z+3+r()*2,r()*6,.8+r()*.6);if(++n%24===0)yield}}
 const P=SQ.get(skey(i,j))||[];n=0;for(const g of P){const p=ALL[g];if(++n%10===0)yield;if(isB(g))continue;const w=WO[g],near_=(x,z)=>road(x,z).d,at=u=>[p[0]-p[4]*u,p[1]+p[3]*u],fl=pad(p[0],p[1],1.05),gr=(ALL[g+1]&&WO[g+1]===w&&WO[g-1]===w)?Math.atan2(ALL[g+1][2]-ALL[g-1][2],hypot(ALL[g+1][0]-ALL[g-1][0],ALL[g+1][1]-ALL[g-1][1])):0;
  for(const s of[-1,1]){for(let k=0;k<4;k++){const u=s*(8.300+r()*(k<2?3:11)),x=p[0]-p[4]*u+(r()-.5)*4,z=p[1]+p[3]*u+(r()-.5)*4;if(near_(x,z)<(k<2?7.600:8.800)||pad(x,z)||river(x,z).e<3||!clear(x,z,6))continue;const m=r();on(m<.30?'fern0':m<.52?'fern1':m<.72?'gras2':m<.86?'sh_green':m<.95?'banana':'sh_gold',x,z,r()*6,m<.52?1.1+r()*1.1:.8+r()*.6)}
   const[x,z]=at(6.300*p[6]*s),[a,b]=at(24*s);const ha=H(a,b);if(near_(x,z)>=6&&!pad(x,z,1.02)&&ha<p[2]-2.6){const k=(g+(s>0?37:0))%86;if(abs(p[5])>.019)add('gwal',x,p[2]-.05,z,atan2(-p[4],p[3]),1,undefined,undefined,['x',gr]);else if(k<30)add('bfen',x,p[2]-.22,z,atan2(-p[4],p[3]),1,undefined,undefined,['x',gr]);else if(k%4===1)add('mpost',x,H(x,z)-.02,z,0,1)}
   if(ha>p[2]+2.6&&vn(g/9+s*40,3.7)>.44&&r()>.36){const u=(9.6+r()*3.2)*s,[X,Z]=at(u);if(near_(X,Z)>9&&!pad(X,Z,1.05)&&clear(X,Z,7)){const m=r(),sc=.75+r()*.7;add(m<.5?'rock0':m<.82?'rock1':'rock2',X,H(X,Z)-.35*sc,Z,atan2(-p[4],p[3])+(r()-.5)*.7+(r()<.5?PI:0),sc)}}}
  const l=g-WAYS[w].o;if(l%250===125)add('kms',p[0]+p[4]*6.9,p[2],p[1]-p[3]*6.9,atan2(-p[3],-p[4]),1);if(l%5===0&&l>20&&l<WAYS[w].R.length-24&&!fl&&abs(ALL[g+14][5])>=.018){let c=0;for(let m=1;m<70&&l-m>0;m+=1)if((l-m)%5===0&&abs(ALL[g-m+14][5])>=.018){c=1;break}if(!c)add('zwar',p[0]+p[4]*6.7,p[2],p[1]-p[3]*6.7,atan2(-p[3],-p[4]),1)}}
 yield;/* stones in the river where it falls, and on its banks */for(const V of RIV)for(let k=0;k<V.R.length-1;k++){const a=V.R[k],b=V.R[k+1];if(floor(a[0]/SS)!==i||floor(a[1]/SS)!==j||a[2]<18)continue;const fall=a[2]-b[2];for(let m=0;m<(abs(fall)>.12?9:2);m++){const u=(r()-.5)*2*(a[3]+3),t=r(),x=mix(a[0],b[0],t)+(b[1]-a[1])/14*u,z=mix(a[1],b[1],t)-(b[0]-a[0])/14*u;if(abs(fall)<=.12&&abs(u)<a[3]-2)continue;if(road(x,z).d<8)continue;add(pick(['rock0','rock1','rock2','rock2']),x,mix(a[2],b[2],t)-.55-r()*.4,z,r()*6.283,.45+r()*.8)}}
 return O}
const PLACES=[
 {k:'nodi',n:'নদীর সেতু',x:4425,z:-112,s:'কক্সবাজারের পথে',i:'এই লম্বা সেতু পার হলেই কক্সবাজার। মাঝখান থেকে সাগরের মোহনা দেখা যায়।',c:'#0a6e8c',b:[4418,-109,-PI/2]},
 {k:'coxs',n:'কক্সবাজার সৈকত',x:5700,z:-70,s:'লম্বা বালুর সৈকত',i:'এক পাশে হোটেলের সারি, অন্য পাশে সাগর। বালুতে সাম্পান নৌকা আর ছাতা।',c:'#d2641e',b:[5690,-108,-PI/2]},
 {k:'himc',n:'হিমছড়ি',x:6700,z:-108,s:'পাহাড় আর সাগরের মাঝের রাস্তা',i:'বাঁয়ে সবুজ পাহাড়, ডানে সাগর। মেরিন ড্রাইভ এখানে একটু উঁচু-নিচু।',c:'#28783c',b:[6650,-108,-PI/2]},
 {k:'band',n:'বান্দরবান বাজার',x:7992,z:-725,s:'পাহাড়ে ওঠার শুরু',i:'এখান থেকে আঁকাবাঁকা রাস্তা পাহাড়ে উঠেছে। আস্তে চালান।',c:'#965a1e',b:[7975,-716,PI]},
 {k:'nila',n:'নীলাচল',x:8232,z:-1715,s:'মেঘের কাছাকাছি চূড়া',i:'এই উচ্চতায় মেঘ রাস্তার গা ছুঁয়ে যায়।',c:'#0a5a96',b:[8262,-1705,-PI/2]},
 {k:'shoi',n:'শৈলপ্রপাত',x:8885,z:-2215,s:'পাহাড়ি ঝর্ণা',i:'রাস্তার পাশেই পাথরের গা বেয়ে ঝর্ণা নেমেছে।',c:'#0f7f8c',b:[8872,-2204,PI]},
 {k:'chim',n:'চিম্বুক পাহাড়',x:9062,z:-3110,s:'মেঘের উপরের রাস্তা',i:'এখান থেকে নিচে তাকালে মেঘের সাগর দেখা যায়।',c:'#5a3c8c',b:[9088,-3098,-PI/2]},
 {k:'ngir',n:'নীলগিরি',x:10078,z:-4070,s:'রাস্তার শেষ চূড়া',i:'সবচেয়ে উঁচু জায়গা। ভোরে আর বিকেলে মেঘ নিচে জমে থাকে।',c:'#1e468c',b:[10100,-4050,-PI/2]},...HP.map(p=>({k:p.k,n:p.n,x:p.x,z:p.z,s:p.s,i:p.i,c:p.c,b:p.b,nw:1}))];
/* ---- a picture of the land from above, made a few rows at a time ---- */
const MP={x:4100,z:-9200,w:13900,h:9600,s:.115};let mpC=null,mpR=0,mpI=null;const mw=348,mh=240;
function map(rows){if(!mpC){mpC=document.createElement('canvas');mpC.width=mw;mpC.height=mh;mpI=mpC.getContext('2d').createImageData(mw,mh)}if(mpR>=mh)return MP.img;
 for(let e=min(mh,mpR+rows);mpR<e;mpR++)for(let i=0;i<mw;i++){const x=MP.x+i*40,z=MP.z+mpR*40,h=x>X0?H(x,z):base(z),g=x>X0?h-H(min(x+40,1e5),z+28):0,o=(mpR*mw+i)*4;let c;if(h<0||z>0||x>X0&&(river(x,z).e<9||x>12000&&(q=>q&&q[1]<1&&h<q[0].y+.5)(lake(x,z))))c=[66,160,196];else if(z>-85)c=[242,222,168];else{const t=cl(h/400,0,1),s=cl(1-g*.012,.62,1.3);c=[mix(140,206,t)*s,mix(188,196,t)*s,mix(104,150,t)*s]}mpI.data.set([...c.map(v=>cl(v,0,255)),255],o)}
 if(mpR<mh)return null;mpC.getContext('2d').putImageData(mpI,0,0);MP.raw=mpC;const c=document.createElement('canvas');c.width=MP.w*MP.s;c.height=MP.h*MP.s;const x=c.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(mpC,0,0,c.width,c.height);x.lineJoin=x.lineCap='round';for(const[w,k]of[[7,'#fff8e0'],[4,'#d2641e']])for(const W of WAYS){x.lineWidth=w-(W.o?1:0);x.strokeStyle=k;x.beginPath();W.R.forEach((p,i)=>{if(i%3===0||i===W.R.length-1)x.lineTo((p[0]-MP.x)*MP.s,(p[1]-MP.z)*MP.s)});x.stroke()}return MP.img=c}
/* ---- drifting clouds: banks in the valleys, wisps across the road, great heaps overhead ---- */
const PF=[];{let q=99;const r=()=>(q=(q*16807)%2147483647)/2147483647;
 for(let i=0;i<R.length;i+=9){const p=R[i];if(p[1]>-1200||p[2]<84)continue;for(let k=0;k<2;k++){const u=(r()<.5?-1:1)*(26+r()*210),x=p[0]-p[4]*u,z=p[1]+p[3]*u;PF.push([x,cl(p[2]+(r()-.62)*46,104,190),z,34+r()*60,r()*99,.55+r()*.45])}if(p[2]>104&&p[2]<172&&r()<.34)PF.push([p[0],p[2]+4+r()*6,p[1],20+r()*16,r()*99,.40])}
 for(let i=R.length;i<ALL.length;i+=15){const p=ALL[i];if(p[2]<170)continue;const u=(r()<.5?-1:1)*(40+r()*260);PF.push([p[0]-p[4]*u,p[2]-30-r()*70,p[1]+p[3]*u,40+r()*80,r()*99,.55+r()*.4]);if(r()<.10)PF.push([p[0],p[2]+5+r()*8,p[1],22+r()*18,r()*99,.38])}
 for(let i=0;i<260;i++)PF.push([6400+r()*11600,520+r()*230,-9300+r()*9200,150+r()*190,r()*99,.72]);
 /* billows standing up out of the sea of cloud, over the deep valleys */
 for(let i=0;i<30;i++)for(let j=0;j<34;j++){const x=7750+i*125+(r()-.5)*110,z=-1250-j*125+(r()-.5)*110,s=46+r()*62;if(H(x,z)<112&&r()<.8)PF.push([x,143+s*.16*r(),z,s,r()*99,.80])}
 for(let i=0;i<150;i++)PF.push([4600+r()*7000,340+r()*170,-5800+r()*6200,130+r()*170,r()*99,.72])}
function puffs(eye,t,far,N){const L=[];for(const p of PF){const x=p[0]+26*sin(t*.018+p[4]),z=p[2]+22*cos(t*.015+p[4]*1.7),y=p[1]+3*sin(t*.03+p[4]),d=hypot(x-eye[0],y-eye[1],z-eye[2]);if(d<(p[1]>300?5200:p[5]===.8?(eye[1]>125?far*1.5:0):far))L.push([d,x,y,z,p[3],p[4],p[5]])}L.sort((a,b)=>a[0]-b[0]);L.length=min(L.length,N);return L.reverse()}
return{SIT,JN,meet,joint,crown,H,road,deck,deep,rail,wall,pad,R,WAYS,ALL,NET,RIV,LAKE,river,wild,LEN,SP,X0,BR,PAD,land,pieces,plant,PLACES,HP,PMP,JH,sector,SS,map,MP,puffs,isB,vn}})();

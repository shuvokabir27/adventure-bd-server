/* Kuakata: shaders. A WebGL2 port of the engine behind the "modern Kuakata" film (metres; x east, y up, z south, the sea at z>0). */
const KKSL=(()=>{
const COM=`
uniform sampler2D nz;uniform highp sampler2DArray tx;uniform sampler2D skyT,skyB;uniform vec4 skyK;uniform float skyN,nowK,realK,time,night,fogD,ex,sat,skyM;uniform vec3 eye,sunD,sunC,ambZ,ambH,ambG,fogC,glowC,tint;uniform vec4 cldU;uniform float gr,mipB;
/* two sky pictures, one passing into the other; skyK: how far, how each is turned, how much of it is deep night */
vec3 skyc(vec3 d,float l){float e=asin(clamp(d.y,0.,1.));vec2 u=vec2(atan(d.x,d.z)/6.2831853+.5,1.-sqrt(e/1.5707963));vec3 c=textureLod(skyT,u+vec2(skyK.y,0),l).rgb;c*=c*skyM;if(skyK.x>.003){vec3 b=textureLod(skyB,u+vec2(skyK.z,0),l).rgb;c=mix(c,b*b*skyN,skyK.x);}
 if(skyK.w>.003){float q=dot(c,vec3(.33));c=mix(c,mix(vec3(.026,.036,.070),vec3(.006,.011,.032),sqrt(clamp(d.y,0.,1.)))+q*vec3(.10,.12,.17),skyK.w);}return c;}
vec3 envc(vec3 R,float l){float a=atan(R.x,R.z),b=texture(nz,vec2(a*.55,.31)).r*.65+texture(nz,vec2(a*2.1,.71)).g*.35,h=.02+.20*b;vec3 li=ambZ*.62+sunC*.34*max(sunD.y,.10),s=skyc(vec3(R.x,max(R.y,0.),R.z),l),t=li*mix(vec3(.05,.075,.030),vec3(.12,.15,.055),b),g=li*mix(vec3(.24,.21,.14),vec3(.40,.34,.24),b);s=mix(t,s,smoothstep(h-.05,h+.05,R.y));return mix(g,s,smoothstep(-.10,.015,R.y));}
/* the sea of cloud among the hills: five thin sheets, one below the other, seen as one thick bank; cldU: top, how much, drift */
vec4 clouds(vec3 e,vec3 d,float L){if(cldU.y<=.01)return vec4(0);vec4 o=vec4(0);bool up=d.y>0.;vec3 lt=(ambZ*.95+sunC*.40*max(sunD.y+.25,.12))*1.05,sh=ambZ*.62+ambH*.30+sunC*.06;
 for(int i=0;i<5;i++){float f=float(up?4-i:i),t=(cldU.x-f*7.5-e.y)/d.y;if(t<=0.||t>=L)continue;vec2 p=e.xz+d.xz*t;float m=smoothstep(7500.,8500.,p.x+.25*max(-p.y-900.,0.))*smoothstep(-700.,-1500.,p.y);if(m<=.01)continue;
  float l=log2(max(t*.0016,.01));vec2 q=p+cldU.zw;float n=textureLod(nz,q*.00062+f*.013,clamp(l-2.6,0.,7.)).r*.52+textureLod(nz,q*.0023+.37+f*.021,clamp(l-.7,0.,7.)).g*.32+textureLod(nz,q*.0083+.11,clamp(l+1.2,0.,7.)).r*.16;
  float b=.60-.075*f-.17*cldU.y,a=smoothstep(b,b+.13,n)*m*smoothstep(6.,90.,t)*smoothstep(0.,9.,(L-t)*abs(d.y))*smoothstep(.3,6.,abs(cldU.x-f*7.5-e.y))*(.55+.09*f);float g=n-textureLod(nz,(q+sunD.xz*170.)*.00062+f*.013,clamp(l-2.6,0.,7.)).r*.52-textureLod(nz,(q+sunD.xz*60.)*.0023+.37+f*.021,clamp(l-1.6,0.,7.)).g*.32-.07;float br=clamp((n-b)*2.0,0.,1.)*.40+.46*(1.-f*.20)+g*3.8;vec3 c=mix(sh*.92,lt,clamp(br,0.,1.));float s=max(dot(d,sunD),0.);c+=sunC*.10*s*s*s*s;c=mix(c,fogC+glowC*pow(s,6.)*.6,(1.-exp(-t*fogD*.8))*.9);o.rgb+=(1.-o.a)*a*c;o.a+=(1.-o.a)*a;if(o.a>.985)break;}
 /* inside the bank everything goes white */
 float y0=e.y,y1=e.y+d.y*min(L,4000.),lo=cldU.x-36.,hi=cldU.x+2.,a=min(y0,y1),b=max(y0,y1),in_=max(min(b,hi)-max(a,lo),0.)/max(b-a,.001)*min(L,4000.);vec2 pm=e.xz+d.xz*min(L,300.)*.5;float m=smoothstep(7700.,8300.,pm.x)*smoothstep(-900.,-1500.,pm.y)*(.35+1.1*textureLod(nz,(pm+cldU.zw)*.0019,2.).r);float h=(1.-exp(-in_*.0042*cldU.y*m))*(1.-o.a);o.rgb+=h*mix(sh,lt,.62);o.a+=h;return o;}
vec3 fog(vec3 c,vec3 w){vec3 d=w-eye;float L=length(d);d/=L;float s=max(dot(d,sunD),0.);c=mix(c,fogC+glowC*pow(s,6.)*.6,1.-exp(-L*fogD));vec4 k=clouds(eye,d,L);return c*(1.-k.a)+k.rgb;}
vec3 tone(vec3 x){x*=ex*tint;float l=dot(x,vec3(.25,.65,.10));x=max(mix(vec3(l),x,sat),0.);x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);x=pow(clamp(x,0.,1.),vec3(1./2.2));x=mix(x,x*x*(3.-2.*x),.12);if(gr>.0){/* the film look: greens kept olive, shadows cool, lights warm, a little less of everything */float k=max(x.g-max(x.r,x.b),0.);vec3 y=x;y.g-=k*.34;y.r+=k*.05;float q=dot(y,vec3(.30,.59,.11));float gk=clamp((x.g-x.r*.88-x.b*.12)*4.,0.,1.);y=mix(vec3(q)*mix(vec3(1.),vec3(.96,1.,.90),gk),y,.88-.24*gk)*(1.-.10*gk);y*=mix(vec3(.90,1.01,1.03),vec3(1.035,1.,.94),smoothstep(.04,.62,q));y=y*.955+vec3(.012,.020,.021);x=mix(x,y,gr);}return x;}
`;
const SHAD=`
uniform highp sampler2DShadow shT;uniform mat4 LVP;uniform float shOn;
float shadow(vec3 p,vec3 n){vec3 c=(LVP*vec4(p+n*.06+sunD*.05,1)).xyz*.5+.5;vec2 e=abs(c.xy-.5);float far=smoothstep(.43,.49,max(e.x,e.y));if(far>=1.||c.z>1.)return 1.;
 float o=.8/float(textureSize(shT,0).x);float b=.0006;float s=.25*(texture(shT,vec3(c.xy+vec2(-o,-o*.4),c.z-b))+texture(shT,vec3(c.xy+vec2(o*.4,-o),c.z-b))+texture(shT,vec3(c.xy+vec2(o,o*.4),c.z-b))+texture(shT,vec3(c.xy+vec2(-o*.4,o),c.z-b)));return mix(s,1.,far);}
uniform int nL;uniform vec4 LP[8];uniform vec3 LC,HP,HD;uniform vec2 HK;
vec3 lamps(vec3 p,vec3 n){vec3 s=vec3(0);for(int i=0;i<nL;i++){vec3 d=LP[i].xyz-p;float r=dot(d,d);float k=max(dot(n,d)/sqrt(r),0.)*.8+.2;s+=LC*k*LP[i].w/(4.+r);}/* head lamps: the low beam falls on the road close by, cut off flat; the high one reaches far and up */if(HK.x+HK.y>0.){vec3 d=p-HP;float a=dot(d,HD);if(a>.3){vec3 u=d/length(d);float c=max(dot(u,HD),.05),lx=abs(dot(u,vec3(HD.z,0.,-HD.x)))/c,ly=u.y/c-HD.y;float lo=smoothstep(.75,.16,lx)*smoothstep(.012,-.03,ly)*exp(-a*a/1100.)*smoothstep(.3,4.,a),hi=smoothstep(.36,.03,lx)*smoothstep(.24,.01,abs(ly))*exp(-a/75.)*smoothstep(.3,7.,a);s+=vec3(1.,.93,.78)*(lo*HK.x+hi*HK.y)*(.5+.5*max(dot(n,-u),0.));}}return s;}
`;
const GROUND=`
vec3 T(vec2 p,float s,float l,inout float h){vec4 t=texture(tx,vec3(p*s,l),mipB);h=dot(t.rgb,vec3(.33));return t.rgb;}
vec3 L2(vec3 c){return c*c*(.18+.82*c);}
vec3 paint(vec3 c,float d,vec3 k,float w){return mix(c,k,(1.-smoothstep(-w,w,d))*.92);}
vec3 beach(vec2 p,inout float sp,inout float gl,inout float rf,inout float h){
  float n=texture(nz,p*.013).r,n2=texture(nz,p*.09).g;
  vec3 c=T(p,.16,0.,h);c=mix(c,T(p.yx,.037,0.,h),.4);c*=.90+.22*n;
  float tr=texture(nz,p*.05+.3).a;c*=.93+.14*tr;
  float rn=texture(nz,vec2(p.x*.0021,.13)).r;
  float ru=-5.2+5.*sin(time*.62+rn*16.)+7.*(texture(nz,vec2(p.x*.011,.52)).r-.5);
  float wl=-12.5+8.*(n-.5)+5.*(rn-.5);
  float w=smoothstep(wl-3.5,wl+1.5,p.y);
  c*=mix(vec3(1),vec3(.72,.63,.50),w);rf=.15*w;gl=60.;h*=1.-w;
  if(p.y>ru-.5){float d=p.y-ru;float s=smoothstep(0.,.25,d);float fm=smoothstep(.36,.60,texture(nz,p*vec2(.13,.16)+vec2(0,time*.03)).g*.55+n2*.35+.22*exp(-d*.8));
    float e=smoothstep(0.,.15,d)*exp(-max(d-.1,0.)*1.7);vec3 wt=mix(c*.86,vec3(.50,.60,.57),.30);c=mix(c,wt,s);rf=mix(rf,.22,s);c=mix(c,vec3(.97),max(e*.95,fm*s*.62*exp(-d*.10)));rf*=1.-max(e,fm*s*.6);}
  return c;}
vec3 asphalt(vec2 p,inout float sp,inout float h){float n=texture(nz,p*.03).r;vec3 c=T(p,.25,2.,h);c*=.86+.3*n;sp=.10;return c*vec3(.98,.99,1.03);}
vec3 lawn(vec2 p,inout float h){float n=texture(nz,p*.011).r,m=texture(nz,p*.052+.3).g,hb;vec3 c=T(p,.30,1.,h);c=mix(c,T(p.yx,.083,1.,hb),.30);c*=mix(vec3(1.00,1.06,.82),vec3(1.34,1.26,.96),n)*(.98+.42*m);float b=smoothstep(.60,.72,m*.62+texture(nz,p*.19).r*.38);if(b>.01)c=mix(c,T(p,.27,10.,hb)*vec3(.86,.84,.78),b*.55);return c;}
/* new tar: even, dark, only the grain of it */
vec3 fresh(vec2 p,float a,inout float sp,inout float h){vec3 c=asphalt(p,sp,h);float k_=dot(c,vec3(.34)),m_=dot(textureLod(tx,vec3(p*.25,2.),7.).rgb,vec3(.34))*.98;c=vec3(m_+(max(k_-m_,-.012)));return c*vec3(1.02,1.03,1.07)*(1.10+.05*texture(nz,p*.012).r)*(1.+.05*exp(-pow((abs(a-1.85)-.8)*2.2,2.)));}
vec3 blvd(vec2 q,vec2 p,inout float sp,inout float h){float a=abs(q.x);vec3 c;
  if(a<3.2)c=lawn(p,h);
  else if(a<11.){c=fresh(p,9.,sp,h);float d=abs(abs(a-7.1))-.075;if(fract(q.y/9.)>.45)c=paint(c,d,vec3(.93),.03);c=paint(c,abs(a-3.65)-.07,vec3(.95,.78,.2),.03);c=paint(c,abs(a-10.6)-.07,vec3(.93),.03);}
  else if(a<12.6)c=lawn(p,h);
  else if(a<15.2){c=fresh(p,9.,sp,h)*vec3(1.9,.86,.66)*1.25;c=paint(c,abs(a-12.75)-.06,vec3(.95),.03);c=paint(c,abs(a-15.05)-.06,vec3(.95),.03);if(abs(a-13.9)<.05&&fract(q.y/4.)<.4)c=vec3(.95);}
  else if(a<19.6){c=T(p,.5,6.,h)*vec3(1.05,1.,.93);if(abs(a-17.4)<.22)c=vec3(.93,.76,.22)*(.8+.2*h);}
  else c=lawn(p,h);
  return c;}
vec3 zebra(vec3 c,vec2 q,float w,float l){if(abs(q.x)<w&&abs(q.y)<l&&fract(q.x/1.1)<.55)return vec3(.95);return c;}
vec3 yard(vec2 p,inout float h){float n=texture(nz,p*.045).r,k=texture(nz,p*.9).g;vec3 c=T(p,.30,0.,h);c=mix(c,vec3(dot(c,vec3(.33))),.5);c*=mix(vec3(1.05,.80,.68),vec3(1.10,.98,.85),smoothstep(.36,.62,n));c=mix(c,vec3(.52,.32,.27),step(.68,k)*.5*(1.-smoothstep(.4,.7,n)));return c*(.90+.2*texture(nz,p*.2).r);}
vec3 dust(vec2 p,float n,float n2,inout float h){float h2;vec3 c=T(p,.31,10.,h);c=mix(c,T(p.yx,.09,10.,h2),.30)*1.22;c*=mix(vec3(.90,.84,.76),vec3(1.10,1.05,.96),n);return c*(.92+.16*n2);}
vec3 bricks(vec2 p,float n,inout float h){vec3 c=T(p,.62,6.,h);c=vec3(dot(c,vec3(.36)))*mix(vec3(1.12,.66,.52),vec3(1.05,.78,.62),n);return c;}
/* the village road: no line, sand blown over it, thin at the edges */
vec3 worn(vec2 p,float a,float l,float v,inout float sp,inout float h){vec3 c=fresh(p,a,sp,h);if(v<.5&&fract(l/8.)<.42)c=paint(c,a-.06,vec3(.95,.95,.92),.03);return c;}
uniform vec2 rdW[17],rdE[17],rdN[17];
/* nearest point of a bent road: distance and way gone */
vec2 bend(vec2 p,vec2 R[17]){vec2 o=vec2(1e3,0);float g=0.;for(int i=0;i<16;i++){vec2 a=R[i],v=R[i+1]-a;float l=length(v),t=clamp(dot(p-a,v)/(l*l),0.,1.),d=length(p-a-t*v);if(d<o.x)o=vec2(d,g+t*l);g+=l;}return o;}
/* the town as it is today: one worn road each way, brick lanes, bare earth between the houses */
bool today(vec3 w,inout float sp,inout float rf,inout float h,out vec3 c){vec2 p=w.xz;float ax=abs(p.x),n=texture(nz,p*.06).r,n2=texture(nz,p*.31).g,hh;c=vec3(0);const float CZ=-230.,RZ=-360.;
  if(p.x<-2662.||p.x>3927.||p.y<-1262.||p.y>-60.)return false;
  float d=1e3,cr=1e3,mz=abs(p.y+118.);bool al=false;/* d: way to the middle of the nearest road; al: that road runs north and south */
  if(p.x<-212.&&p.x>-2640.||p.x>1507.&&p.x<3905.)d=mz;
  cr=min(length(p-vec2(-2640,-118)),length(p-vec2(3905,-118)))-12.;
  if(p.y<-104.&&p.y>-246.){if(p.x>-216.&&p.x<-14.)d=min(d,bend(p,rdW).x);else if(p.x>1149.&&p.x<1511.)d=min(d,bend(p,rdE).x);}
  if(p.x>-16.&&p.x<1151.)d=min(d,abs(p.y-CZ));
  float r=1e3;if(p.x>0.&&p.x<1181.)r=abs(p.y-RZ);if(p.x>1179.&&p.x<1482.&&p.y<-345.&&p.y>-496.)r=min(r,bend(p,rdN).x);if(p.x>1479.&&p.x<1653.)r=min(r,abs(p.y+480.));if(p.y>RZ&&p.y<CZ)r=min(r,abs(p.x-1180.));r=min(r,length(p-vec2(1180,RZ))-5.);
  float v=max(smoothstep(330.,360.,p.x)*(1.-smoothstep(1470.,1520.,p.x)),step(r,d));d=min(d,r);
  float m=1e3;if(p.y<-134.)m=ax;else if(ax<4.&&p.y<-112.)m=ax;if(m<d){d=m;al=true;v=0.;}cr=min(cr,min(length(p-vec2(0,-136))-9.5,length(p-vec2(0,CZ))-11.));
  float j=(n-.5)*1.1+(n2-.5)*.5,q=min(d-mix(3.45,3.05,v),cr)+j;
  bool west=p.x<-45.&&p.x>-1772.;
  /* seaward of the west road there is nothing but concrete blocks */
  float top=p.x>-215.&&west?-1e3:-111.;bool sea=west&&q>.3&&(p.x<-215.?p.y>-113.+2.*n:p.y>mix(-232.,-116.,smoothstep(-40.,-215.,p.x)));if(west&&p.x>-215.&&sea){/* right of the bend? */float t=clamp((-16.-p.x)/199.,0.,1.);sea=p.y>CZ+112.*t*t*(3.-2.*t)+3.;}
  if(sea&&p.y<-64.){vec2 g=vec2(p.x+(mod(floor(p.y/1.15),2.)*.6),p.y)/vec2(1.2,1.15),f=abs(fract(g)-.5);float r_=fract(sin(dot(floor(g),vec2(12.99,78.23)))*43758.5),gp=smoothstep(.40,.46,max(f.x,f.y)),low=smoothstep(-86.,-68.,p.y+5.*(n-.5));
    c=T(p,.4,3.,h)*mix(vec3(.62,.61,.57),vec3(.80,.78,.73),r_)*(.86+.24*n);c=mix(c,vec3(.30,.33,.24),low*.62*(.5+.5*r_));c*=1.-.62*gp;c*=1.+.12*(fract(g.y)-.5);if(r_>.965)c=dust(p,n,n2,hh)*.7;c=mix(dust(p,n,n2,hh),c,smoothstep(2.2,3.6,q+(n-.5)));float e=min(p.x+1772.,-45.-p.x);c=mix(dust(p,n,n2,hh),c,smoothstep(0.,10.,e+8.*(n-.5)));return true;}
  bool town=ax<905.;if(!town&&q>13.&&!(ax<1512.&&mz<17.&&p.x>0.)&&!(abs(p.y+480.)<16.))return false;
  float lz=1e3;if(ax<345.){lz=min(abs(p.y+600.),abs(p.y+720.));if(p.x<0.)lz=min(lz,min(abs(p.y+360.),abs(p.y+480.)));}
  if(p.y>-762.&&p.y<(p.x>0.?CZ:-136.))lz=min(lz,min(abs(ax-150.),abs(ax-330.)));float b=lz-1.9+j*.5;
  float bu=0.;if(town){float R_=p.x>0.?abs(p.y-RZ):99.;bu=max(smoothstep(20.,9.,ax)*smoothstep(-1240.,-760.,p.y+200.*(n-.5)),max(smoothstep(24.,10.,R_)*smoothstep(420.,300.,p.x),smoothstep(345.,120.,ax+160.*(n-.5))*smoothstep(-900.,-560.,p.y+160.*(n2-.5))));}
  bu=max(bu,smoothstep(26.,12.,length(p-vec2(1180,RZ))));
  vec3 e=mix(lawn(p,hh)*vec3(1.,.95,.8),dust(p,n,n2,hh)*vec3(.94,.92,.90),clamp(bu*1.25+(n-.5)*.9*step(.02,bu),0.,1.));
  e=mix(e,dust(p,n,n2,hh),smoothstep(mix(2.6,1.5,v),mix(.6,.1,v),min(q,b)));float s=ax<640.?smoothstep(-108.,-94.,p.y+8.*(n-.5)):smoothstep(-92.,-74.,p.y+32.*(texture(nz,p*.012).r-.5));vec3 sa=T(p,.16,0.,hh);e=mix(e,sa*(.9+.2*n),s);
  if(b<.3)e=mix(bricks(p,n,h)*(.86+.2*n2),e,smoothstep(-.2,.3,b));float hs=h;float qc=q-j*.86;vec3 a_=worn(p,d,al?p.y:p.x,v,sp,h);if(cr>.3)a_=paint(a_,abs(d-mix(3.10,2.74,v))-.055,vec3(.94,.94,.91),.03);c=mix(a_,e,smoothstep(-.06,.10,qc));sp*=1.-smoothstep(-.1,.1,qc);
  return true;}
float gNy=1.,gE=0.;vec2 gX=vec2(0);/* how flat the ground lies; how near a road has laid it bare */
/* the land over the river: shore, town, wooded hills with red earth on the steep sides */
vec3 hills(vec3 w,inout float sp,inout float gl,inout float rf,inout float h){vec2 p=w.xz;float n=texture(nz,p*.012).r,n2=texture(nz,p*.071).g,n3=texture(nz,p*.31).r,hh,D=length(eye-w);vec3 c;
  if(p.y>-66.)return L2(beach(p,sp,gl,rf,h));
  vec3 g=lawn(p,h);if(w.y<3.4){c=T(p,.16,0.,h)*mix(vec3(.62,.57,.46),vec3(.42,.38,.30),smoothstep(2.2,.4,w.y+n));rf=.10*smoothstep(1.5,.3,w.y);return L2(mix(g,c,smoothstep(3.4,2.8,w.y+.5*(n2-.5))));}
  float hl=smoothstep(4.6,9.,w.y);
  vec3 e=T(p,.31,10.,hh);e=mix(e,T(p.yx,.09,10.,hh),.35);vec3 re=vec3(dot(e,vec3(.36)))*mix(vec3(.88,.66,.50),vec3(1.08,.86,.66),n);
  g*=mix(vec3(1.),mix(vec3(.56,.66,.50),vec3(.86,.82,.56),n),hl);g=mix(g,vec3(dot(g,vec3(.33)))*vec3(1.02,1.10,.72),.30*hl);g*=vec3(.94,.96,1.);
  /* woods far away: the tops of the trees, lit above and dark between */
  {float f=smoothstep(110.,400.,D)*hl*smoothstep(-.10,.25,gE<.2?1.:0.);if(f>.01){float a=texture(nz,p*.030).r*.6+texture(nz,p*.083+.3).g*.4,q=texture(nz,p*.0041).r;a=mix(a,.30+.4*texture(nz,p*.0067+.4).g,smoothstep(700.,2200.,D)*.85);vec3 k=mix(vec3(.13,.20,.075),vec3(.40,.50,.20),smoothstep(.30,.68,a))*mix(vec3(.86,1.,.95),vec3(1.22,1.10,.72),smoothstep(.42,.62,q));g=mix(g,k,f);h=mix(h,a*2.2,f);}}
  /* terraces cut into a slope here and there */
  float ju=smoothstep(.645,.70,texture(nz,p*.0031+.2).g)*hl*smoothstep(.988,.955,gNy);if(ju>.01){float s=fract(w.y*.42+.35*n2);vec3 k=mix(vec3(.62,.60,.24),vec3(.40,.52,.18),step(.5,fract(w.y*.21)))*(.72+.5*n3);k*=1.-.35*smoothstep(.12,.0,s);g=mix(g,k*vec3(.86,.92,.86),ju*.62);}
  float st=smoothstep(.80,.60,gNy+.16*(n2-.5))*hl,bare=clamp(max(st*.92,smoothstep(.50,1.,gE+.55*(n2-.5))*(.35+.45*n)),0.,1.);c=mix(g,re*(.80+.35*n3),bare);h=mix(h,hh,bare);
  if(p.y>-620.&&hl<.5){float s=smoothstep(-92.,-74.,p.y+32.*(texture(nz,p*.012).r-.5));vec3 sa=T(p,.16,0.,hh);c=mix(c,sa,s);if(p.x>5170.&&p.x<6260.){float t=smoothstep(-330.,-280.,p.y+60.*(n-.5))*smoothstep(5170.,5215.,p.x)*smoothstep(6260.,6215.,p.x)*(1.-s);vec3 k=p.y>-164.&&p.y<-124.?bricks(p,n,hh):dust(p,n,n2,hh)*.95;c=mix(c,k,t*.9);}else c=mix(c,dust(p,n,n2,hh),smoothstep(.45,.9,gE+.4*(n2-.5))*(1.-s));}
  if(p.x>7930.&&p.x<8056.&&p.y<-690.&&p.y>-794.)c=mix(c,dust(p,n,n2,hh)*.95,smoothstep(60.,44.,length(p-vec2(7992,-742))+9.*(n2-.5)));
  return L2(c);}
/* the hill road: old asphalt, pale edge lines, a broken yellow line, earth washed over the sides; q: across, along */
float rimW=3.52;
vec3 hroad_(vec2 q,vec2 p,inout float sp,inout float h){float kq=floor((q.x+20.)/40.),kd=(p.x<4170.||realK>.5)?kq:0.;q.x-=40.*kq;float a=abs(q.x),n=texture(nz,p*.05).r,n2=texture(nz,p*.27).g,hh;
  if(kd>7.5){/* the dyke. 9: earth and grass; 8, 10: blocks of concrete laid in bond, stained, sand in the joints, green where the tide reaches */if(kd>8.5&&kd<9.5){vec3 d=dust(p,n,n2,hh),g=lawn(p,h);float k=smoothstep(-1.4,1.2,q.x+2.6*(n2-.5));vec3 c=mix(g*vec3(.96,.98,.80),d,k);h=mix(h,hh,k);sp*=.1;return L2(c);}
   vec2 g=vec2(q.x+9.6,q.y)/.8;float rw=floor(g.x+.001);g.y+=.5*mod(rw,2.);vec2 id=floor(g+vec2(.001,0.)),f=fract(g+vec2(.001,0.))-.5;float aw=max(fwidth(q.x),fwidth(q.y))/.8,e=max(abs(f.x),abs(f.y)),fr=1.-smoothstep(.14,.55,aw),gp=smoothstep(.425-aw*.5,.47+aw*.5,e)*fr,r1=fract(sin(dot(id,vec2(12.99,78.23)))*43758.5),r2=fract(r1*91.7);vec3 t=T(p,.45,3.,hh);float lm=dot(t,vec3(.34));vec3 c=vec3(mix(lm,.42,.45))*vec3(1.03,1.0,.94)*1.16*(.84+.30*r1*mix(.4,1.,fr)+.10*n)*(.94+.14*n2);c=mix(c,c*vec3(.80,.78,.72),smoothstep(.55,.75,texture(nz,p*.13).r)*.7);c*=1.-.10*step(.82,r2);float gr=kd>9.5?smoothstep(-8.6,4.5,q.x+7.*(n2-.5)+5.*(n-.5)):0.;c=mix(c,vec3(.23,.27,.17)*(.8+.5*n2),gr*smoothstep(.30,.62,n*.5+n2*.5)*.62);vec3 d=dust(p,n,n2,hh);c=mix(c,mix(vec3(.10,.095,.085),d*.62,smoothstep(.35,.65,n2)),gp*.86);c*=1.-.10*(1.-fr);h=(1.-gp)*.85+lm*.35;sp*=.25;return L2(c);}
  if(kd>6.5){/* a highway of the country: smooth grey tar that wheels have polished in four tracks, a broken line in the middle, a whole one along each edge, sand blown over its rim */vec3 d=dust(p,n,n2,hh);float g1=texture(nz,vec2(q.x*.42,q.y*.011)).r,g2=texture(nz,p*.021+.4).g,g3=texture(nz,p*1.7).r;vec3 c=asphalt(p,sp,h);c=vec3(mix(dot(c,vec3(.34)),.20,.72))*vec3(1.0,.995,.985)*2.55*(.92+.16*g1)*(.93+.14*g2)*(.965+.07*g3);float w1=exp(-pow((a-.62)*3.6,2.))+exp(-pow((a-1.62)*3.6,2.));c*=1.+.085*w1;c*=1.-.07*exp(-pow((a-1.12)*4.2,2.));float pt=smoothstep(.655,.675,texture(nz,vec2(q.y*.008,q.x*.05)+.13).g);c*=1.-.065*pt;float cr=1.-smoothstep(.0,.010,abs(texture(nz,p*.085).r-.5));c*=1.-.24*cr*smoothstep(.52,.66,n2)*(1.-smoothstep(10.,28.,length(eye.xz-p)));float aw=max(fwidth(q.x),.004),wear=.72+.28*smoothstep(.30,.52,texture(nz,p*.9).g),ds=fract(q.y/9.),dl=smoothstep(.0,.006,ds)*(1.-smoothstep(.327,.333,ds));float ln=(1.-smoothstep(.040,.040+aw,a))*dl;ln=max(ln,(1.-smoothstep(.036,.036+aw,abs(a-2.52))));float ed=smoothstep(2.80,3.22,a+.75*(n-.5)+.45*(n2-.5));c=mix(c,vec3(.80,.79,.74),ln*wear*.94);c=mix(c,d*vec3(1.10,1.04,.86),clamp(ed*.95+.05*smoothstep(.5,.7,n),0.,.96));h=mix(h,hh,ed);sp*=.7*(1.-ed);return L2(c);}
  if(kd>4.5){/*ZDUST*//* tar under sand and dust, as it is by the sea: tracks of tyres, dark spots, earth where the dyke begins *//* town tar: grey and worn, tyres have polished two tracks, sand blows over it and lies thick along the edges */vec3 d=dust(p,n,n2,hh);float gr=dot(d,vec3(.36)),ln=texture(nz,vec2(q.x*.55,q.y*.018)).r,n4=texture(nz,p*.9).g;vec3 sd=vec3(gr)*vec3(1.16,1.0,.79);vec3 c=asphalt(p,sp,h);c=vec3(mix(dot(c,vec3(.34)),.205,.50))*vec3(1.03,1.0,.95)*2.15*(.92+.16*ln);float pt=smoothstep(.60,.62,texture(nz,vec2(q.y*.011,q.x*.045)).g);float vl=step(5.5,kd);c=mix(c,vec3(dot(c,vec3(.34)))*vec3(1.16,1.0,.78)*1.10,vl);c*=1.-.16*pt*(1.-.75*vl);c*=1.-.10*exp(-pow((abs(a-1.6)-.7)*2.2,2.));float cr=1.-smoothstep(.0,.012,abs(texture(nz,p*.10).r-.5));c*=1.-.38*(1.-.55*vl)*cr*smoothstep(.45,.6,n2)*(1.-smoothstep(12.,34.,length(eye.xz-p)));float ed=smoothstep(2.25,3.25,a+1.1*(n-.5)+.7*(n2-.5)+.35*(n4-.5));c=mix(c,sd,clamp(.10+.20*vl+.34*smoothstep(.50,.72,n*.6+n2*.4)+ed*.86,0.,.97));float st=smoothstep(.735,.79,texture(nz,p*.083+.31).g);c*=1.-.20*st*(1.-.6*vl);h=mix(h,hh,ed);sp*=.5*(1.-ed);return L2(c);}
  if(kd>.5){/* lanes of the villages: bricks set on edge in a zigzag, or trodden earth */vec3 d=dust(p,n,n2,hh);if(kd>1.5){float ru=exp(-pow((a-.55)*3.4,2.));vec3 c=d*mix(1.,.80,ru)*(.88+.24*texture(nz,vec2(q.x*.3,q.y*.03)).r);vec3 g=lawn(p,h);h=hh;return L2(mix(c,g*vec3(1.05,.98,.8),smoothstep(1.0,1.7,a+1.1*(n2-.5)+.7*(n-.5))));}
   vec2 u=q*vec2(1.,1.)/.26;float s=mod(floor(u.x),2.);vec2 z_=vec2(u.x+u.y,u.y-u.x)*.5;vec2 f=fract(vec2(z_.x*1.,z_.y*3.));float j=smoothstep(.0,.10,min(min(f.x,1.-f.x)*1.4,min(f.y,1.-f.y)));vec2 id=floor(vec2(z_.x,z_.y*3.));float r=fract(sin(dot(id,vec2(12.98,78.23)))*43758.5);vec3 b=vec3(dot(T(p,.5,6.,h),vec3(.36)))*mix(vec3(.98,.62,.50),vec3(1.14,.80,.64),r)*(.86+.28*n2);float fd=1.-smoothstep(9.,26.,length(eye.xz-p));vec3 c=mix(b*.92,mix(b*.50,b,j),fd);c=mix(c,d*.92,smoothstep(.56,.76,n*.55+n2*.45)*.75);c=mix(c,b*1.12,smoothstep(.10,.04,abs(a-2.62))*.8);c=mix(c,d,smoothstep(2.65,3.0,a+.6*(n2-.5)));return L2(c);}
  /* above the bazaar the road is earth: a red track with two ruts, stones in the middle, water standing in the low places */
  if(kq<-.5){/* plain tar without lines, a little worn at the rim */vec3 c=fresh(p,a,sp,h)*1.10,e=T(p,.31,10.,hh);e=vec3(dot(e,vec3(.36)))*mix(vec3(1.30,.90,.64),vec3(1.45,1.08,.80),n);float ed=1.72+.0*a,k=smoothstep(-.14,.12,a-rimW+.34*(n-.5)+.22*(n2-.5));c=mix(c,e,k);h=mix(h,hh,k);sp*=1.-k;return L2(c);}
  if(p.y<-800.&&p.x>4170.&&kq<.5&&realK<.5){vec3 e=T(p,.31,10.,h),f=T(p.yx,.13,10.,hh);e=mix(e,f,.4);h=mix(h,hh,.4);float g=dot(e,vec3(.36));vec3 c=vec3(g)*mix(vec3(1.02,.69,.50),vec3(1.24,.92,.70),smoothstep(.25,.75,n*.6+n2*.4));float ru=exp(-pow((abs(a-.05-.12*(texture(nz,vec2(q.y*.011,.3)).r-.5))-.78)*2.9,2.));c*=1.-.30*ru;c*=.86+.30*texture(nz,vec2(q.x*.30,q.y*.02)).r;c=mix(c,vec3(g)*vec3(1.05,.92,.78),.45*smoothstep(.60,.72,n2)*(1.-ru));
   float w=smoothstep(.50,.66,texture(nz,vec2(q.y*.0062,.71)).g)*smoothstep(.45,.85,ru+.25*(n2-.5));c=mix(c*(1.-.35*w),mix(ambZ,vec3(.55,.62,.68),.4)*.62,.62*w);sp=.9*w;h=mix(h,.4,w);float k=smoothstep(3.0,3.7,a+1.5*(n-.5)+.8*(n2-.5));c=mix(c,vec3(g)*vec3(.62,.60,.36),k*.75);return L2(c);}
  if(p.x<4170.||realK>.5){/* the road of the plain: newly laid */vec3 c=fresh(p,a,sp,h);c=paint(c,abs(a-3.18)-.06,vec3(.94,.94,.91),.03);if(fract(q.y/9.)<.42)c=paint(c,a-.06,vec3(.97,.80,.24),.03);vec3 e=T(p,.31,10.,hh);e=vec3(dot(e,vec3(.36)))*mix(vec3(1.30,.90,.64),vec3(1.45,1.08,.80),n);float k=smoothstep(3.46,3.62,a+.16*(n-.5)+.10*(n2-.5));c=mix(c,e,k);h=mix(h,hh,k);sp*=1.-k;return L2(c);}
  vec3 c=asphalt(p,sp,h)*1.75*(.86+.28*texture(nz,vec2(q.x*.10,q.y*.012)).r);c*=1.-.15*exp(-pow((abs(a-1.75)-.75)*2.3,2.));float pt=smoothstep(.62,.64,texture(nz,vec2(q.y*.013,q.x*.05)).g);c*=1.-.26*pt;
  c=paint(c,abs(a-3.18)-.055,vec3(.86,.85,.80)*(.72+.4*n2),.03);if(fract(q.y/9.)<.42)c=paint(c,a-.055,vec3(.90,.70,.20)*(.75+.35*n2),.03);
  vec3 e=T(p,.31,10.,hh);e=vec3(dot(e,vec3(.36)))*mix(vec3(1.30,.90,.64),vec3(1.45,1.08,.80),n);float k=smoothstep(3.30,3.75,a+1.0*(n-.5)+.6*(n2-.5));k=max(k,.30*smoothstep(.69,.76,texture(nz,p*.09+.6).r));c=mix(c,e,k);h=mix(h,hh,k);sp*=1.-k;return L2(c);}
vec3 hroad(vec2 q,vec2 p,inout float sp,inout float h){if(q.x<60.||q.x>101.)return hroad_(q,p,sp,h);float u=q.x-80.,v=(p.x+p.y)*.7,w=smoothstep(.40,.60,q.y+.42*(texture(nz,p*.11).g-.5)+.20*(texture(nz,p*.47).r-.5));vec3 a=vec3(0),b=a;float s0=sp,s1=sp,h0=h,h1=h;if(w<.999)a=hroad_(vec2(u>1.6?u:mix(1.6,u,.25),v),p,s0,h0);if(w>.001)b=hroad_(vec2(40.+u,v),p,s1,h1);sp=mix(s0,s1,w);h=mix(h0,h1,w);return mix(a,b,w);}
/* the farmland of the north: plots with grass banks between them; the same sums as plot() in kkgram.js */
vec3 gram(vec3 w,inout float sp,inout float gl,inout float rf,inout float h){vec2 p=w.xz;float n=texture(nz,p*.05).r,n2=texture(nz,p*.31).g,n3=texture(nz,p*.0065).r,hh,D=length(eye-w);vec3 c,g=lawn(p,h);
  if(w.y<2.95){c=T(p,.16,0.,h)*mix(vec3(.62,.55,.44),vec3(.40,.36,.28),smoothstep(2.3,.3,w.y+n));rf=.10*smoothstep(1.4,.3,w.y);return L2(mix(g*vec3(.95,1.,.80),c,smoothstep(2.95,2.35,w.y+.6*(n2-.5))));}
  float bk=smoothstep(.12,.40,gE+.16*(n2-.5));if(bk<1.&&w.y<3.66){float u=p.x+6.*sin(p.y/70.)+.22*p.y,v=p.y+5.*sin(p.x/85.)-.22*p.x,j=floor(v/23.),a=u/36.+((int(j)&1)==1?.5:0.),i=floor(a),fu=(a-i)*36.,fv=(v/23.-j)*23.,ed=min(min(fu,36.-fu),min(fv,23.-fv));
   int q=(int(i)+512)*374761393+(int(j)+512)*668265263;q=(q^int(uint(q)>>13))*1274126177;q=int(uint(q)>>16)&255;bool vg=realK<.5&&length(p-vec2(262.,-4120.))<230.;int t=vg?(q<96?4:q<156?6:q<206?2:1):q<92?0:q<136?1:q<176?2:q<200?3:q<222?4:5;float r=float(q)/255.,far=smoothstep(16.,34.,D),st=texture(nz,vec2(u*.9,v*.05)).r,sp_=texture(nz,p*1.7).g;vec3 e=T(p,.31,10.,hh)*vec3(.84,.70,.54);h=mix(h,hh,.6);
   if(t==0)c=mix(e*.8,vec3(.70,.55,.24),.35+.65*far)*(.72+.40*st+.22*(sp_-.5));else if(t==1)c=mix(e*.75,vec3(.30,.44,.11),.35+.65*far)*(.70+.44*st+.26*(sp_-.5));else if(t==2)c=mix(mix(e*.8,vec3(.28,.40,.10),.5),mix(vec3(.34,.44,.10),vec3(.90,.74,.10),smoothstep(.34,.56,sp_*.6+n2*.4)),.25+.75*far);
   else if(t==3){c=e*(.80+.30*smoothstep(.2,.8,abs(sin(v*2.6)))*(1.-far*.7));c=mix(c,vec3(.66,.56,.34),.30*n2);}else if(t==4){float s=abs(fract((p.y+.22*p.x)*.5)-.5);c=mix(e*.92,vec3(.27,.42,.13)*(.7+.6*sp_),smoothstep(.20,.32,s)*(.45+.4*far));}
   else if(t==5){c=mix(e*.52,vec3(.20,.24,.17),.5);rf=.42;gl=140.;sp=.35;h=.5;float s=smoothstep(.55,.75,sp_);c=mix(c,vec3(.32,.46,.14),s*(.25+.40*far));rf*=1.-s*.7;}else{float s=abs(fract((p.y+.22*p.x)/1.7)-.5);c=mix(e*.85,mix(vec3(.25,.38,.11),mix(vec3(.95,.46,.06),vec3(.96,.76,.12),step(.5,r)),smoothstep(.45,.62,sp_)),smoothstep(.16,.26,s)*(.4+.5*far));}
   c*=mix(.90,1.10,n3)*(.94+.12*r);float b=smoothstep(.80,.42,ed+.30*(n2-.5));c=mix(c,g*vec3(1.04,1.,.78),b);h=mix(h,.5,b*.5);}
  else c=g;
  vec3 d=dust(p,n,n2,hh)*vec3(.89,.87,.82);if(realK>.5){float zp_=smoothstep(210.,120.,length(p-vec2(-11214.,clamp(p.y,10900.,15370.))));d=mix(d,vec3(dot(d,vec3(.36)))*vec3(1.10,.93,.73),zp_);}float k=smoothstep(.40,.80,gE+.34*(n-.5)+.22*(n2-.5));c=mix(mix(c,g,bk),d,k*.92);h=mix(h,hh,k);
  if(realK<.5&&abs(p.x+196.)<94.&&p.y>-4832.&&p.y<-4745.){float hb;vec3 b=mix(bricks(p,n,hb)*vec3(.80,.86,.88),T(p,.4,3.,hb)*vec3(.84,.81,.76),smoothstep(.40,.50,texture(nz,p*.021).g));c=mix(c,mix(b,d,smoothstep(.56,.72,n*.6+n2*.4)*.7),smoothstep(94.,86.,abs(p.x+196.))*smoothstep(-4745.,-4751.,p.y));h=hb;}else if(realK<.5&&p.y<-4826.&&abs(p.x-30.)<340.&&p.y>-5346.){c=mix(c,mix(d,bricks(p,n,hh),smoothstep(.50,.62,n)),.45*k);}
  return L2(c);}
vec3 ground(vec3 w,out float sp,out float gl,out float rf,out float h){
  vec2 p=w.xz;sp=0.;gl=20.;rf=0.;h=.5;vec3 c;if(realK>.5){float D=length(eye-w),n=texture(nz,p*.012).r,n2=texture(nz,p*.071).g,hh;vec3 c=gram(w,sp,gl,rf,h);float wd=gX.y;if(wd>.05&&w.y>2.9){vec3 f=lawn(p,hh)*mix(vec3(.80,.86,.62),vec3(.62,.70,.46),n)*mix(1.,.80,smoothstep(.4,.7,n2));float wk_=smoothstep(.15,.6,wd+.3*(n2-.5))*(1.-smoothstep(.45,.8,gE));c=mix(c,L2(f),wk_);rf*=1.-smoothstep(.04,.2,wd);sp*=1.-wk_;}
   float f=smoothstep(300.,1300.,D);vec3 fr=mix(vec3(.150,.185,.055),vec3(.075,.115,.035),clamp(wd*1.4,0.,1.));rf*=1.-f*.6;c=mix(c,fr,f*.55);if(gX.x>.02){float s_=smoothstep(.30,.62,gX.x+.35*(n-.5)+.2*(n2-.5));if(s_>.0){float g2,r2,h2;vec3 b=beach(p,sp,g2,r2,h2);float wt=smoothstep(1.3,.2,w.y);b=T(p,.16,0.,h2)*(.92+.2*n)*mix(vec3(1.),vec3(.66,.58,.47),wt);c=mix(c,L2(b),s_);rf=mix(rf,.16*wt,s_);h=mix(h,h2,s_);}}return c;}
  if(p.x>4170.&&p.y<62.)return hills(w,sp,gl,rf,h);if(p.y<-2816.){float D=length(eye-w);vec3 c=gram(w,sp,gl,rf,h);float f=smoothstep(260.,1150.,D);rf*=1.-f*.6;return mix(c,vec3(.135,.180,.052),f*.72);}
    if(p.y>62.){/* islands */float n=texture(nz,p*.02).r,hh;c=T(p,.16,0.,h);c=mix(c,T(p.yx,.037,0.,h),.4);c*=.92+.2*n;float k=smoothstep(.75,.15,w.y+.25*(n-.5));c*=mix(vec3(1),vec3(.70,.61,.49),k);rf=.16*k;gl=60.;if(p.x>2000.)c=mix(c,lawn(p,hh)*vec3(.95,1.05,.85),smoothstep(1.75,2.25,w.y+1.1*(n-.5)));return L2(c);}
    if(w.y<3.72&&p.y<-95.){float n=texture(nz,p*.05).r;c=T(p,.16,0.,h);if(abs(p.x-3520.)<140.)return L2(mix(lawn(p,h),c*vec3(.8,.76,.62),smoothstep(3.7,3.2,w.y)));c*=mix(vec3(.62,.57,.46),vec3(.42,.38,.30),smoothstep(2.2,.4,w.y+n));rf=.10*smoothstep(1.5,.3,w.y);return L2(c);}
    float ax=abs(p.x);
    if(nowK>.5&&w.y>.9&&today(w,sp,rf,h,c))return L2(c);
    if(p.x>3.55&&p.x<122.&&p.y<-1334.&&p.y>-1466.){/* the bus terminal: brick laid flat, oil, dust */float n=texture(nz,p*.05).r,n2=texture(nz,p*.31).g,hh;c=mix(bricks(p,n,h),dust(p,n,n2,hh),smoothstep(.50,.66,n*.6+n2*.4));c*=1.-.45*smoothstep(.64,.74,texture(nz,p*.13+.2).g);c=mix(dust(p,n,n2,hh),c,smoothstep(8.6,10.4,p.x));if(p.x>7.)return L2(c);}
    if(p.y<-1226.&&ax<30.&&!(p.y>-1908.&&p.y<-1712.&&w.y<4.6)){/* the old road beyond the gate: one worn strip of asphalt, dusty edges */
      float n=texture(nz,p*.06).r,n2=texture(nz,p*.31).g,t=nowK>.5?0.:smoothstep(-1262.,-1230.,p.y),hw=mix(3.55,11.,t);bool br=p.y>-1930.&&p.y<-1690.&&ax<5.45;
      float e=ax-hw+(br?0.:(n-.5)*.16+(n2-.5)*.08);float hh;vec3 a=fresh(p,ax,sp,h);
      
      if(fract(p.y/8.)<.42)a=paint(a,ax-.06,vec3(.95,.95,.92),.03);a=paint(a,abs(ax-(br?3.45:hw-.34))-.055,vec3(.94,.94,.91),.03);
      if(br){c=ax<3.9?a:T(p,.4,3.,h)*vec3(1.05,1.02,.96);return L2(c);}
      vec3 d=dust(p,n,n2,hh);
      float bz=max(smoothstep(-1545.,-1575.,p.y)*smoothstep(-1700.,-1680.,p.y),smoothstep(-1945.,-1960.,p.y)*smoothstep(-2100.,-2080.,p.y));bz=max(bz,smoothstep(-1318.,-1334.,p.y)*smoothstep(-1482.,-1466.,p.y));bool yd=p.x<0.&&p.y<-2290.&&p.y>-2374.;float sh=mix(2.6,16.,bz)+3.*(n-.5);
      c=mix(d,lawn(p,hh)*vec3(1.02,.95,.80),yd&&!(ax<13.&&p.y>-2338.&&p.y<-2314.)?0.:smoothstep(sh-1.,sh+1.6,ax-hw));c=mix(a,c,smoothstep(-.06,.10,e));sp*=1.-smoothstep(-.1,.1,e);
      if(yd)c=mix(c,yard(p,hh),smoothstep(5.,13.,ax+5.*(n-.5))*smoothstep(-2290.,-2296.,p.y)*smoothstep(-2374.,-2368.,p.y)*(1.-smoothstep(20.,14.,ax)*0.));if(!yd||ax<14.)return L2(c);}
    if(p.x<-14.&&p.x>-80.&&p.y<-2286.&&p.y>-2378.){/* the yard of the filling station: brick chips and dust */float n=texture(nz,p*.045).r,q=min(min(p.x+80.,-2286.-p.y),p.y+2378.);float hh;c=mix(lawn(p,hh),yard(p,h),smoothstep(0.,5.,q+3.*(n-.5)));return L2(c);}
    if(ax>690.&&p.y>-140.&&p.y<-95.&&p.x<3930.&&p.x>-2665.){/* marine drive */float d=p.y+118.,e=min(min(length(p-vec2(3905,-118)),length(p-vec2(-2640,-118))),length(vec2(ax,p.y)-vec2(705,-118)));bool in_=p.x<3905.&&p.x>-2640.&&ax>705.;
      if(e<13.5){c=e<3.4?lawn(p,h):fresh(p,9.,sp,h);if(e>3.4)c=paint(paint(c,abs(e-12.9)-.07,vec3(.93),.03),abs(e-4.)-.09,vec3(.95,.78,.2),.03);return L2(c);}
      if(in_&&abs(d)<4.5){c=fresh(p,9.,sp,h);if(fract(p.x/9.)<.5)c=paint(c,abs(d)-.08,vec3(.95,.80,.25),.03);c=paint(c,abs(abs(d)-4.05)-.07,vec3(.93),.03);return L2(c);}
      if(in_&&abs(d)<4.8){c=T(p,.5,3.,h)*mix(vec3(1.5),vec3(.32),step(.5,fract(p.x/1.6)));return L2(c);}
      if(in_&&d>0.&&d<9.4){c=T(p,.5,6.,h);vec2 g=vec2(fract(p.x/6.),d);vec3 k=vec3(1.10,1.02,.90);if(abs(d-7.1-.7*sin(p.x*.35))<.28)k=vec3(.40,.66,.74)*1.15;if(d<5.2||d>9.)k=vec3(.84,.52,.40);c*=k;return L2(c);}
      if(in_&&d<0.&&d>-6.9){c=asphalt(p,sp,h)*vec3(1.75,.80,.62)*1.2;c=paint(c,abs(d+5.85)-.05,vec3(.95),.03);if(abs(d+5.85)<.06&&fract(p.x/3.)<.45)c=vec3(.95);return L2(c);}}
    {float q=min(p.y>-215.&&p.y<-104.?abs(ax-705.):99.,p.y>-474.&&p.y<-104.?abs(p.x-1650.):99.);if(q<3.4){c=asphalt(p,sp,h);c=paint(c,abs(q-3.1)-.06,vec3(.93),.03);return L2(c);}}
    if(p.x>26.&&p.x<196.&&(p.y>-1753.&&p.y<-1690.||p.y<-1867.&&p.y>-1936.)){{float n=texture(nz,p*.04).r,n2=texture(nz,p*.3).g,hh;c=mix(T(p,.4,3.,h)*vec3(.80,.77,.71),dust(p,n,n2,hh)*.8,smoothstep(.48,.66,n*.7+n2*.3));}vec2 g=abs(fract(p/6.)-.5);if(max(g.x,g.y)>.494)c*=.6;rf=.06*smoothstep(.62,.72,texture(nz,p*.03+.2).r);return L2(c);}
    {float d=abs(p.y+1810.);if(d<182.&&p.x>-336.&&p.x<344.){/* trodden mud of the fishing villages */float n=texture(nz,p*.05).r,n2=texture(nz,p*.4).g,hh,q=min(min(p.x+336.,344.-p.x)*.4,182.-d);c=dust(p,n,n2,h)*mix(vec3(.66,.62,.58),vec3(.92,.90,.86),n);float w_=smoothstep(.70,.76,texture(nz,p*.05+.2).r);c*=1.-.35*w_;c=mix(lawn(p,hh)*vec3(1.,.95,.8),c,smoothstep(0.,9.,q+9.*(n-.5)));return L2(c);}}
    if(p.x>3200.&&p.x<3860.&&p.y<-140.&&p.y>-560.){float n=texture(nz,p*.012).r,q=p.x-3520.-3.*sin(p.y*.05);c=lawn(p,h)*mix(vec3(.86,1.10,.62),vec3(1.12,1.20,.66),n);c*=mix(.80,1.16,smoothstep(4.,17.,w.y));if(abs(q)<1.5&&p.y>-280.)c=T(p,.5,6.,h)*vec3(1.05,.95,.80);return L2(c);}
    {float q=min(p.y<-126.&&p.y>-262.?min(abs(p.x-1900.-6.*sin(p.y/22.)),abs(p.x+1950.-6.*sin(p.y/22.))):99.,min(length(p-vec2(1900,-240)),length(p-vec2(-1950,-240)))-11.);if(q<1.5){float n=texture(nz,p*.11).g;c=mix(T(p,.16,0.,h)*vec3(.80,.68,.52),lawn(p,h),smoothstep(.6,1.5,q+n-.4));return L2(c);}}
    if(p.x>1536.&&p.x<1664.&&p.y<-487.&&p.y>-560.){c=lawn(p,h);if(p.y>-512.&&abs(p.x-1600.)<5.||p.y>-497.&&p.y<-492.&&abs(p.x-1600.)<52.)c=T(p,.5,6.,h)*vec3(1.06,.98,.86);return L2(c);}
    if(p.y>-450.&&p.y<-126.&&(p.x>1660.&&p.x<2580.||p.x<-1540.&&p.x>-2600.)||p.x<-2950.&&p.y<-80.){float n=texture(nz,p*.03).r;c=mix(lawn(p,h)*vec3(.72,.80,.62),T(p,.16,0.,h)*vec3(.50,.42,.32),smoothstep(.45,.62,n)*.7);return L2(c);}
    if(p.y>-66.)return L2(beach(p,sp,gl,rf,h));
    if((abs(p.x)>640.||nowK>.5)&&p.y>-140.){float k=smoothstep(-92.,-74.,p.y+16.*(texture(nz,p*.012).r-.5)*2.);float hh;vec3 a=lawn(p,h)*vec3(1.05,1.,.8),b=T(p,.16,0.,hh);return L2(mix(a,b,k));}
    if(p.y>-100.){
      if(p.y>-84.5)c=T(p.yx,.5,4.,h)*1.18;
      else{c=T(p,.5,6.,h);float b=step(.92,fract(p.x/8.));vec3 k=mix(vec3(1.08,1.02,.92),vec3(.86,.55,.42),b);if(p.y<-97.||p.y>-86.)k=vec3(.62,.72,.74)*1.2;c*=k;}
      return L2(c);}
    float R=length(p-vec2(0,-480.));
    if(R<46.){ if(R<15.){c=lawn(p,h);if(R>12.8)c=T(p,.5,6.,h);return L2(c);}
      if(R<28.){c=asphalt(p,sp,h);c=paint(c,abs(R-15.5)-.07,vec3(.95,.78,.2),.03);if(fract(atan(p.y+480.,p.x)*12.)<.5)c=paint(c,abs(R-21.7)-.07,vec3(.93),.03);return L2(c);}}
    if(p.y<-480.&&abs(p.x)<21.&&w.y>3.7){c=blvd(p,p,sp,h);
      if(R<46.&&abs(p.x)>3.2&&abs(p.x)<11.)c=zebra(c,vec2(p.x,p.y+519.),11.,1.8);
      if(R<46.&&abs(p.x)<=3.2)c=T(p,.5,6.,h);return L2(c);}
    if(abs(p.y+480.)<13.&&abs(p.x)>10.){float a=abs(p.y+480.);if(a<7.){c=asphalt(p,sp,h);if(fract(p.x/8.)<.45)c=paint(c,a-.07,vec3(.93),.03);c=paint(c,abs(a-6.6)-.06,vec3(.93),.03);c=zebra(c,vec2(p.y+480.,abs(p.x)-39.),7.,1.8);}
      else if(a<8.6)c=lawn(p,h);else c=T(p,.5,6.,h)*vec3(1.05,1.,.93);return L2(c);}
    if(R<46.){c=T(p,.5,6.,h);return L2(c);}
    if(abs(p.x)<15.&&p.y>-480.){
      c=T(p,.5,6.,h);float g=length((fract(p/vec2(30.,24.)+.5)-.5)*vec2(30.,24.));vec3 k=vec3(1.06,.99,.90);if(abs(p.x)<4.){k=vec3(1.12,1.08,1.02);float z=abs(fract(p.y/12.+abs(p.x)/16.)-.5);if(z<.08)k=vec3(.80,.40,.32);}
      if(abs(abs(p.x)-4.2)<.25)k=vec3(.45,.52,.56);if(abs(g-5.5)<.35)k=vec3(.35,.55,.62)*1.2;c*=k;return L2(c);}
    float la=min(abs(p.y+215.),abs(p.y+318.));if(p.y<-440.)la=min(la,min(abs(p.y+585.),abs(p.y+700.)));float lx=min(min(abs(abs(p.x)-150.),abs(abs(p.x)-330.)),abs(abs(p.x)-560.));if(p.y>-205.)lx=99.;
    float l=min(la,lx);if(l<3.4&&p.y>-1000.&&abs(p.x)<900.){c=asphalt(p,sp,h);c=paint(c,abs(l-3.1)-.06,vec3(.93),.03);return L2(c);}
    if(l<5.2&&p.y>-1000.&&abs(p.x)<900.){c=T(p,.5,6.,h);return L2(c);}
    c=lawn(p,h);if((p.y<-1000.||abs(p.x)>1000.)&&abs(p.x)>60.&&(p.y<-560.||p.x<3190.)){
      vec2 g=p+30.*(vec2(texture(nz,p*.0007).r,texture(nz,p*.0007+.4).r)-.5);vec2 id=floor(g/vec2(46.,34.));vec2 f=abs(fract(g/vec2(46.,34.))-.5);float r=texture(nz,id*.137+.21).b;
      c*=mix(vec3(1.05,1.12,.65),vec3(.82,.98,.8),smoothstep(.4,.6,r));c=mix(c,vec3(.80,.72,.34)*(.8+.3*h),smoothstep(.60,.66,r)*.75);if(f.x>.485||f.y>.48)c=vec3(.45,.50,.24);}
    return L2(c);
}`;
const HV='#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DArray;\n';
const VS=(sk,sh)=>HV+(sk?'#define SK\n':'')+(sh?'#define SH\n':'')+`
layout(location=0) in vec3 pos;layout(location=1) in vec2 ma;layout(location=2) in vec3 nrm;layout(location=3) in float slot;layout(location=5) in vec3 col;
#ifdef SK
layout(location=4) in vec4 jn;layout(location=6) in vec4 wt;layout(location=12) in vec4 pf;uniform highp sampler2D pal;
#ifndef SH
out vec3 rn;flat out float pat;
#endif
#else
layout(location=4) in vec2 uv;
#endif
layout(location=7) in vec4 i0;layout(location=8) in vec4 i1;layout(location=9) in vec4 i2;layout(location=10) in vec4 ca;layout(location=11) in vec4 cb;
uniform mat4 VP;uniform float ps,wind,gp;
#ifndef SH
uniform vec3 eye;
#endif
#ifndef SH
uniform float time;out vec3 wp,wn,vc,lp;out float ao;flat out vec3 vb,va;
#endif
out vec2 vuv;flat out ivec2 ms;
void main(){int m=int(ma.x+.5),sl=int(slot+.5);vec3 p=pos*ps,n=nrm;ms=ivec2(m,sl);
#ifdef SK
 vec4 A=vec4(0),B=vec4(0),C=vec4(0);int ra=int(pf.x+.5),rb=int(pf.y+.5);for(int k=0;k<4;k++){if(wt[k]<.004)continue;int j=int(jn[k]+.5)*3;A+=wt[k]*mix(texelFetch(pal,ivec2(j,ra),0),texelFetch(pal,ivec2(j,rb),0),pf.z);B+=wt[k]*mix(texelFetch(pal,ivec2(j+1,ra),0),texelFetch(pal,ivec2(j+1,rb),0),pf.z);C+=wt[k]*mix(texelFetch(pal,ivec2(j+2,ra),0),texelFetch(pal,ivec2(j+2,rb),0),pf.z);}
 vec3 l0=p;vec4 P=vec4(p,1);p=vec3(dot(A,P),dot(B,P),dot(C,P));n=vec3(dot(A.xyz,n),dot(B.xyz,n),dot(C.xyz,n));vuv=l0.xy;
#ifndef SH
 rn=nrm;pat=pf.w;
#endif
#else
 vec3 l0=p;vuv=uv;
#ifndef SH
 if(m==4){float a=time*1.7+i0.w*.21+i2.w*.17;float k=wind*p.y*p.y*.0011*(1.+.6*sin(a*.37));p.x+=k*sin(a)+wind*.018*sin(a*3.1+p.z*2.);p.z+=k*.6*cos(a*.8);p.y+=wind*.02*sin(a*2.6+p.x*2.);}
#endif
#endif
 vec4 q=vec4(p,1);vec3 w=vec3(dot(i0,q),dot(i1,q),dot(i2,q));
#ifdef SH
 gl_Position=gp>.5&&m!=47?vec4(2.,2.,2.,1.):VP*vec4(w,1);
#else
 bool id_=i0.w==0.&&i2.w==0.;vec3 rl=id_?w-eye:vec3(dot(i0.xyz,p),dot(i1.xyz,p),dot(i2.xyz,p))+(vec3(i0.w,i1.w,i2.w)-eye);gl_Position=gp>.5&&m!=47?vec4(2.,2.,2.,1.):VP*vec4(rl,1);
#endif

#ifndef SH
 wp=w;lp=l0;wn=vec3(dot(i0.xyz,n),dot(i1.xyz,n),dot(i2.xyz,n));ao=ma.y/255.;vec3 a_=ca.rgb*1.5,b_=cb.rgb*1.5;vb=b_;va=a_;vc=col*1.4;
 if(m==4)vc*=a_;else if(sl==1)vc*=a_;else if(sl==2)vc*=b_;
#ifdef SK
 else if(sl==3)vc=vec3(.72+.42*ca.a);else if(sl==4)vc*=mix(mix(b_,a_.brg,.5),vec3(.95,.85,.6),.25);
#endif
#endif
}`;
const SF=HV+`in vec2 vuv;flat in ivec2 ms;uniform highp sampler2DArray fola;void main(){if(ms.x==4&&textureLod(fola,vec3(vuv,float(ms.y)),2.).r<.42)discard;}`;
const FS=sk=>HV+(sk?'#define SK\n':'')+`
in vec3 wp,wn,vc,lp;in vec2 vuv;in float ao;flat in ivec2 ms;flat in vec3 vb,va;out vec4 o;
uniform highp sampler2DArray fol,fola;uniform sampler2D sgn,sg2,sg3,scr;uniform vec4 faceK,tileK;uniform int nC;uniform vec4 CA[8];uniform vec2 CB[8];uniform vec2 eyeK;uniform vec3 skinC;uniform float lowK,hemK,btnK;uniform vec4 clB,fin;uniform vec2 clY;uniform float gp,a2c;`+COM+SHAD+(sk?'':GROUND)+`
vec3 bump(vec3 N,float h,float k){vec3 dx=dFdx(wp),dy=dFdy(wp);float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(dy,N),r2=cross(N,dx);float d=dot(dx,r1);vec3 g=sign(d)*(hx*r1+hy*r2);return normalize(abs(d)*N-g*k);}
#ifdef SK
in vec3 rn;flat in float pat;
/* cloth keeps its pattern unstretched: it is laid on from the front, the side or above, whichever the surface faces */
vec2 lay(){vec3 a=abs(rn);return a.z>=a.x&&a.z>=a.y*.8?lp.xy:a.x>=a.y*.8?lp.zy:lp.xz;}
vec3 folds(vec3 N,float y,float k){/* long soft folds, steeper low down, pulled aslant over the body */float a=atan(lp.x,lp.z+.001),u=a*(y<.85?3.1:2.2)+(y<.85?0.:lp.y*5.5*sign(lp.x)),w=texture(nz,vec2(a*.21,lp.y*.55)).r*5.;float s=sin(u*2.6+w),t=sin(u*5.3-w*1.7+1.3);vec3 T=normalize(vec3(lp.z+.001,0.,-lp.x));return normalize(N+T*(cos(u*2.6+w)*.55+cos(u*5.3-w*1.7+1.3)*.35)*k*(.6+.4*s*t));}
float cre=0.;vec3 crease(vec3 N,vec2 q,float k){float y=lp.y-lowK;cre=k;N=folds(N,y,k*(y<1.0?.62:.34)*(1.-smoothstep(9.,20.,length(eye-wp))));vec2 g=texture(nz,q*vec2(1.7,.8)).ba-.5+(texture(nz,q*vec2(4.3,2.1)+.3).ba-.5)*.6;return normalize(N+vec3(g.x,g.y*.6,g.x*.7)*k);}
#endif
vec3 lin(vec3 c){return c*c*(.18+.82*c);}
void main(){if(clY.y>clY.x&&wp.y>clY.x&&wp.y<clY.y&&abs(wp.x-clB.x)<clB.w&&wp.z>clB.y&&wp.z<clB.z)discard;int m=ms.x;if(m==47&&gp<.5)discard;float ga=1.;if(ms.y==7&&a2c>.5)ga=clamp(.030/max(length(fwidth(wp)),1e-4),.14,1.);vec3 N=normalize(wn);vec3 V=normalize(eye-wp);float dist=length(eye-wp);
 vec3 al=vc;float sp=0.,gl=20.,rf=0.,sss=0.,A=ao,tr=0.,wrap=0.,sha=1.;vec3 em=vec3(0);vec3 Ng=gl_FrontFacing?N:-N;
#ifdef SK
 if(dot(N,V)<0.)N=-N;
 vec2 q2=lay();float fy=lp.y-lowK;float fill=0.,rim=0.;float near=1.-smoothstep(14.,30.,dist);
 if(m==25||m==28){al=mix(vec3(dot(skinC,vec3(.33))),skinC,.86);if(m==25){vec2 f=vec2(lp.x-faceK.x,lp.y-faceK.y)/faceK.z;f.y=1.-f.y;float k=smoothstep(.03,.065,lp.z);if(f.x>0.&&f.x<1.&&f.y>0.&&f.y<1.)al=mix(al,textureLod(scr,tileK.xy+f*tileK.zw,clamp(log2(dist*.9),0.,3.)).rgb,k);al=mix(vec3(dot(al,vec3(.33))),al,1.-.12*k);}
   float po=texture(nz,lp.xy*31.+lp.z*17.).r;al*=vc*(.93+.13*po);if(m==25&&faceK.w>.5){/* men differ: clean, stubble, moustache, beard */vec2 f=vec2((lp.x-faceK.x)/faceK.z,(lp.y-faceK.y)/faceK.z);float jw=smoothstep(.40,.26,f.y+.10*abs(f.x)*2.-.10)*smoothstep(-.02,.10,f.y+.06)*smoothstep(.01,.05,lp.z),ml=smoothstep(.055,.03,length((f-vec2(0.,.27))*vec2(.55,1.6))),mu=smoothstep(.045,.02,abs(f.y-.345+.35*f.x*f.x))*smoothstep(.17,.11,abs(f.x))*smoothstep(.05,.08,lp.z);float k=pat<1.5?.0:pat<2.5?.20*jw:pat<3.5?.75*mu+.16*jw:pat<4.5?.68*jw+.7*mu:.30*jw;k*=(1.-ml*.9)*(.72+.5*texture(nz,lp.xy*90.).r);al=mix(al,vec3(.075,.055,.045),clamp(k,0.,.86));}
  N=normalize(N+(vec3(texture(nz,lp.xy*14.).ba,texture(nz,lp.zy*14.).b)-.5)*.10);sp=.15*smoothstep(.02,.14,dot(al,vec3(.33)));gl=20.;wrap=.46;tr=.16;fill=.26;rim=.14;sss=1.;}
 else if(m==26){vec2 q=vec2(abs(lp.x)-eyeK.x,lp.y-eyeK.y);float r=length(q);al=mix(vec3(.80,.77,.74),vec3(.66,.48,.43),smoothstep(.008,.017,abs(q.x))*.35);float ir=1.-smoothstep(.0066,.0072,r);al=mix(al,mix(vec3(.23,.125,.07),vec3(.07,.04,.025),smoothstep(.0045,.007,r)),ir);al=mix(al,vec3(.01),1.-smoothstep(.0027,.0033,r));al*=.62+.38*smoothstep(.008,-.004,q.y);em=vec3(.75)*(1.-smoothstep(.0008,.0016,length(q-vec2(.0022*sign(lp.x),.0026))))*(1.-night*.7);sp=.4;gl=90.;fill=.25;}
 else if(m==27||m==41){if(ao<.995){float hs=texture(nz,vec2(atan(lp.x,lp.z+.02)*7.,lp.y*.9)).g*.62+texture(nz,vec2(lp.x*31.,lp.y*2.5)).r*.38;if(ms.y==6)hs=.30+(texture(nz,vec2((lp.x+lp.z)*34.+lp.y*3.,lp.y*5.)).g*.6+texture(nz,vec2((lp.x-lp.z)*71.,lp.y*11.)).r*.4-.30)*1.15;if(m==41)hs=.30+(hs-.30)*.45+.22*texture(nz,vec2(lp.x*70.,lp.y*6.)).r;if(ao<clamp((hs-.30)*2.1,.03,.93))discard;A=1.;}float st=texture(nz,vec2(atan(lp.x,lp.z+.02)*2.6,lp.y*.55)).g,s2=texture(nz,vec2(lp.x*9.,lp.y*.8+lp.z*.6)).r;vec3 Tq=vec3(0);if(m==41){vec2 c=vec2(lp.y-eyeK.y-.01,lp.z+.02);float ph=atan(c.x,c.y),ax=abs(lp.x);st=texture(nz,vec2(ph*1.5+ax*.9,lp.x*1.6)).g;s2=texture(nz,vec2(ph*6.5+ax*3.,lp.x*3.)).r;Tq=cross(vec3(0,-c.y,c.x)/max(length(c),.01),N);}float h=mix(st,s2,.5);al*=.62+.85*h;
   /* light runs along the strands, not round the head */
   vec3 T=m==41?normalize(Tq+vec3(1e-4)):mix(vec3(0,-1,0),vec3(0,-.25,-1),smoothstep(.25,.85,N.y));T=normalize(T-N*dot(T,N)+N*(h-.5)*.7);vec3 Hh=normalize(sunD+V);float th=dot(T,Hh);float k=sqrt(max(1.-th*th,0.));float NLh=max(dot(N,sunD),0.);em=(m==27?.38:1.)*(sunC*(pow(k,60.)*.16+pow(k,14.)*.05)*NLh+ambZ*pow(sqrt(max(1.-pow(dot(T,normalize(vec3(0,1,0)+V)),2.),0.)),18.)*.07)*(m==41?vec3(.50,.52,.58):vc.r<.11?vec3(.50,.50,.53):vec3(1.,.90,.78));wrap=.25;fill=.22;rim=.10;}
 else if(m==29){al*=.86+.26*texture(nz,q2*vec2(7.,2.)).r;if(dist<1.6)al*=.95+.08*step(.5,fract((q2.x+q2.y)*330.));al=mix(al,al*1.35+.05,(1.-smoothstep(.05,.22,abs(fy-.62)))*.30*smoothstep(0.,.05,lp.z)*smoothstep(.02,.07,abs(lp.x)));al*=1.-.22*(1.-smoothstep(.002,.005,abs(fy-.115)))*near;N=crease(N,q2,.30);fill=.10;}
 else if(m==30){al*=.95+.09*texture(nz,q2*5.).r;if(ms.y==1){vec2 g=fract(q2*17.);
   if(pat<1.5){float c=step(.80,g.x)+step(.80,g.y);al*=1.-.17*c*max(near,.4);}else if(pat<2.5){al=mix(al,vec3(.94,.92,.88),step(.72,fract(q2.x*24.))*.75*near);}else if(pat<3.5){al=mix(al,al*.45+.02,step(.5,fract(q2.y*7.+.15)));}
   else if(pat>5.5){float y=min(abs(lp.y-.30),abs(lp.y-.44));al=mix(al,vec3(.80,.84,.20),step(y,.030));al=mix(al,vec3(.92,.93,.94),step(y,.012));}
    else if(pat<4.5){float d=length(fract(q2*15.+vec2(.5*mod(floor(q2.y*15.),2.),0.))-.5);al=mix(al,vec3(.95),step(d,.14)*near);}
   if(btnK>.5&&lp.z>.02&&abs(lp.x)<.018){al*=.92;float b=fract(lp.y*9.);if(abs(lp.x)<.006&&abs(b-.5)<.055)al=vec3(.95);}}N=crease(N,q2,.34);sp=.03;wrap=.14;fill=.12;rim=.08;}
 else if(m==31){vec2 g=q2*19.;g.x+=.5*mod(floor(g.y),2.);vec2 id=floor(g),f=fract(g)-.5;float r=length(f),a=atan(f.y,f.x)+id.x*2.1+id.y;vec3 k=mix(vec3(.97,.84,.52),vec3(.98,.95,.90),step(3.5,pat));
   if(pat<2.5||pat>3.5){al=mix(al,k,(1.-smoothstep(.0,.03,r-.17-.08*cos(a*5.)))*.85*near);al=mix(al,vec3(.86,.30,.28),step(r,.06)*near);vec2 g2=abs(fract(g+.5)-.5);al=mix(al,al*1.25+.03,step(length(g2),.07)*near);}
   float hb=fy-hemK;float bd=1.-smoothstep(.040,.044,hb);vec3 bc=mix(vec3(.93,.70,.28),mix(vec3(.62,.12,.26),vec3(.10,.22,.40),step(3.5,pat)),step(.5,fract((q2.x+q2.y*0.)*26.+abs(fract(hb*24.)-.5))));al=mix(al,mix(vec3(.93,.74,.34),bc,step(.007,abs(hb-.022)-.010)),bd);N=crease(N,q2,.36);sp=.05;wrap=.14;fill=.13;rim=.10;}
 else if(m==32){al=mix(vc,vec3(.93,.46,.16),step(.5,2.-pat)*step(pat,1.5));al*=.92+.16*texture(nz,q2*4.).r;float b=fract(lp.y*7.);al=mix(al,vec3(.98,.84,.48),(step(.86,b)+step(.70,b)*step(b,.74))*.6);N=crease(N,q2,.40);sp=.10;tr=.18;wrap=.22;fill=.15;rim=.18;}
 else if(m==33||m==36){al*=.94+.10*texture(nz,q2*5.).r;N=crease(N,q2,m==36?.42:.36);sp=.03;wrap=.16;fill=.12;rim=.10;}
 else if(m==34){vec2 g=fract(q2*vec2(9.,9.));float c=step(.62,g.x)*.5+step(.62,g.y)*.5;al=mix(al,vec3(.90,.88,.82),c*.55);al=mix(al,vec3(.12,.30,.24),(step(.92,g.x)+step(.92,g.y))*.5);N=crease(N,q2,.40);wrap=.14;fill=.12;}
 else if(m==35){vec2 g=q2*15.;g.x+=.5*mod(floor(g.y),2.);float d=length(fract(g)-.5);al=mix(al,vec3(.96,.80,.42),step(d,.11)*.8*near);float z=smoothstep(.085,.075,fy);al=mix(al,vec3(.94,.74,.30)*(.75+.35*step(.5,fract(q2.x*40.))),z);al*=1.-.35*z*step(.030,fy)*step(fy,.042);N=crease(N,q2,.40);sp=.12;gl=12.;tr=.08;wrap=.18;fill=.13;rim=.14;}
 else if(m==37||m==39||m==40){/* an Indian salwar kameez: pink silk with gold sprigs, ivory cloth, worked zari borders */
   vec2 u=q2/(m==37?vec2(.60,.30):vec2(.34,.17));vec2 f=clamp(fract(u),vec2(.008,.016),vec2(.992,.984));al=textureLod(scr,vec2(.5,m==37?0.:.5)+f*.5,clamp(log2(length(fwidth(wp))*(m==37?1000.:1700.)),0.,3.)).rgb;
   float t=-1.,s=0.;if(m==40){t=(vc.x-.30)/.70;s=vc.y*36.;}else if(m==37&&fy-hemK<.075){t=(fy-hemK)/.075;s=q2.x*20.;}else if(m==39&&fy<.10&&fy>.062){al=vec3(.86,.60,.20)*(.75+.35*step(.5,fract(q2.x*60.)));}
   float zr=0.;if(t>=0.){t=clamp(t,0.,1.);float n2=1.-smoothstep(2.5,7.,dist),w=abs(t-.5)*2.;vec3 G=vec3(.95,.70,.26),R=vec3(.50,.015,.17);al=R;vec2 c=vec2(fract(s)-.5,(t-.5)*1.7);float r=length(c),a=atan(c.y,c.x),e=fwidth(r)*1.2+.01;
    float pt=.30+.09*cos(a*8.);zr=1.-smoothstep(pt-e,pt+e,r);vec2 c2=vec2(fract(s+.5)-.5,abs(c.y)-.42);zr=max(zr,1.-smoothstep(.12-e,.12+e,length(c2)));al=mix(al,G,zr);al=mix(al,vec3(.10,.42,.36),1.-smoothstep(.13-e,.13+e,r));al=mix(al,vec3(1.,.93,.74),1.-smoothstep(.06-e,.06+e,r));
    float b=smoothstep(.76,.80,w);al=mix(al,G*(.80+.30*step(.5,fract(s*6.))*n2),b);zr=max(zr,b);al=mix(al,R*.8,smoothstep(.86,.87,w)*(1.-smoothstep(.90,.91,w)));al*=1.+.22*n2*zr*(texture(nz,q2*60.).r-.5);}
   if(m==39){al*=.97+.06*texture(nz,q2*9.).r;tr=.10;}
   N=crease(N,q2,m==39?.40:.32);sp=.06+.16*zr;gl=16.;wrap=.18;fill=.14;rim=.12;}
 else if(m==42){/* washed denim shirt with white stitching: yoke, pockets, buttons, cuffs */
   float x=abs(lp.x),y=fy,fr=step(0.,lp.z),bd=step(x,.19),wv=1.-smoothstep(.7,1.5,dist),nr=1.-.85*smoothstep(1.8,5.,dist);
   float sl_=texture(nz,q2*vec2(23.,1.7)).r*.6+texture(nz,q2*vec2(7.,5.)).g*.4;float tw_=texture(nz,q2*vec2(61.,9.)).r;vec3 b=vec3(.215,.295,.425)*(.70+.38*sl_+.24*tw_);b*=1.+wv*.16*(step(.5,fract((q2.x+q2.y)*420.))-.5);
   float w1=exp(-pow((x-.104)/.040,2.)-pow((y-1.383)/.050,2.))*fr*1.15,w2=exp(-pow((x-.095)/.035,2.)-pow((y-1.13)/.09,2.))*fr*.7,w3=exp(-pow(x/.034,2.)-pow(max(abs(y-1.285)-.035,0.)/.045,2.))*(1.-fr)*step(y,1.352)*1.05,w4=exp(-pow((x-.33)/.05,2.))*.35;
   b=mix(b,vec3(.62,.71,.78)*(.74+.30*sl_+.16*tw_),clamp((w1+w2+w3+w4)*(.45+.45*sl_+.35*tw_),0.,.86));
   #define ST(d,al_) (smoothstep(.0013,.0005,abs(d))*step(.24,fract((al_)*230.)))
   float s=0.,sh_=0.,bt=0.;if(ms.y==6){s+=ST((1.-vc.y)*.045-.006,vc.x*.36)+ST((1.-abs(vc.x*2.-1.))*.18-.006,vc.y*.05)*step(.35,vc.y);b*=1.08-.25*smoothstep(.35,.0,vc.y);}else if(ms.y!=5){
   if(fr>.5&&bd>.5){float yk=x>.113?mix(1.404,1.418,(x-.113)/.071):mix(1.450,1.404,clamp((x-.078)/.035,0.,1.));if(x>.075&&abs(N.y)<.72){s+=ST(y-yk,x)+ST(y-yk+.006,x);sh_+=smoothstep(.012,.0,abs(y-yk+.002));}
    s+=ST(lp.x-.017,y)+ST(lp.x+.010,y)+ST(lp.x-.022,y);sh_+=smoothstep(.006,.0,abs(lp.x+.013));
    float fy_=1.300,fb=1.272-.016*(1.-abs(x-.105)/.043),pb=1.196-.014*(1.-abs(x-.105)/.043);float in_=step(abs(x-.105),.043);
    if(in_>.5){if(y<fy_+.002&&y>pb-.002){s+=ST(y-fy_+.003,x)+ST(y-fb-.003,x)+ST(y-pb-.003,x)+ST(y-pb-.009,x)+step(pb,y)*(ST(abs(x-.105)-.040,y)+ST(abs(x-.105)-.034,y)*step(y,fb))+ST(y-fb+.022,x)*step(y,fb);sh_+=smoothstep(.007,.0,abs(y-fb+.002))*1.2;}}
    float by=abs(fract((y-.87)/.100+.5)-.5)*.100;bt=max(smoothstep(.0068,.0056,length(vec2(lp.x-.003,by))),smoothstep(.0066,.0054,length(vec2(x-.105,y-1.266))));}
   if(fr<.5&&bd>.5){float yk=1.355+.012*(x/.18);s+=ST(y-yk,x)+ST(y-yk+.006,x);sh_+=smoothstep(.010,.0,abs(y-yk));if(y>1.378&&x<.041){s+=ST(x-.038,y)*step(1.402,y)+ST(y-1.384-.018*x/.038,x);}}
   s+=(ST(x-.186,y+lp.z)+ST(x-.192,y+lp.z))*step(1.24,y);s+=ST(y-.848,x)*step(x,.2);
   }else{if(x>.42){s+=ST(x-.440,q2.y+lp.z)+ST(x-.463,q2.y+lp.z);sh_+=smoothstep(.008,.0,abs(x-.436));}else s+=ST(ao*0.+y-1.452-.10*max(0.,.06-x)*0.,x);b*=1.07;}
   b*=1.-.38*clamp(sh_,0.,1.)*nr;b=mix(b,vec3(.80,.84,.88),clamp(s,0.,1.)*nr*.66);b=mix(b,vec3(.93,.93,.92),bt);al=b;N=crease(N,q2,.40);sp=mix(.02,.5,bt);wrap=.14;fill=.12;rim=.08;}
 else if(m==16){sp=1.2;gl=36.;rf=.34;}
 else if(m==23){sp=.35;gl=30.;fill=.05;}
#else
 if(m==0){float hh=0.;gNy=N.y;gE=realK>.5||wp.x>4170.||wp.z<-2816.?1.-ao:0.;gX=realK>.5?vuv:vec2(0);A=1.;al=ground(wp,sp,gl,rf,hh);if(dist<45.)N=bump(N,hh,.075*(1.-smoothstep(5.,26.,dist)));}
 else if(m==43){float hh=0.;A=1.;al=hroad(vuv,wp.xz,sp,hh);if(dist<45.)N=bump(N,hh,.052*(1.-smoothstep(5.,26.,dist)));}
 else if(m==47){/* car glass: one sees in, and the sky and the street lie on it */if(dot(N,V)<0.)N=-N;vec3 R=reflect(-V,N);float f=.045+.93*pow(1.-max(dot(N,V),0.),4.2);vec3 e=envc(R,1.2);em=e*min(f*1.15+.03,1.);al=vec3(.016,.022,.022);ga=clamp(vc.r+f*.95,0.,.97);sp=1.6;gl=420.;}
 else if(m==46){em=lin(min(vc,vec3(1.)))*1.6;al=vec3(.02);}
 else if(m==45){/* rock: beds of stone, cracks, moss on what faces up */vec3 q=wp;float n=texture(nz,q.xz*.11+q.y*.05).r,b=q.y*1.15+q.x*.34+q.z*.22+n*1.5,l=texture(nz,vec2(b*.21,q.x*.013+q.z*.017)).r,f=texture(nz,vec2(b*.9,(q.x-q.z)*.06)).g,h2=texture(nz,q.zy*.23+q.x*.1).r;al*=mix(vec3(.30,.31,.31),vec3(.66,.62,.55),smoothstep(.28,.72,l*.62+f*.38))*(.72+.55*h2);al=mix(al,al*vec3(1.32,.94,.68),smoothstep(.50,.68,texture(nz,q.xz*.035+q.y*.02).g)*.8);float ms_=smoothstep(.55,.85,N.y+.6*(n-.5));al=mix(al,vec3(.17,.22,.09)*(.7+.6*h2),ms_*.80);if(dist<40.)N=bump(N,l*.6+f*.4,.10*(1.-smoothstep(5.,28.,dist)));sp=.10*(1.-ms_);}
 else if(m==44){vec2 u=vec2(vuv.x*1.4,vuv.y*.55-time*1.15);float a=texture(nz,u*vec2(.55,.30)).r*.55+texture(nz,u*vec2(1.7,.8)+.4).g*.45;float ed=smoothstep(0.,.16,vuv.x+.18*(a-.5))*smoothstep(1.,.84,vuv.x-.18*(a-.5));if(ed*smoothstep(.22,.40,a)<.35)discard;al=mix(vec3(.62,.76,.80),vec3(1.),smoothstep(.38,.62,a));N=normalize(N+vec3(0,.6,0));wrap=.5;sp=.2;}
 else if(m==4){float al_=texture(fola,vec3(vuv,float(ms.y))).r;float lv=log2(max(max(length(dFdx(vuv)),length(dFdy(vuv)))*512.,1.));{float q=al_*(1.+lv*.22);if(a2c>.5){float w=max(fwidth(q),.02);ga=clamp((q-.5)/w+.5,0.,1.);if(ga<.06)discard;}else if(q<.5)discard;}vec4 t=texture(fol,vec3(vuv,float(ms.y)));al*=t.rgb;N=mix(N,-N,.35*smoothstep(.22,-.22,dot(N,V)));N=normalize(N+vec3(0,.12+.5*smoothstep(12.,70.,dist),0));float e=fract(sin(dot(floor(va.xy*400.),vec2(12.9,78.2)))*43758.5);al*=mix(vec3(.90,1.02,.98),vec3(1.12,1.0,.82),e);tr=.50;wrap=.30;sp=.040*A*smoothstep(.10,.55,t.g)*(1.-smoothstep(8.,34.,dist));gl=16.;sha=mix(.46,1.,smoothstep(.40,.90,A));}
 else{
  if(dot(N,V)<0.&&m!=12)N=-N;
  if(m==1||m==22){vec4 t=texture(tx,vec3((abs(N.y)>.7?wp.xz:vec2(wp.x+wp.z,wp.y))*.22,3.));al*=t.rgb*1.22;sp=.05;}
  else if(m==2){
    vec3 R=reflect(-V,N);vec3 sk=envc(R,2.);float f=.10+.80*pow(1.-max(dot(N,V),0.),4.);
    float h=fract(sin(dot(floor(wp/vec3(3.4,3.2,3.4)+.01),vec3(12.98,78.23,37.7)))*43758.5);
    vec3 cur=mix(vec3(.20,.27,.31),mix(vec3(.62,.55,.44),vec3(.55,.60,.62),h),step(.55,fract(h*7.3))*.7);
    al=cur*vc*.8;em=sk*f*.85;gl=200.;sp=.9;
    if(night>0.){float on=step(.42,fract(h*13.7));float fy=fract(wp.y/3.25+.02),cu=.80+.20*sin((wp.x+wp.z)*21.+3.*sin(wp.y*2.)),op=smoothstep(.0,.02,abs(fract((wp.x+wp.z)/3.4+h)-.5)-.16);vec3 ro=mix(vec3(1.25,.74,.34),vec3(.92,.88,.74),fract(h*5.))*(.22+.62*smoothstep(.05,.95,fy));ro=mix(ro*1.15,ro*cu*mix(vec3(.80,.52,.40),vec3(.62,.72,.60),fract(h*9.)),op);em=mix(em,em*.4+on*ro*.62,night);}}
  else if(m==3){sp=.7;gl=60.;rf=.16;if(ms.y==1||ms.y==2){float q=texture(nz,vec2(lp.x+lp.z,lp.y)*.55).r*.6+texture(nz,vec2(lp.x-lp.z,lp.y)*2.1).g*.4,k=smoothstep(.95,.18,lp.y+.55*(q-.5))*.80+.04*smoothstep(.55,.8,q);al=mix(al,vec3(.60,.50,.38)*(.75+.4*q),k*.50);sp=mix(1.5,.05,k);gl=180.;rf=mix(.045,.0,k);float sq=texture(nz,vec2((lp.x+lp.z)*1.9,lp.y*.11)).r,s2=texture(nz,vec2((lp.x-lp.z)*5.3,lp.y*.23)).g;al*=mix(1.,.80+.34*sq,.55)*(1.-.10*smoothstep(.60,.80,s2));al=mix(vec3(dot(al,vec3(.33))),al,.93);}}
  else if(m==5){vec4 t=texture(tx,vec3(vuv*.6,4.));al*=mix(vec3(dot(t.rgb,vec3(.4,.45,.15))),t.rgb,.45)*1.42;sp=.08;}
  else if(m==6){vec4 t=texture(tx,vec3(vuv*.5,5.));al*=mix(vec3(dot(t.rgb,vec3(.4,.45,.15))),t.rgb,.55)*1.25;}
  else if(m==7){vec4 t=texture(tx,vec3((abs(N.y)>.7?wp.xz:vec2(wp.x+wp.z,wp.y))*.45,6.));al*=t.rgb*1.25;sp=.06;}
  else if(m==8){em=lin(vc)*2.2;al=vc*.2;}
  else if(m==9||m==24||m==38){vec3 t=m==9?texture(sgn,vuv,mipB).rgb:m==24?texture(sg2,vuv,mipB).rgb:texture(sg3,vuv,mipB).rgb;al=t*vc;em=lin(t)*(m==38?.30:.14)+lin(t)*.8*night;}
  else if(m==10){vec4 t=texture(tx,vec3(vuv*.35,7.));al*=t.rgb*1.6;}
  else if(m==12){vec2 wq=abs(N.y)>.4?wp.xz:vuv;float a=texture(nz,wq*.12+time*.02).r-texture(nz,wq*.12+.03-time*.016).r;bool hw=realK>.5||wp.x>4170.&&(wp.y>1.||wp.x>6500.);if(hw){float b=texture(nz,wq*.045+time*.008).g-texture(nz,wq*.045+.13-time*.007).g;float k=1.-smoothstep(18.,260.,dist)*.86;a=(a*.16+b*.20)*k;}N=normalize(vec3(a*.7,1.,a*.5));al=hw?mix(vec3(.13,.27,.21),vec3(.24,.30,.20),texture(nz,wq*.011).r):wp.y<1.?mix(mix(vec3(.50,.46,.34),vec3(.17,.33,.27),smoothstep(-1500.,-900.,wp.z)),vec3(.10,.36,.40),smoothstep(-300.,0.,wp.z)):vec3(.10,.42,.50);rf=hw?.30:wp.y<1.?mix(.025,.34,smoothstep(-1500.,-900.,wp.z)):.5;sp=hw?.7:1.5;sp=hw?.7:1.5;gl=200.;if(realK>.5)al=wp.y>1.?vec3(.17,.27,.19):mix(vec3(.33,.36,.27),vec3(.20,.33,.30),texture(nz,wq*.0021).r);}
  else if(m==13){float r=sin(vuv.x*6.2832*3.)*(1.-smoothstep(.16,.42,fwidth(vuv.x)*3.));al*=.86+.14*r;sp=.12;}
  else if(m==14){vec2 g=abs(fract(vuv*vec2(6.,10.))-.5);float l=step(.46,max(g.x,g.y))*(1.-smoothstep(.12,.35,max(fwidth(vuv.x)*6.,fwidth(vuv.y)*10.)));al=mix(vec3(.05,.10,.30),vec3(.62,.66,.72),l*.7);sp=.8;gl=90.;rf=.22;}
  else if(m==15){em=lin(vc)*(night*2.6+.10);al=vc*.9;sp=.8;gl=120.;}
  else if(m==16){sp=1.2;gl=36.;rf=.34;al*=1.05;}
  else if(m==17){vec4 t=texture(scr,vuv);em=lin(t.rgb)*1.35;al=vec3(.02);sp=.3;gl=80.;}
  else if(m==18){vec4 t=texture(tx,vec3(wp.xz*.2,1.));al*=t.rgb*1.45;}
  else if(m==19){if(abs(N.y)<.5){vec2 f=vuv/vec2(3.4,3.2);vec2 q=fract(f);float w=step(.2,q.x)*step(q.x,.8)*step(.28,q.y)*step(q.y,.82);float h=fract(sin(dot(floor(f)+va.xy*9.,vec2(12.9,78.2)))*43758.5);
      al*=1.-.18*step(q.y,.12);vec3 g=vec3(.20,.30,.38)+.18*h;al=mix(al,g,w);sp=w*.5;gl=90.;if(night>0.){vec2 z=vec2((q.x-.2)/.6,(q.y-.28)/.54);float cu=.78+.22*sin(z.x*38.),op=step(.30+.2*h,abs(z.x-.5));vec3 ro=mix(vec3(1.2,.70,.32),vec3(.90,.86,.70),fract(h*7.))*(.20+.65*z.y);ro=mix(ro*1.1,ro*cu*mix(vec3(.85,.5,.4),vec3(.6,.72,.62),fract(h*11.)),op);ro*=1.-.8*step(abs(z.x-.5),.018);em=night*w*step(.5,h)*ro*.62;}}}
  else if(m==23){sp=.35;gl=30.;}
 }
#endif
 if(m!=0&&m!=43)al=lin(al);
 
#ifndef SK
 if(m==0||m==43)for(int i=0;i<nC;i++){vec2 q=wp.xz-CA[i].xy;if(dot(q,q)>60.)continue;vec2 l=abs(vec2(q.x*CA[i].w+q.y*CA[i].z,q.x*CA[i].z-q.y*CA[i].w))-CB[i];float g=length(max(l,0.))+min(max(l.x,l.y),0.);A*=1.-.80*smoothstep(.55,-.45,g);sha=min(sha,1.-.75*smoothstep(.05,-.5,g));}
#else
 /* the finish of a car: 1 matt, 2 metallic, 3 pearl; mud that climbs from the wheels; dark panes */
 if(fin.x+fin.y+fin.z>.001){
  if(m==47&&fin.z>0.){ga=mix(ga,max(ga,.90),fin.z);al*=1.-.75*fin.z;}
  if((ms.y==1||ms.y==2)&&fin.x>.5){float nv=max(dot(N,V),0.);
   if(fin.x<1.5){rf=0.;sp=.10;gl=7.;al*=.88;}
   else if(fin.x<2.5){float k=texture(nz,lp.xz*9.+lp.y*7.).r*texture(nz,lp.zy*23.+lp.x*5.).g;al*=.74+.62*nv*nv+1.1*smoothstep(.30,.62,k)*max(0.,1.-dist*.05);sp=1.5;gl=70.;rf=max(rf,.10);}
   else{al=mix(al*1.05,al.brg*.85+vec3(.10,.08,.16),pow(1.-nv,1.6)*.85);sp=1.2;gl=90.;rf=max(rf,.10);}}
  if(fin.y>.005){float n1=texture(nz,lp.zy*.55+lp.x*.31).r,n2=texture(nz,lp.xz*2.3+lp.y*1.7).g,n3=texture(nz,lp.zy*vec2(3.1,1.1)+lp.x).b;float hgh=lp.y-.10+(n1-.5)*1.15+(n2-.5)*.5;float k=smoothstep(.15+1.45*fin.y,-.05+.45*fin.y,hgh)*smoothstep(.0,.35,fin.y*1.3+n3-.45);k=max(k,fin.y*.30*smoothstep(.42,.66,n2));k*=m==47?.45:.94;al=mix(al,mix(vec3(.21,.145,.09),vec3(.36,.27,.18),n2)*(.75+.5*n3),k);sp*=1.-k;rf*=1.-k;em*=1.-.75*k;if(m==47)ga=mix(ga,.92,k);}
 }
#endif
 float NL=dot(N,sunD);float d=clamp((NL+wrap)/(1.+wrap),0.,1.);float sh=(NL>-wrap||tr>0.)?shadow(wp,Ng):0.;
 vec3 am=N.y>0.?mix(ambH,ambZ,N.y):mix(ambH,ambG,-N.y);
#ifndef SK
 if(m!=0&&m!=4&&m!=43)am*=.62+.38*smoothstep(0.,1.6,lp.y+.3);
#endif
 vec3 c=al*(sunC*d*sh*sha+am*A);
#ifdef SK
 if(sss>0.)c+=al*vec3(.95,.24,.10)*sunC*sh*smoothstep(-.35,.05,NL)*smoothstep(.42,.05,NL)*.13;
 c+=al*(ambZ*.5+sunC*.22+.02)*fill*(.35+.65*max(dot(N,V),0.));c+=(ambZ*.6+sunC*.18*sh)*(al*.7+.05)*rim*pow(1.-max(dot(N,V),0.),3.)*2.;
#endif
 if(tr>0.)c+=al*vec3(1.15,1.1,.5)*sunC*tr*sh*max(-NL,0.)*(m==4?1.:.4);
 if(nL>0)c+=al*lamps(wp,N);
 if(sp>0.){vec3 H=normalize(sunD+V);c+=sunC*sh*sp*pow(max(dot(N,H),0.),gl)*step(0.,NL);}
 if(rf>0.){vec3 R=reflect(-V,N);R.y=abs(R.y);float f=rf+(1.-rf)*(m==3?.42:.75)*pow(1.-max(dot(N,V),0.),5.);vec3 rc=m==0?skyc(R,4.):envc(reflect(-V,N),m==3||m==16?1.2:2.5);c=mix(c,rc*(m==16?al*2.4+.05:vec3(1.)),clamp(f,0.,1.));}
 c+=em;o=vec4(tone(fog(c,wp)),ga);}`;
const SKV=HV+'const vec2 P[3]=vec2[3](vec2(-1,-1),vec2(3,-1),vec2(-1,3));out vec2 q;void main(){q=P[gl_VertexID];gl_Position=vec4(q,.99999,1);}';
const SKF=HV+'in vec2 q;uniform mat4 iVP;uniform vec3 sunP,moonP;uniform vec4 sunK;uniform vec2 starR;uniform float moonK,starK;out vec4 o;'+COM+`
float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
/* the stars turn about the pole, one degree every four minutes of the game's clock */
vec3 stars(vec3 d){const vec3 k=vec3(0.,.371,-.9286);vec3 e=d*starR.x+cross(k,d)*starR.y+k*dot(k,d)*(1.-starR.x);vec3 c=vec3(0);
 for(int j=0;j<2;j++){float g=j==0?210.:90.;vec3 p=e*g,i=floor(p);float r=h3(i+float(j)*17.);if(r>(j==0?.972:.984)){float a=h3(i+5.),b=h3(i+9.);vec3 f=p-i-.5-(vec3(a,b,h3(i+13.))-.5)*.4;float s=smoothstep(j==0?.36:.27,.04,length(f))*(j==0?.30+.6*a:.9+1.6*a);s*=.78+.22*sin(time*(1.5+3.*b)+a*40.);c+=s*mix(vec3(1.,.82,.62),vec3(.72,.84,1.),b);}}
 float m=dot(e,normalize(vec3(.62,.55,.56)));float q=texture(nz,e.xy*.9+e.z*.4).r*.6+texture(nz,e.zx*2.3).g*.4;c+=vec3(.040,.046,.070)*exp(-m*m*22.)*smoothstep(.30,.75,q);return c;}
void main(){vec4 a=iVP*vec4(q,1,1);vec3 d=normalize(a.xyz/a.w-eye);vec3 c=skyc(vec3(d.x,max(d.y,0.),d.z),0.);
 float s=max(dot(d,sunP),0.);c+=sunC*(1.-night)*(pow(s,900.)*.9+pow(s,90.)*.10);float cl=0.;if(starK>.01&&d.y>-.002){float q=dot(textureLod(skyT,vec2(atan(d.x,d.z)/6.2831853+.5+skyK.y,1.-sqrt(asin(clamp(d.y,0.,1.))/1.5707963)),1.).rgb,vec3(.33));cl=smoothstep(.20,.36,q);c+=stars(d)*starK*(1.-.92*cl)*smoothstep(.0,.16,d.y);}s=max(dot(d,sunD),0.);
 c=mix(c,fogC+glowC*pow(s,6.)*.6,exp(-max(d.y,0.)*26.)*.75);
 if(d.y>-.0015){float R=sunK.w,L=length(d-sunP);c=mix(c,sunK.rgb*(1.-.22*pow(min(L/R,1.),4.)),smoothstep(R*1.05,R*.95,L));
  if(moonK>.01){R=.021;vec3 m=(d-moonP);L=length(m);vec3 X=normalize(cross(moonP,vec3(0,1,0))),Y=cross(X,moonP);vec2 g=vec2(dot(m,X),dot(m,Y))/R;c+=vec3(.20,.23,.30)*moonK*(exp(-L*26.)*.55+exp(-L*7.)*.10);float n=texture(nz,g*.16+.37).r*.65+texture(nz,g*.42+.1).g*.35;vec3 k=vec3(.98,.95,.86)*mix(.46,.92,smoothstep(.36,.60,n))*(1.-.25*dot(g,g));c=mix(c,k,smoothstep(1.05,.94,length(g))*moonK*(1.-.55*cl));}}
 {vec4 k=clouds(eye,d,1e5);c=c*(1.-k.a)+k.rgb;}o=vec4(tone(c),1);}`;
/* drifting puffs: a soft card turned to the eye, torn at the edges, light above and grey below */
const CV=HV+`layout(location=0) in vec4 a;layout(location=1) in vec4 b;layout(location=2) in vec3 g;uniform mat4 VP;uniform vec3 cR,cU,eye;out vec3 wp;out vec4 v;out vec3 gh;void main(){wp=a.xyz+cR*b.x*a.w+cU*b.y*a.w*.56;v=vec4(b.xy,b.z,b.w);gh=g;gl_Position=VP*vec4(a.xyz-eye+cR*b.x*a.w+cU*b.y*a.w*.56,1);}`;
const CF=HV+'in vec3 wp;in vec4 v;in vec3 gh;out vec4 o;'+COM+`void main(){vec2 q=v.xy;float n=texture(nz,q*.17+v.z*.131).r*.55+texture(nz,q*.41+v.z*.37+time*.0015).g*.30+texture(nz,q*1.05+v.z*.71).r*.15,r=length(q);float a=smoothstep(.12,.62,(1.-r)*1.25+(n-.5)*2.3)*smoothstep(1.,.72,r)*v.w*smoothstep(1.,20.,wp.y-gh.x-v.x*(gh.y+v.x*gh.z));if(a<.004)discard;float t=clamp(.5+.55*q.y+(n-.5)*1.5,0.,1.);vec3 c=mix(ambZ*.60+ambH*.34+sunC*.05,(ambZ*.95+sunC*.42*max(sunD.y+.25,.12))*1.06,t);vec3 d=wp-eye;float L=length(d);d/=L;float s=max(dot(d,sunD),0.);c+=sunC*pow(s,8.)*.22*(1.-a);c=mix(c,fogC+glowC*pow(s,6.)*.6,(1.-exp(-L*fogD))*.8);o=vec4(tone(c)*a,a);}`;
const WAV=`
float brk(vec2 p,float t,out float ph){float n=textureLod(nz,vec2(p.x*.0016,.37),0.).r*2.2+textureLod(nz,vec2(p.x*.006,.7),0.).g*.6;ph=p.y/21.+t*.13+n;
 float A=.85*smoothstep(3.,16.,p.y)*(1.-smoothstep(46.,95.,p.y));float seg=smoothstep(.36,.56,textureLod(nz,vec2(p.x*.004+floor(ph)*.31,floor(ph)*.17),0.).r);
 float c=max(cos(6.2832*ph),0.);c*=c;c*=c;return A*seg*c*c;}
float swl(vec2 p,float t){return .16*sin(p.y*.11+p.x*.021+t*.8)+.10*sin(p.y*.19-p.x*.06+t*1.1);}
`;
const WV=HV+'layout(location=0) in vec2 p;uniform mat4 VP;uniform float off;out vec3 wp,wn;'+COM+WAV+`
void main(){vec2 q=p;q.x+=off;float e;float s=smoothstep(-2.,6.,q.y)*(1.-smoothstep(130.,260.,q.y));float h=brk(q,time,e)+swl(q,time)*s;float hx=brk(q+vec2(2,0),time,e)+swl(q+vec2(2,0),time)*s,hz=brk(q+vec2(0,.8),time,e)+swl(q+vec2(0,.8),time)*s;
 wn=vec3((h-hx)/2.,1.,(h-hz)/.8);wp=vec3(q.x,h,q.y);gl_Position=VP*vec4(wp-eye,1);}`;
const WF=HV+'in vec3 wp,wn;out vec4 o;uniform vec3 seaD,seaS;'+COM+SHAD+WAV+`
float rim(vec2 p,vec4 e){vec2 q=(p-e.xy)/e.zw;float a=atan(q.y,q.x);return (length(q)/(1.+.07*sin(3.*a+1.)+.05*sin(5.*a+2.))-1.)*e.w;}
void main(){vec2 p=wp.xz;float t=time;vec3 V=normalize(eye-wp);float dist=length(eye-wp);
 vec2 g=(texture(nz,p*.021+vec2(t*.012,t*.018)).ba-.5)*1.1+(texture(nz,p*.083+vec2(-t*.021,t*.03)).ba-.5)*.9+(texture(nz,p*.0043+vec2(t*.002)).ba-.5)*.8;
 if(dist<60.)g+=(texture(nz,p*.31+vec2(t*.05,-t*.04)).ba-.5)*.5;
 float ds=1./(1.+dist*.0035);vec3 N=normalize(vec3(wn.x+g.x*.55*ds,1.,wn.z+g.y*.55*ds));
 float f=.02+.98*pow(1.-max(dot(N,V),0.),5.);vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 rc=skyc(R,2.);
 float dep=clamp(p.y/85.,0.,1.);vec3 body=mix(seaS,seaD,sqrt(dep));float ri=min(rim(p,vec4(900,1450,300,130)),rim(p,vec4(2900,175,135,78)));body=mix(seaS*1.5+vec3(.02,.05,.04),body,smoothstep(0.,60.,ri));float cl=texture(nz,p*.0011+t*.0004).r;body*=.8+.42*cl;
 float ph;float b=brk(p,t,ph);body+=seaS*b*.55*vec3(.7,1.1,1.);float sh=dist<90.?shadow(wp,vec3(0,1,0)):1.;
 vec3 li=ambZ*.9+sunC*.36*sh*max(sunD.y,.12);vec3 c=mix(body*li,rc,clamp(f*.92,0.,.85));
 vec3 H=normalize(sunD+V);c+=sunC*sh*pow(max(dot(N,H),0.),260.)*1.6*(1.-night*.8);
 float n=texture(nz,p*vec2(.06,.05)+vec2(0,t*.02)).g,n2=texture(nz,p*.23+t*.03).r;float fr=fract(ph);
 float front=smoothstep(.12,.5,b)*smoothstep(.36,.60,n+.25*n2+.12);float A=smoothstep(2.,14.,p.y)*(1.-smoothstep(34.,75.,p.y));
 float trail=A*smoothstep(.0,.06,fr)*(1.-smoothstep(.08,.55,fr))*smoothstep(.50,.68,n*.65+n2*.4);
 float ed=(1.-smoothstep(0.,9.,p.y+2.*n))*smoothstep(.40,.62,n2*.6+n*.45);float wc=smoothstep(.70,.78,texture(nz,p*vec2(.011,.02)+t*.006).g)*.35*step(90.,p.y);
 float rf_=2.2+1.6*sin(t*.55+p.x*.03+p.y*.02);ed=max(ed,smoothstep(rf_+2.4,rf_,ri)*smoothstep(.35,.6,n2*.6+n*.5)+smoothstep(1.,.0,abs(ri-9.-4.*sin(t*.35+p.x*.01))-.6*n)*step(.48,n)*.6);float fm=clamp(max(max(front,trail*.8),max(ed*.9,wc)),0.,1.);c=mix(c,vec3(.93,.95,.95)*(ambZ*1.1+ambH*.3+sunC*.30*sh),fm*.9);
 if(nL>0)c+=vec3(.25)*lamps(wp,N);o=vec4(tone(fog(c,wp)),1.);}`;
/* soft round points: fountain drops (kind 0) and lamp glow (kind 1) */
const PV=HV+`layout(location=0) in vec4 a;uniform mat4 VP;uniform float time,night,pxs;uniform vec3 eye;uniform int kind;out vec4 c;
void main(){vec3 P;float s;if(kind==0){int i=gl_VertexID;float life=1.55,age=fract(time/life+a.x)*life;float ring=float(i%22)/22.*6.2832;bool in_=i%3==0;float r=(in_?4.6:9.8)+(in_?1.:-1.)*(in_?2.3:3.1)*age+(a.y-.5)*.18*(1.+age);float y=.6+(7.6+a.z*.5)*age-4.9*age*age;float an=ring+(a.w-.5)*.035;P=vec3(r*cos(an),4.+max(y,-9.),-480.+r*sin(an));s=y>.4?.07+.10*age/life:0.;
  vec3 C[3]=vec3[3](vec3(.35,.8,1.),vec3(1.,.45,.8),vec3(1.,.8,.35));c=vec4(mix(vec3(.92,.97,1.),C[(i%22)/2%3],night),.42);}

 else if(kind==2){P=a.xyz;s=floor(a.w)*.1;c=vec4(mix(vec3(.20),vec3(.05,.05,.06),night),fract(a.w));}
 else if(kind==4){P=a.xyz;s=floor(a.w)*.1;c=vec4(mix(vec3(.72,.62,.50),vec3(.07,.065,.07),night),fract(a.w));}
 else if(kind==3){P=a.xyz;s=floor(a.w)*.1;float u=fract(a.w);c=vec4(mix(vec3(1.5,1.05,.42),vec3(1.1,.20,.02),smoothstep(.0,.75,u)),(1.-u*u)*.62);}
 else if(kind==9){P=a.xyz;s=floor(a.w)*.02;c=vec4(mix(vec3(.80,.90,.98),vec3(.42,.50,.62),night),fract(a.w));}
 else if(kind==10){P=a.xyz;s=floor(a.w)*.1;c=vec4(mix(vec3(.93,.94,.95),vec3(.24,.26,.30),night),fract(a.w));}
 else if(kind>=5){P=a.xyz;s=floor(a.w)*.02;c=vec4(kind==5?vec3(1.5,.62,.04):kind==6?vec3(1.7,.05,.03):kind==8?vec3(.10,.30,1.9):vec3(1.25,1.2,1.05),fract(a.w));}
 else{P=a.xyz;s=a.w;c=vec4(1.,.80,.46,.55*night);}
 gl_Position=VP*vec4(P-eye,1);gl_PointSize=min(s*pxs/max(gl_Position.w,.1),300.);}`;
const PF=HV+'in vec4 c;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float k=clamp(1.-dot(q,q),0.,1.);float a=c.a*k*k;o=vec4(c.rgb*a,a);}';
/* a name board */
const NV=HV+`layout(location=0) in vec3 a;layout(location=1) in vec2 t;layout(location=2) in vec3 n;uniform mat4 VP;uniform vec3 eye;uniform vec4 at;out vec3 wp;out vec2 uv;out vec3 N;void main(){float c=cos(at.w),s=sin(at.w);mat3 R=mat3(c,0.,-s,0.,1.,0.,s,0.,c);wp=at.xyz+R*a;uv=t;N=R*n;gl_Position=VP*vec4(wp-eye,1);}`;
const NF=HV+'in vec3 wp;in vec2 uv;in vec3 N;out vec4 o;uniform sampler2D nb;'+COM+SHAD+`void main(){vec4 tq=texture(nb,uv);if(tq.a<.5)discard;vec3 al=pow(tq.rgb,vec3(2.2))*.9;vec3 l=mix(ambG,ambZ,.5+.5*N.y)*.55+ambH*.45+sunC*max(dot(N,sunD),0.)*.8*shadow(wp,N);l+=lamps(wp,N)*.8;float d=length(wp-eye);l+=vec3(.55,.52,.46)*night*exp(-d*.022);o=vec4(tone(fog(al*l,wp)),1.);}`;
return{VS,FS,SF,SKV,SKF,WV,WF,PV,PF,CV,CF,NV,NF};
})();

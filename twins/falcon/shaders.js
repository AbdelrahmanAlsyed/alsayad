'use strict';
const VTX=`uniform mat4 uVP;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;layout(location=3)in vec2 aU;layout(location=4)in vec3 aM;
in vec3 iP;in vec3 iS;in vec2 iR;in vec3 iC;`;
/* PBR Materials + Rayleigh sky lighting */
const LIB=`uniform vec3 uCam,uSun,uSunC;uniform sampler2D uSky,uNoise;uniform sampler2DShadow uSh;uniform mat4 uLVP;uniform float uT,uLit,uFog,uNight;
const float PI=3.14159265;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*37.);}
vec3 sky(vec3 d,float l){float e=asin(clamp(d.y,-1.,1.))/(PI*.5);return textureLod(uSky,vec2(atan(d.z,d.x)/(2.*PI)+.5,.5+.5*sign(e)*sqrt(abs(e))),l).rgb;}
float shadow(vec3 P,float b){vec4 q=uLVP*vec4(P,1.);vec3 s=q.xyz*.5+.5;float e=max(abs(q.x),abs(q.y));if(e>.98||s.z>1.)return 1.;s.z-=b;float r=0.;const float t=1./2048.;
 r+=texture(uSh,s+vec3(-t,-t*.4,0));r+=texture(uSh,s+vec3(t*.4,-t,0));r+=texture(uSh,s+vec3(t,t*.4,0));r+=texture(uSh,s+vec3(-t*.4,t,0));return mix(r*.25,1.,smoothstep(.8,.98,e));}
vec3 shade(vec3 N,vec3 V,vec3 a,float ro,float me,float sh,float ao){vec3 H=normalize(V+uSun);float nl=max(dot(N,uSun),0.),nv=max(dot(N,V),.03),nh=max(dot(N,H),0.),vh=max(dot(V,H),0.),al=ro*ro,a2=al*al;
 float D=a2/(PI*pow(nh*nh*(a2-1.)+1.,2.)+1e-5),k=(ro+1.)*(ro+1.)/8.,G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.);vec3 F0=mix(vec3(.04),a,me),F=F0+(1.-F0)*pow(1.-vh,5.);
 vec3 c=((1.-F)*(1.-me)*a/PI+min(D*G,40.)*F)*nl*sh*uSunC;
 vec3 amb=sky(normalize(N+vec3(0,.35,0)),6.)*(.62+.38*N.y);vec4 q=ro*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a4=min(q.x*q.x,exp2(-9.28*nv))*q.x+q.y;vec2 ab=vec2(-1.04,1.04)*a4+q.zw;
 vec3 R=reflect(-V,N);return c+(amb*a*(1.-me)*1.25+sky(R,ro*6.5)*(F0*ab.x+ab.y)*mix(1.,.6,step(R.y,0.)))*ao;}
vec3 fog(vec3 c,vec3 P){vec3 d=P-uCam;float l=length(d);d/=l;vec3 e=exp(-max(l-60.,0.)*uFog*vec3(.62,.8,1.05)*mix(1.,.55,smoothstep(0.,300.,P.y)));return c*e+sky(normalize(vec3(d.x,max(d.y,.015),d.z)),2.5)*(1.-e);}
`;
const S={};
S.worldV=VTX+`uniform float uDepth;out vec3 vP,vN,vC,vL;out vec2 vU;out vec3 vM;flat out float vS;flat out float vO;
void main(){float c=cos(iR.x),s=sin(iR.x);vec3 p=aP*iS;vP=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+iP;vec3 n=normalize(aN/iS);vN=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);vC=aC*iC;vL=aP;
 float st=floor(iR.y);vM=aM;vU=aU;vS=iR.y;vO=st;if(st>0.){vU=vec2(aU.x*.5*(abs(aN.x)>.5?iS.z:iS.x)*2.,aU.y*iS.y);if(st<4.&&abs(aN.y)<.5)vM=vec3(.8,0.,st+20.);}
 gl_Position=uVP*vec4(vP,1.);}`;
S.worldF=LIB+`in vec3 vP,vN,vC,vL;in vec2 vU;in vec3 vM;flat in float vS;flat in float vO;out vec4 o;
float bx(float x,float w,float f){return smoothstep(w+f,w-f,abs(fract(x)-.5));}
void main(){vec3 V=normalize(uCam-vP),N=normalize(vN);if(dot(N,V)<0.)N=-N;vec3 a=vC;float ro=vM.x,me=vM.y,t=floor(vM.z+.01),ao=1.,E=0.;vec3 em=vec3(0);vec2 u=vU;float dist=length(uCam-vP);
 float nz=texture(uNoise,vP.xz*.03+vP.y*.021).r;
 if(t>20.&&vO>0.){float s=fract(vS);vec2 cs=t<21.5?vec2(2.2,3.6):t<22.5?vec2(3.2,3.5):vec2(4.4,3.8);vec2 g=u/cs,id=floor(g);vec2 fw=fwidth(g);float lod=clamp(1.6-max(fw.x,fw.y)*2.2,0.,1.);vec2 f=min(fw,vec2(.5));
  float hx=h1(id+floor(s*997.));float w,avg;if(t<21.5){w=bx(g.x,.46,f.x)*bx(g.y,.42,f.y);avg=.77;}else if(t<22.5){w=bx(g.x,.3+.12*step(.5,s),f.x)*bx(g.y,.3,f.y);avg=.45;}else{w=bx(g.x,.2,f.x)*bx(g.y,.24,f.y)*step(1.,id.y+1.);avg=.2;}
  w=mix(avg,w,lod);vec3 gl=t<21.5?vC:vec3(.06,.09,.12);vec3 wall=t<21.5?mix(vC*1.6,vec3(.55),.45):vC*(.86+.28*nz);
  float lit=mix(uLit*.5,step(1.-uLit*(.55+.8*fract(s*7.3)),hx)*(.5+.8*h1(id*1.7+3.)),lod);
  em=w*lit*mix(vec3(1.,.62,.26),vec3(1.,.86,.62),h1(id+9.))*(2.6-1.5*uNight);
  a=mix(wall,gl*(.75+.5*mix(.5,hx,lod)),w);ro=mix(.82,t<21.5?.1+.06*hx*lod:.14,w);me=mix(0.,t<21.5?.55:.25,w);
  N=normalize(N+(vec3(hx,h1(id+4.),h1(id+7.))-.5)*.035*w*lod);
  ao=mix(.55,1.,smoothstep(0.,14.,vP.y))*(t<21.5?1.:mix(1.,.8,w));}
 else if(t==5.){vec2 g=u/3.6;vec2 r=vec2(g.x+g.y,g.x-g.y);vec2 f=fwidth(r);float l=clamp(1.5-max(f.x,f.y)*2.,0.,1.);float w=mix(.35,bx(r.x,.3,f.x)*bx(r.y,.3,f.y),l);a=mix(vC*1.25,vec3(.07,.09,.11),w);em=w*vec3(1.,.55,.2)*uLit*1.6*(.45+.55*smoothstep(0.,200.,vP.y));ro=mix(.35,.12,w);}
 else if(t==6.){vec2 g=vec2(u.x/14.,u.y/24.);vec2 r=vec2(g.x+g.y,g.x-g.y);float l=max(1.-bx(r.x,.45,.02),1.-bx(r.y,.45,.02));vec2 q=u/vec2(2.4,3.7);float fl=bx(q.y,.42,min(fwidth(q.y),.5));a=mix(vC*(.6+.4*fl),vec3(.8,.82,.84),l);ro=mix(.1,.35,l);em=(1.-l)*fl*step(1.-uLit*.8,h1(floor(q)))*vec3(1.,.8,.5)*1.8+l*uNight*vec3(.3,.55,1.)*1.2;}
 else if(t==7.){vec2 g=u/vec2(11.,9.);vec2 r=vec2(g.x+g.y*.5,g.x-g.y*.5);float w=bx(r.x,.36,.03)*bx(r.y,.36,.03);float wh=step(.6,vC.b);a=mix(vC,vC*mix(.42,.55,wh),w);me=mix(.85,.3,w)*(1.-wh);em=w*vec3(1.,.6,.22)*uLit*2.2;}
 else if(t==8.){float q=u.y/4.;float fl=bx(q,.36,min(fwidth(q),.5));vec2 r=vec2(u.x/9.+u.y/18.,u.x/9.-u.y/18.);float l=max(1.-bx(r.x,.46,.02),1.-bx(r.y,.46,.02));a=mix(vC*(.5+.6*fl),vec3(.75,.8,.85),l*.8);em=uLit*(.15+uNight)*mix(vec3(.15,.5,1.),vec3(1.,.25,.5),.5+.5*sin(u.y*.03+uT*.7))*fl*1.1;}
 else if(t==9.){em=vC*(.12+.5*uNight);a*=.95+.05*sin(vP.y*3.);}
 else if(t==10.){vec2 g=u/vec2(4.2,5.2);float ax=abs(fract(g.x)-.5),ay=fract(g.y);float w=step(ax,.17)*step(.2,ay)*step(ay+ax*ax*6.,.72);w=mix(w,.17,smoothstep(.25,.6,max(fwidth(g.x),fwidth(g.y))));a=mix(a,vec3(.08,.07,.07),w*.85);em=w*vec3(1.,.65,.3)*uLit;}
 else if(t==14.){float x=abs(u.x),w=1.;float f=fwidth(u.x),L=0.;float hw=ceil(max(x,9.));vec2 q=vec2(x,u.y);float md=step(x,1.3);L=max(L,smoothstep(.12+f,.12-f*.3,abs(x-1.8)));for(int i=1;i<4;i++)L=max(L,smoothstep(.1+f,.1-f*.3,abs(x-1.8-3.4*float(i)))*step(.55,fract(u.y/9.)));L*=min(1.,.25/max(f,.001)+.15);a=vec3(.085,.085,.092)*(.85+.3*texture(uNoise,vP.xz*.17).b);a=mix(a,vec3(.85),L*.9);a=mix(a,mix(vec3(.16,.28,.09),vec3(.6,.56,.5),step(1.,x)),md);em=vec3(1.,.55,.2)*exp(-pow(length(vec2((fract(u.y/60.)-.5)*60.,x-9.))/10.,2.))*uNight*.5;}
 else if(t==15.){vec2 g=u*1.;vec2 r=vec2(g.x+g.y,g.x-g.y);float w=bx(r.x,.38,min(fwidth(r.x),.3))*bx(r.y,.38,min(fwidth(r.y),.3));a=mix(vC,vec3(.1,.16,.2),w*.8);ro=mix(.4,.1,w);em=w*uLit*vec3(1.,.8,.5)*1.1;}
 else if(t==16.){float x=u.x,y=u.y;a*=.85+.3*nz;a=mix(a,vec3(.85),max(step(abs(x),.03)*step(.5,fract(y/50.)),step(abs(abs(x)-.93),.015)));em=vec3(1.,.8,.4)*step(.9,abs(x))*step(.9,fract(y/24.))*(uLit+uNight)*3.;}
 else if(t==17.){vec2 g=u/vec2(1.5,1.6);float w=step(length(fract(g)-.5),.2);a=mix(a,a*.2,w);}
 else if(t==18.){float fl=bx(u.y/3.9,.38,min(fwidth(u.y/3.9),.5));a=mix(vC*.5,vC*1.4,fl);a=mix(a,vec3(.8,.72,.5),step(.93,fract(u.x/16.)));em=fl*uLit*(.3+.7*step(.5,h1(floor(u/vec2(4.,3.9)))))*vec3(1.,.8,.5)*1.3;}
 else if(t==22.){vec2 g=u/vec2(3.2,3.6);vec2 f=min(fwidth(g),vec2(.5));float w=bx(g.x,.26,f.x)*bx(g.y,.28,f.y);a=mix(vC,vec3(.07,.1,.13),w);ro=mix(.8,.14,w);em=w*step(1.-uLit,h1(floor(g)))*vec3(1.,.75,.4)*1.6;}
 else if(t==11.){a*=.8+.35*fract(u.y*3.);float tr=max(dot(-N,uSun),0.);em=a*uSunC*tr*.16;}
 else if(t==12.){em=vC*(.6+uLit*9.);}
 else if(t==13.){em=vC*(1.4+.7*sin(uT*3.+vP.x));}
 else{float k=vO>3.?1.:0.;a*=.88+.24*nz;ao=mix(.7,1.,smoothstep(0.,6.,vP.y));}
 float sh=shadow(vP+N*.7,.0012);o=vec4(fog(shade(N,V,a,ro,me,sh,ao)+em,vP),1.);}`;
S.shF=`void main(){}`;
/* الأرض والماء */
S.groundV=`uniform mat4 uVP;uniform vec3 uCam;layout(location=0)in vec3 aP;out vec3 vP;void main(){float r=aP.y;vP=vec3(uCam.x+aP.x*r,0.,uCam.z+aP.z*r);gl_Position=uVP*vec4(vP,1.);}`;
S.groundF=LIB+`in vec3 vP;out vec4 o;uniform vec4 uBx[28];uniform vec4 uBc[28];uniform vec3 uBird;
uniform sampler2D uMap;vec4 mp(vec2 p){vec4 m=texture(uMap,(p-vec2(-3120.,-4200.))/vec2(6000.,7800.));if(p.x>2880.)m=vec4(-600.,0,0,0);return m;}
float ln(float x,float w){float f=fwidth(x);return smoothstep(w+f,w-f,abs(x))*min(1.,w/f+.2);}
/* Ray Tracing: شعاع حقيقي من سطح الماء إلى الأبراج */
vec4 trace(vec3 ro,vec3 rd){float T=1e9;int k=-1;vec3 n=vec3(0);for(int i=0;i<28;i++){vec4 b=uBx[i];vec3 c=vec3(b.x,uBc[i].w*.5,b.y),h=vec3(b.z,uBc[i].w*.5,b.w),m=1./rd,q=m*(ro-c),s=abs(m)*h,t1=-q-s,t2=-q+s;float N=max(max(t1.x,t1.y),t1.z),F=min(min(t2.x,t2.y),t2.z);if(N<F&&N>0.&&N<T){T=N;k=i;n=-sign(rd)*step(t1.yzx,t1)*step(t1.zxy,t1);}}
 if(k<0)return vec4(0);vec3 P=ro+rd*T;float u=abs(n.x)>.5?P.z:P.x;vec2 g=vec2(u/3.,P.y/3.6),id=floor(g);float w=smoothstep(0.,40.,T)*0.+step(.2,fract(g.x))*step(.25,fract(g.y));w=mix(w,.6,smoothstep(300.,900.,T));
 vec3 a=uBc[k].rgb;vec3 c=a*(max(dot(n,uSun),0.)*uSunC/PI+sky(n,6.))+sky(reflect(rd,n),2.)*.22;c+=w*step(1.-uLit*.7,h1(id))*vec3(1.,.65,.3)*2.;return vec4(fog(c,P),1.);}
void main(){vec2 p=vP.xz;vec4 mpv=mp(p);vec3 V=normalize(uCam-vP);float D=length(uCam-vP),d=mpv.r,n1=texture(uNoise,p*.0031).r,n2=texture(uNoise,p*.021).g,n3=texture(uNoise,p*.17).b;vec3 c;
 if(d<0.){vec3 N=vec3(0,1,0);float t=uT*.016,fd=1./(1.+D*.0016);vec2 w=(texture(uNoise,p*.011+vec2(t,t*.6)).rg-.5)*.5+(texture(uNoise,p*.037-vec2(t*1.7,t)).gb-.5)*.4+(texture(uNoise,p*.13+vec2(-t*2.,t*3.)).br-.5)*.3;
  w*=.34*fd+.05;N=normalize(vec3(w.x,1.,w.y));vec3 R=reflect(-V,N);R.y=abs(R.y)+.004;R=normalize(R);float F=.02+.98*pow(1.-max(dot(N,V),0.),5.);F=min(F,.85);
  vec3 rf=sky(R,.6);if(D<2600.){vec4 h=trace(vP,R);rf=mix(rf,h.rgb,h.a);}
  float sh=shadow(vP,.001);d+=0.;float al=.0035+.02*(1.-fd),nh=max(dot(N,normalize(V+uSun)),0.);float q=nh*nh*(al-1.)+1.;float sp=min(al/(PI*q*q),900.)*.03;
  vec3 deep=vec3(.006,.07,.105),shal=vec3(.05,.33,.33);vec3 b=mix(shal,deep,smoothstep(-10.,-150.,d+n1*70.-20.));vec3 L=sky(vec3(0,1,0),6.)+uSunC*max(uSun.y,.08)*.35*sh;
  c=mix(b*L,rf,F)+uSunC*sp*sh*F*6.;float fo=smoothstep(-5.-3.*sin(uT*.8+n2*9.),0.,d)*smoothstep(.35,.6,n3+n2*.3);c=mix(c,L*.55,fo*.6);}
 else{vec3 a;float ro=.92;vec3 em=vec3(0);
  float gr=smoothstep(.35,.65,mpv.g+(n2-.5)*.25),ur=mpv.b,ap=mpv.a;vec3 des=mix(vec3(.66,.5,.34),vec3(.8,.66,.48),n1)*(.85+.3*n2)*(.92+.16*n3);
  vec2 g=mod(p,208.),id=floor(p/208.);float pk=mod(id.x*3.+id.y*5.,17.);vec3 gs=mix(vec3(.11,.24,.06),vec3(.21,.35,.1),n2)*(.75+.5*n3);
  if(min(g.x,g.y)<22.){float x=(g.x<22.?g.x:g.y)-11.,y=g.x<22.?p.y:p.x;a=vec3(.1,.1,.105)*(.85+.3*n3);ro=.75;bool cr=max(g.x,g.y)<22.;if(abs(x)>7.6)a=vec3(.62,.58,.52)*(.9+.2*n3);else if(!cr)a=mix(a,vec3(.75),max(ln(x,.12)*step(.5,fract(y/8.)),ln(abs(x)-7.2,.1)));
   em+=vec3(1.,.55,.2)*exp(-pow(length(vec2((fract(y/36.)-.5)*36.,abs(x)-6.))/7.5,2.))*uNight*.4*ur;}
  else if(pk<.5){a=gs;vec2 q=g-116.;if(abs(length(q)-52.)<2.2||min(abs(q.x),abs(q.y))<2.)a=vec3(.74,.65,.52);if(length(q)<14.){a=vec3(.08,.35,.4);ro=.08;}}
  else{vec2 q=(g-24.)/23.,c2=fract(q)-.5,ci=floor(p/23.);float r=h1(ci),al=smoothstep(.455,.475,max(abs(c2.x),abs(c2.y)));a=mix(mix(vec3(.62,.54,.43),vec3(.74,.66,.55),r)*(.85+.3*n3),vec3(.2,.32,.12),step(.8,r)*.8);a=mix(a,vec3(.2,.19,.18),al*.75);
   float far=smoothstep(1700.,2300.,D);float rf=step(max(abs(c2.x),abs(c2.y)),.27);a=mix(a,mix(a*.7,vec3(.74,.66,.54)*(.75+.4*r),rf),far);em+=far*rf*step(1.-uLit*.5,r)*vec3(1.,.65,.3)*(.25+.5*uNight);}
  a=mix(des,a,ur);em*=ur;a=mix(a,gs,gr);if(gr>.5&&ur>.5){vec2 q=fract(p/61.)-.5;if(min(abs(q.x+.12*sin(p.y*.05)),abs(q.y+.12*sin(p.x*.05)))<.018)a=vec3(.74,.66,.54);}
  if(ap>.5){a=mix(vec3(.6,.56,.48),vec3(.7,.63,.52),n1)*(.9+.2*n3);a*=.9+.2*n2;}
  if(d<11.){float st=step(d,1.6);a=mix(mix(vec3(.84,.76,.62),vec3(.93,.87,.75),n3),vec3(.8,.74,.65)*(1.-.18*max(ln(fract(p.x/4.)-.5,.04),ln(fract(p.y/4.)-.5,.04))),max(gr,ur*.6));a=mix(a,vec3(.88,.85,.78),st*ur);if(ur<.3)a*=mix(.72,1.,smoothstep(0.,4.,d));}
  float sh=shadow(vP+vec3(0,.2,0),.0012);c=shade(vec3(0,1,0),V,a,ro,0.,sh,.9)+em;
 }
 o=vec4(fog(c,vP),1.);}`;
/* السماء: Rayleigh Scattering */
S.fsV=`out vec2 v;void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,.99999,1.);}`;
S.atmF=`in vec2 v;out vec4 o;uniform vec3 uSun;uniform float uI,uOz;uniform vec3 uBase;const float PI=3.14159265,R=6371e3,A=6471e3;
float hit(vec3 p,vec3 d,float r){float b=dot(p,d),c=dot(p,p)-r*r;return -b+sqrt(max(b*b-c,0.));}
void main(){float az=(v.x-.5)*2.*PI,s=v.y*2.-1.,e=sign(s)*s*s*PI*.5;float below=step(e,0.);float ee=max(abs(e)*mix(1.,.15,below),.006);vec3 d=vec3(cos(ee)*cos(az),sin(ee),cos(ee)*sin(az)),p=vec3(0,R+60.,0);
 const vec3 bR=vec3(5.8,13.5,33.1)*1e-6;const float bM=9e-6;float L=hit(p,d,A),st=L/20.,oR=0.,oM=0.;vec3 sR=vec3(0),sM=vec3(0);
 for(int i=0;i<20;i++){vec3 q=p+d*(float(i)+.5)*st;float h=length(q)-R,r=exp(-h/8000.)*st,m=exp(-h/1200.)*st;oR+=r;oM+=m;float l=hit(q,uSun,A)/8.,a=0.,b=0.;for(int j=0;j<8;j++){float g=length(q+uSun*(float(j)+.5)*l)-R;a+=exp(-g/8000.)*l;b+=exp(-g/1200.)*l;}
  vec3 t=exp(-bR*(oR+a)-bM*1.1*(oM+b)-vec3(.65,1.88,.085)*1e-6*(oR+a)*uOz);sR+=r*t;sM+=m*t;}
 float m=dot(d,uSun),g=.76;vec3 c=uI*(sR*bR*3./(16.*PI)*(1.+m*m)+sM*bM*3./(8.*PI)*(1.-g*g)*(1.+m*m)/((2.+g*g)*pow(1.+g*g-2.*g*m,1.5)));c+=uBase*(1.+1.5*exp(-ee*5.));
 if(below>.5)c*=mix(vec3(1.),vec3(.5,.43,.36),smoothstep(0.,.25,-e));o=vec4(min(c,vec3(60.)),1.);}`;
S.skyF=LIB+`in vec2 v;out vec4 o;uniform mat4 uIVP;void main(){vec4 q=uIVP*vec4(v*2.-1.,1.,1.);vec3 d=normalize(q.xyz/q.w-uCam);vec3 c=sky(d,0.);float m=dot(d,uSun);
 float disc=smoothstep(.99965,.9998,m)*step(0.,d.y);c+=uSunC*mix(5.,1.1,uNight)*disc;
 if(uNight>.5&&d.y>0.){vec2 s=vec2(atan(d.z,d.x)*90.,d.y*110.);vec2 i=floor(s);float r=h1(i);c+=step(.986,r)*smoothstep(.32,.0,length(fract(s)-.5))*(.5+.5*sin(uT*2.+r*900.))*vec3(.8,.9,1.)*.9;}
 if(d.y>0.){vec2 p=d.xz/(d.y+.12);float t=uT*.0016;float f=texture(uNoise,p*.035+t).r*.55+texture(uNoise,p*.09+t*1.6).g*.28+texture(uNoise,p*.27+t*2.).b*.17;float k=smoothstep(.5,.72,f)*smoothstep(.0,.2,d.y);
  float f2=texture(uNoise,(p+uSun.xz*.35)*.035+t).r*.6+texture(uNoise,(p+uSun.xz*.35)*.09+t*1.6).g*.4;float li=clamp(.75-(f2-.5)*2.2,.15,1.);
  vec3 cl=uSunC*(.075*li+.12*pow(max(m,0.),12.)*li)+sky(vec3(0,1,0),6.)*.55+sky(normalize(vec3(d.x,.06,d.z)),4.)*.35;c=mix(c,cl,k*.82);}
 o=vec4(c,1.);}`;
/* الصقر: ريش + جسم مقسّم */
S.birdV=`uniform mat4 uVP;uniform vec4 uBq;uniform vec3 uBp;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;layout(location=3)in vec2 aU;layout(location=4)in vec3 aM;
in vec3 iP;in vec3 iS;in vec2 iR;in vec3 iC;in vec4 iQ;out vec3 vP,vN,vC,vO;out vec2 vU;out vec3 vM;flat out vec2 vR;
vec3 rt(vec4 q,vec3 v){vec3 t=2.*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}
void main(){vec3 p=aP*iS;p=rt(iQ,p)+iP;vO=p;vP=rt(uBq,p)+uBp;vN=rt(uBq,rt(iQ,normalize(aN/iS)));vC=aC*iC;vU=aU;vM=aM;vR=iR;gl_Position=uVP*vec4(vP,1.);}`;
S.birdF=LIB+`in vec3 vP,vN,vC,vO;in vec2 vU;in vec3 vM;flat in vec2 vR;out vec4 o;
void main(){vec3 V=normalize(uCam-vP),N=normalize(vN);float bk=1.;if(dot(N,V)<0.){N=-N;bk=0.;}vec3 a=vC;float ro=vM.x,me=vM.y,ao=1.;vec3 em=vec3(0);
 if(vM.z>.5&&vM.z<1.5){float x=vU.x,y=vU.y,ax=abs(x);float ty=vR.x;
  float bar=sin(y*32.+ax*2.5);float br=fract(y*34.-ax*7.);
  if(ty<1.5){a=mix(a,a*2.1+vec3(.1,.08,.05),smoothstep(.45,.75,bar)*step(x*vR.y,.0)*smoothstep(.12,.3,y)*.75);a=mix(a,a*1.5+.03,smoothstep(.8,1.,ax)*.6);a=mix(a,vec3(.6,.52,.42),smoothstep(.965,1.,y)*.7);}
  else if(ty<2.5){a=mix(a,mix(vec3(.62,.56,.46),a,.35),smoothstep(.62,.98,max(ax*.9,y*1.02))*.6);a*=.86+.22*smoothstep(.2,-.2,bar);}
  else if(ty<3.5){float s=smoothstep(.34,.2,length(vec2(x*.8,(y-.72)*1.6)));a=mix(a,vec3(.09,.065,.05),s);a*=.93+.1*y;}
  else if(ty<4.5){a=mix(a,vec3(.62,.54,.43),smoothstep(.5,.8,sin(y*38.))*.75);a=mix(a,vec3(.8,.73,.62),smoothstep(.95,1.,y));}
  else{a=mix(a,vec3(.12,.09,.075),smoothstep(.35,.7,bar)*.8);}
  a*=.9+.16*br*smoothstep(70.,15.,length(uCam-vP));a=mix(a,vec3(.72,.66,.56)*.8,smoothstep(.055,.02,ax)*.6);ao=mix(.55,1.,smoothstep(0.,.45,y));
  if(bk<.5&&ty<2.5)a=mix(a,vec3(.68,.6,.5),.55);N=normalize(N+cross(N,V)*.0+vec3(0));float tr=max(dot(-N,uSun),0.);em=a*uSunC*tr*.1;}
 else if(vM.z>1.5&&vM.z<2.5){vec3 p=vO;float up=N.y;float cap=smoothstep(.165,.215,p.y+max(0.,p.z+.95)*.2);vec3 dk=vec3(.085,.09,.105),cr=vec3(.82,.73,.58);float side=abs(p.x);
  float mal=smoothstep(.075,.035,abs(p.z+1.2+(.12-p.y)*.18))*smoothstep(.19,.13,p.y)*smoothstep(-.2,-.08,p.y)*smoothstep(.06,.12,side);
  a=mix(cr,dk,max(cap,mal));if(p.z>-.85)a=mix(a,mix(vec3(.12,.12,.135),cr,smoothstep(.1,-.12,p.y-.02)),smoothstep(-.85,-.7,p.z));a*=.86+.28*texture(uNoise,p.xz*1.7+p.y*2.).b;ao=.92;}
 float w=max(dot(N,uSun),0.);vec3 c=shade(N,V,a,ro,me,.95,ao)*(1.+uNight*1.1)+em+a*uNight*vec3(.05,.065,.1);c+=pow(1.-max(dot(N,V),0.),4.)*sky(-V,4.)*.22*(1.-step(2.5,vM.z));o=vec4(c,0.);}`;
S.beamV=`uniform mat4 uVP;uniform vec3 uPos;uniform vec2 uSz;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;out vec3 vP,vN;out float y;void main(){vP=vec3(aP.x*uSz.x,aP.y*uSz.y,aP.z*uSz.x)+uPos;y=aP.y;vN=aN;gl_Position=uVP*vec4(vP,1.);}`;
S.beamF=`uniform vec3 uCam,uCol;uniform float uT;in vec3 vP,vN;in float y;out vec4 o;void main(){vec3 V=normalize(uCam-vP);V.y=0.;float f=pow(abs(dot(normalize(vN),normalize(V))),2.5);o=vec4(uCol*f*pow(1.-y,1.5)*(.8+.2*sin(y*40.-uT*4.)),0.);}`;
/* معالجة الصورة: Bloom + Volumetric Light + Motion Blur + ACES */
S.briF=`in vec2 v;out vec4 o;uniform sampler2D uC,uD;uniform vec2 uPx;void main(){vec3 c=vec3(0);float s=0.;for(int i=0;i<4;i++){vec2 q=v+(vec2(i&1,i>>1)*2.-1.)*uPx;c+=min(texture(uC,q).rgb,vec3(24.));s+=step(.99999,texture(uD,q).r);}c*=.25;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(1.1,2.6,l),s*.25);}`;
S.rayF=`in vec2 v;out vec4 o;uniform sampler2D uC;uniform vec2 uS;uniform float uAsp;void main(){vec2 d=(uS-v)/40.*.9;vec2 p=v+d*fract(sin(dot(v,vec2(12.98,78.2)))*43758.5);float a=0.,w=1.;for(int i=0;i<40;i++){vec2 q=(p-uS)*vec2(uAsp,1.);a+=texture(uC,p).a*w*exp(-dot(q,q)*9.);w*=.965;p+=d;}o=vec4(a/22.);}`;
S.bluF=`in vec2 v;out vec4 o;uniform sampler2D uC;uniform vec2 uPx;void main(){vec4 c=texture(uC,v)*.227;c+=(texture(uC,v+uPx*1.385)+texture(uC,v-uPx*1.385))*.316;c+=(texture(uC,v+uPx*3.23)+texture(uC,v-uPx*3.23))*.0703;o=c;}`;
S.finF=`in vec2 v;out vec4 o;uniform sampler2D uC,uD,uB,uB2,uR;uniform mat4 uIVP,uPVP;uniform float uMB,uEx,uRay,uRB;uniform vec3 uSunC,uTint;uniform vec2 uSS;uniform float uAsp;
vec3 aces(vec3 x){x=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*x,0.,1.);}
void main(){vec4 s=texture(uC,v);vec3 c=s.rgb;if(uMB>0.&&s.a>.5){float z=texture(uD,v).r;vec4 w=uIVP*vec4(vec3(v,z)*2.-1.,1.);vec4 q=uPVP*(w/w.w);vec2 vel=(v-(q.xy/q.w*.5+.5))*uMB+(v-.5)*uRB*step(z,.99999);float l=length(vel);vel*=min(1.,.045/max(l,1e-5));float n=1.,j=fract(sin(dot(v,vec2(12.98,78.2)))*43758.5)-.5;for(int i=0;i<8;i++){vec2 p=v+vel*((float(i)+j)/7.-.5);vec4 t=texture(uC,p);float k=t.a;c+=min(t.rgb,vec3(30.))*k;n+=k;}c/=n;}
 c+=texture(uB,v).rgb*.11+texture(uB2,v).rgb*.13;c+=texture(uR,v).r*uSunC*uRay;c=aces(c*uEx*uTint);c=pow(c,vec3(1./2.2));float L=dot(c,vec3(.3,.6,.1));c=mix(vec3(L),c,1.12);vec2 q=v-.5;c*=1.-dot(q,q)*.38;c+=(fract(sin(dot(v,vec2(127.1,311.7)))*43758.5)-.5)/255.;o=vec4(c,1.);}`;

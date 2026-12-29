'use strict';
/* ---------- رياضيات ---------- */
const V={add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len:a=>Math.hypot(a[0],a[1],a[2]),norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},mix:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
const clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
/* Quaternion Rotation: كل دوران في اللعبة كواتيرنيون */
const Q={ax:(x,y,z,a)=>{const s=Math.sin(a/2);return[x*s,y*s,z*s,Math.cos(a/2)]},
 mul:(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],
 rot:(q,v)=>{const u=[q[0],q[1],q[2]],t=V.mul(V.cross(u,v),2);return V.add(V.add(v,V.mul(t,q[3])),V.cross(u,t))},
 slerp:(a,b,t)=>{let d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3],s=1;if(d<0){d=-d;s=-1}let x=1-t,y=t;if(d<.9995){const o=Math.acos(d),n=Math.sin(o);x=Math.sin(x*o)/n;y=Math.sin(y*o)/n}
  y*=s;const r=[a[0]*x+b[0]*y,a[1]*x+b[1]*y,a[2]*x+b[2]*y,a[3]*x+b[3]*y],l=Math.hypot(...r);return r.map(v=>v/l)},
 basis:(x,y,z)=>{const t=x[0]+y[1]+z[2];let q;if(t>0){const s=Math.sqrt(t+1)*2;q=[(y[2]-z[1])/s,(z[0]-x[2])/s,(x[1]-y[0])/s,s/4]}
  else if(x[0]>y[1]&&x[0]>z[2]){const s=Math.sqrt(1+x[0]-y[1]-z[2])*2;q=[s/4,(y[0]+x[1])/s,(z[0]+x[2])/s,(y[2]-z[1])/s]}
  else if(y[1]>z[2]){const s=Math.sqrt(1+y[1]-x[0]-z[2])*2;q=[(y[0]+x[1])/s,s/4,(z[1]+y[2])/s,(z[0]-x[2])/s]}
  else{const s=Math.sqrt(1+z[2]-x[0]-y[1])*2;q=[(z[0]+x[2])/s,(z[1]+y[2])/s,s/4,(x[1]-y[0])/s]}return q}};
const M={mul:(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
 persp:(f,a,n,r)=>{const t=1/Math.tan(f/2),k=1/(n-r);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(r+n)*k,-1,0,0,2*r*n*k,0])},
 ortho:(s,n,f)=>new Float32Array([1/s,0,0,0,0,1/s,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]),
 view:(x,y,z,p)=>new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.dot(x,p),-V.dot(y,p),-V.dot(z,p),1]),
 inv:m=>{const a=Array.from(m),o=new Float32Array(16),b=[];const s=(i,j,k,l)=>a[i]*a[j]-a[k]*a[l];
  b[0]=s(0,5,1,4);b[1]=s(0,6,2,4);b[2]=s(0,7,3,4);b[3]=s(1,6,2,5);b[4]=s(1,7,3,5);b[5]=s(2,7,3,6);b[6]=s(8,13,9,12);b[7]=s(8,14,10,12);b[8]=s(8,15,11,12);b[9]=s(9,14,10,13);b[10]=s(9,15,11,13);b[11]=s(10,15,11,14);
  const d=1/(b[0]*b[11]-b[1]*b[10]+b[2]*b[9]+b[3]*b[8]-b[4]*b[7]+b[5]*b[6]);
  o[0]=(a[5]*b[11]-a[6]*b[10]+a[7]*b[9])*d;o[1]=(a[2]*b[10]-a[1]*b[11]-a[3]*b[9])*d;o[2]=(a[13]*b[5]-a[14]*b[4]+a[15]*b[3])*d;o[3]=(a[10]*b[4]-a[9]*b[5]-a[11]*b[3])*d;
  o[4]=(a[6]*b[8]-a[4]*b[11]-a[7]*b[7])*d;o[5]=(a[0]*b[11]-a[2]*b[8]+a[3]*b[7])*d;o[6]=(a[14]*b[2]-a[12]*b[5]-a[15]*b[1])*d;o[7]=(a[8]*b[5]-a[10]*b[2]+a[11]*b[1])*d;
  o[8]=(a[4]*b[10]-a[5]*b[8]+a[7]*b[6])*d;o[9]=(a[1]*b[8]-a[0]*b[10]-a[3]*b[6])*d;o[10]=(a[12]*b[4]-a[13]*b[2]+a[15]*b[0])*d;o[11]=(a[9]*b[2]-a[8]*b[4]-a[11]*b[0])*d;
  o[12]=(a[5]*b[7]-a[4]*b[9]-a[6]*b[6])*d;o[13]=(a[0]*b[9]-a[1]*b[7]+a[2]*b[6])*d;o[14]=(a[13]*b[1]-a[12]*b[3]-a[14]*b[0])*d;o[15]=(a[8]*b[3]-a[9]*b[1]+a[10]*b[0])*d;return o}};
let seed=20261218;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296},rr=(a,b)=>a+(b-a)*rnd();

/* ---------- WebGL ---------- */
const cv=document.getElementById('gl'),gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
const HF=gl&&(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
const HEAD='#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DShadow;\n';
function prog(vs,fs,name){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,HEAD+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(name+': '+gl.getShaderInfoLog(h));gl.attachShader(p,h)}
 ['aP','aN','aC','aU','aM','iP','iS','iR','iC','iQ'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(name+' '+gl.getProgramInfoLog(p));
 const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=[gl.getUniformLocation(p,a.name),a.type,a.size]}return{p,u}}
let cur;function use(P,vals){cur=P;gl.useProgram(P.p);for(const k in vals)set(k,vals[k])}
function set(k,v){const u=cur.u[k];if(!u)return;const[l,t]=u;
 if(t===gl.FLOAT)v.length?gl.uniform1fv(l,v):gl.uniform1f(l,v);else if(t===gl.FLOAT_VEC2)gl.uniform2fv(l,v);else if(t===gl.FLOAT_VEC3)gl.uniform3fv(l,v);else if(t===gl.FLOAT_VEC4)gl.uniform4fv(l,v);else if(t===gl.FLOAT_MAT4)gl.uniformMatrix4fv(l,false,v);else gl.uniform1i(l,v)}
function bindT(i,t){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)}

/* ---------- بناء المجسمات ---------- */
class Mesh{constructor(){this.v=[];this.i=[]}
 vert(p,n,c,u=[0,0],m=[.8,0,0]){this.v.push(...p,...n,...c,...u,...m);return this.v.length/14-1}
 quad(a,b,c,d,col,m,uv){const n=V.norm(V.cross(V.sub(b,a),V.sub(d,a))),k=this.vert(a,n,col,uv?uv[0]:[0,0],m);this.vert(b,n,col,uv?uv[1]:[1,0],m);this.vert(c,n,col,uv?uv[2]:[1,1],m);this.vert(d,n,col,uv?uv[3]:[0,1],m);this.i.push(k,k+1,k+2,k,k+2,k+3)}
 box(c,s,col,m,ry=0){const C=Math.cos(ry),S=Math.sin(ry),P=(x,y,z)=>[c[0]+C*x*s[0]+S*z*s[2],c[1]+y*s[1],c[2]-S*x*s[0]+C*z*s[2]],W=s[0]*2,D=s[2]*2,H=s[1]*2;
  const f=(a,b,e,d,w)=>this.quad(P(...a),P(...b),P(...e),P(...d),col,m,[[0,0],[w,0],[w,H],[0,H]]);
  f([-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1],W);f([1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1],W);f([1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1],D);f([-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1],D);
  this.quad(P(-1,1,1),P(1,1,1),P(1,1,-1),P(-1,1,-1),col,[m[0],m[1],0])}
 /* prof: [r,y] ، xf تحويل اختياري */
 lathe(prof,seg,col,m,xf=p=>p,flat=false,a0=0){const UM=2*Math.PI*prof.reduce((q,p)=>Math.max(q,p[0]),0),pt=(r,y,j)=>{const a=a0+j/seg*Math.PI*2;return xf([Math.cos(a)*r,y,Math.sin(a)*r])};let L=0;
  for(let k=0;k<prof.length-1;k++){const[r0,y0]=prof[k],[r1,y1]=prof[k+1],dl=Math.hypot(r1-r0,y1-y0),c=prof[k][2]||col,mm=prof[k][3]||m,U=UM;
   for(let j=0;j<seg;j++){const a=pt(r0,y0,j),b=pt(r0,y0,j+1),d=pt(r1,y1,j),e=pt(r1,y1,j+1),uv=[[j/seg*U,L],[j/seg*U,L+dl],[(j+1)/seg*U,L+dl],[(j+1)/seg*U,L]];
    if(flat){this.quad(a,d,r1<1e-4?d:e,b,c,mm,uv);const q=this.v.length;if(r0<1e-4||r1<1e-4){let n=V.norm(r0<1e-4?V.cross(V.sub(d,a),V.sub(e,a)):V.cross(V.sub(d,a),V.sub(b,a)));for(let z=0;z<4;z++)for(let t=0;t<3;t++)this.v[q-56+z*14+3+t]=n[t]}}
    else{const o=xf([0,0,0]),nn=jj=>{const an=a0+jj/seg*Math.PI*2,nr=(y1-y0)/(dl||1),ny=-(r1-r0)/(dl||1);return V.norm(V.sub(xf([Math.cos(an)*nr,ny,Math.sin(an)*nr]),o))},n0=nn(j),n1=nn(j+1),k0=this.vert(a,n0,c,uv[0],mm);this.vert(d,n0,c,uv[1],mm);this.vert(e,n1,c,uv[2],mm);this.vert(b,n1,c,uv[3],mm);this.i.push(k0,k0+1,k0+2,k0,k0+2,k0+3)}}L+=dl}}
 sphere(c,r,col,m,a=14,b=10){const p=[];for(let i=0;i<=b;i++){const t=-Math.PI/2+i/b*Math.PI;p.push([Math.cos(t)*r,Math.sin(t)*r])}const s=this.v.length;this.lathe(p,a,col,m,q=>V.add(q,c));for(let i=s;i<this.v.length;i+=14){const n=V.norm(V.sub([this.v[i],this.v[i+1],this.v[i+2]],c));this.v[i+3]=n[0];this.v[i+4]=n[1];this.v[i+5]=n[2]}}
 torus(R,r,col,m,a=36,b=8){for(let i=0;i<=a;i++)for(let j=0;j<=b;j++){const A=i/a*Math.PI*2,B=j/b*Math.PI*2,d=[Math.cos(A),Math.sin(A),0],n=[d[0]*Math.cos(B),d[1]*Math.cos(B),Math.sin(B)];const k=this.vert(V.add(V.mul(d,R),V.mul(n,r)),n,col,[0,0],m);if(i<a&&j<b)this.i.push(k,k+1,k+b+2,k,k+b+2,k+b+1)}}
}
/* Instancing: مجسم واحد يُرسم آلاف المرات. لكل نسخة: موضع، حجم، دوران/نمط، لون */
const IS=11;
function gpu(mesh,inst,dyn){const o={n:mesh.i.length,c:inst.length/IS,vao:gl.createVertexArray(),ib:gl.createBuffer()};gl.bindVertexArray(o.vao);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh.v),gl.STATIC_DRAW);[3,3,3,2,3].reduce((f,s,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,gl.FLOAT,false,56,f*4);return f+s},0);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(mesh.i),gl.STATIC_DRAW);
 gl.bindBuffer(gl.ARRAY_BUFFER,o.ib);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(inst),dyn?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);[3,3,2,3].reduce((f,s,i)=>{gl.enableVertexAttribArray(5+i);gl.vertexAttribPointer(5+i,s,gl.FLOAT,false,IS*4,f*4);gl.vertexAttribDivisor(5+i,1);return f+s},0);gl.bindVertexArray(null);return o}
const upd=(o,a)=>{gl.bindBuffer(gl.ARRAY_BUFFER,o.ib);gl.bufferData(gl.ARRAY_BUFFER,a,gl.DYNAMIC_DRAW);o.c=a.length/IS};
const draw=o=>{if(!o.c)return;gl.bindVertexArray(o.vao);gl.drawElementsInstanced(gl.TRIANGLES,o.n,gl.UNSIGNED_INT,0,o.c)};

function palmMesh(){const m=new Mesh();let q=[];for(let i=0;i<=6;i++)q.push([.42-.02*i,i*1.55]);m.lathe(q,6,[.36,.26,.17],[.95,0,0]);const top=9.3;
 for(let k=0;k<15;k++){const a=k*2.399,l=k%3,up=[.95,.5,.05][l],len=rr(3.6,4.4),d=[Math.cos(a),0,Math.sin(a)],s=[-d[2],0,d[0]],g=V.mul([[.24,.36,.12],[.17,.31,.1],[.2,.27,.1]][l],rr(.85,1.15));let pr;
  for(let i=0;i<=6;i++){const t=i/6,c=[d[0]*len*t,top+up*len*t*.9-t*t*len*.85,d[2]*len*t],w=.75*Math.sin(Math.PI*Math.min(.98,t*.86+.12)),e=[V.add(V.add(c,V.mul(s,w)),[0,-w*.55,0]),c,V.add(V.add(c,V.mul(s,-w)),[0,-w*.55,0])];if(pr){m.quad(pr[0],pr[1],e[1],e[0],g,[.6,0,11],[[1,i-1],[0,i-1],[0,i],[1,i]]);m.quad(pr[1],pr[2],e[2],e[1],g,[.6,0,11],[[0,i-1],[1,i-1],[1,i],[0,i]])}pr=e}}
 m.sphere([0,top-.5,0],.55,[.62,.36,.12],[.8,0,0],7,5);return m}
function lampMesh(){const m=new Mesh();m.lathe([[.18,0],[.1,8]],6,[.75,.75,.75],[.4,.6,0]);m.box([1,8,0],[1.2,.09,.09],[.75,.75,.75],[.4,.6,0]);m.box([2,7.9,0],[.5,.12,.22],[1,.85,.55],[.5,0,12]);return m}
function dhowMesh(){const m=new Mesh(),w=[.4,.22,.11],N=12,S=(i)=>{const t=i/N,b=2.7*Math.sin(Math.PI*Math.pow(t*.9+.08,.75)),y=1.7+2.6*Math.pow(Math.abs(t-.45)*1.8,2.2),z=(t-.5)*17;return[[-b,y,z],[-b*.72,.4,z*.93],[0,-.9,z*.85],[b*.72,.4,z*.93],[b,y,z]]};
 for(let i=0;i<N;i++){const a=S(i),b=S(i+1);for(let j=0;j<4;j++)m.quad(a[j],b[j],b[j+1],a[j+1],j==0||j==3?V.mul(w,1.35):w,[.6,0,0]);m.quad([a[0][0],a[0][1]-.7,a[0][2]],[a[4][0],a[4][1]-.7,a[4][2]],[b[4][0],b[4][1]-.7,b[4][2]],[b[0][0],b[0][1]-.7,b[0][2]],[.58,.4,.24],[.8,0,0])}
 m.box([0,3,5.4],[1.8,1.1,1.8],[.66,.44,.25],[.7,0,0]);m.box([0,4.3,5.4],[2.1,.15,2.1],[.9,.85,.75],[.7,0,0]);m.lathe([[.16,0],[.09,14]],6,[.35,.2,.1],[.7,0,0],p=>[p[0],p[1]+1,p[2]-1]);
 const P=(u,v)=>{const A=[.2,3.2,-7.5],B=[.2,17,1.8],C=[.2,3.4,6.6],p=V.add(V.add(V.mul(A,(1-u)*(1-v*0)),V.mul(B,0)),[0,0,0]);const e=V.mix(A,B,u),f=V.mix(C,B,u),r=V.mix(e,f,v);r[0]+=2.3*Math.sin(Math.PI*v)*Math.sin(Math.PI*Math.min(1,(1-u)*.9+.05));return r};
 for(let i=0;i<8;i++)for(let j=0;j<8;j++)m.quad(P(i/8,j/8),P(i/8,(j+1)/8),P((i+1)/8,(j+1)/8),P((i+1)/8,j/8),j%2?[.95,.9,.8]:[.9,.83,.7],[.8,0,11]);return m}
function carMesh(){const m=new Mesh();m.box([0,.75,0],[1,.5,2.4],[1,1,1],[.3,.3,0]);m.box([0,1.45,.2],[.85,.4,1.25],[.08,.1,.12],[.1,.4,0]);for(const s of[-.65,.65]){m.box([s,.85,-2.42],[.25,.16,.05],[1,.93,.75],[.5,0,12]);m.box([s,.9,2.42],[.25,.14,.05],[1,.06,.03],[.5,0,12])}for(const a of[-1.4,1.4])for(const s of[-.95,.95])m.box([s,.36,a],[.14,.36,.36],[.03,.03,.03],[.9,0,0]);return m}
const boxMesh=(()=>{const m=new Mesh();m.box([0,.5,0],[1,.5,1],[1,1,1],[.8,0,0]);return m})();

'use strict';
/* Subdivision Surface: كاتمل-كلارك على قفص بسيط */
function catmull(vs,fs){const E=new Map(),key=(a,b)=>a<b?a+'_'+b:b+'_'+a,avg=a=>V.mul(a.reduce(V.add,[0,0,0]),1/a.length),F=fs.map(f=>avg(f.map(i=>vs[i]))),vf=vs.map(()=>[]),ve=vs.map(()=>new Set());
 fs.forEach((f,i)=>f.forEach((a,k)=>{const b=f[(k+1)%f.length],q=key(a,b);if(!E.has(q))E.set(q,{a,b,f:[]});E.get(q).f.push(i);vf[a].push(i);ve[a].add(q);ve[b].add(q)}));
 const out=vs.map((p,i)=>{const n=vf[i].length,f=avg(vf[i].map(j=>F[j])),r=avg([...ve[i]].map(q=>{const e=E.get(q);return avg([vs[e.a],vs[e.b]])}));return V.mul(V.add(V.add(f,V.mul(r,2)),V.mul(p,n-3)),1/n)});
 const fi=F.map(p=>out.push(p)-1),ei=new Map();E.forEach((e,q)=>ei.set(q,out.push(avg([vs[e.a],vs[e.b],...e.f.map(i=>F[i])]))-1));const nf=[];fs.forEach((f,i)=>f.forEach((a,k)=>nf.push([a,ei.get(key(a,f[(k+1)%f.length])),fi[i],ei.get(key(f[(k+f.length-1)%f.length],a))])));return[out,nf]}
function loft(rings,seg,sub){let v=[],f=[];rings.forEach(([z,y,w,h,x=0])=>{for(let j=0;j<seg;j++){const a=j/seg*Math.PI*2;v.push([x+Math.cos(a)*w,y+Math.sin(a)*h,z])}});for(let i=0;i<rings.length-1;i++)for(let j=0;j<seg;j++){const k=(j+1)%seg;f.push([i*seg+j,(i+1)*seg+j,(i+1)*seg+k,i*seg+k])}
 const n=rings.length,c0=v.push([0,rings[0][1],rings[0][0]])-1,c1=v.push([0,rings[n-1][1],rings[n-1][0]])-1;for(let j=0;j<seg;j+=2){f.push([c0,j,j+1,(j+2)%seg]);const b=(n-1)*seg;f.push([c1,b+(j+2)%seg,b+j+1,b+j])}
 for(let i=0;i<sub;i++)[v,f]=catmull(v,f);const nr=v.map(()=>[0,0,0]);f.forEach(q=>{const n=V.cross(V.sub(v[q[2]],v[q[0]]),V.sub(v[q[3]],v[q[1]]));q.forEach(i=>nr[i]=V.add(nr[i],n))});return{v,f,n:nr.map(V.norm)}}
const addS=(m,s,col,mt)=>{const b=m.v.length/14;s.v.forEach((p,i)=>{let n=s.n[i];m.vert(p,n,typeof col==='function'?col(p):col,[0,0],mt)});s.f.forEach(q=>m.i.push(b+q[0],b+q[1],b+q[2],b+q[0],b+q[2],b+q[3]))};
const BODY=loft([[-1.44,.1,.09,.1],[-1.36,.12,.19,.2],[-1.16,.14,.27,.28],[-.92,.1,.27,.29],[-.62,.02,.37,.37],[-.15,-.04,.5,.46],[.35,-.03,.43,.38],[.85,.03,.27,.22],[1.3,.07,.14,.09]],8,3);
{let c=0;BODY.v.forEach((p,i)=>c+=(p[0]*BODY.n[i][0]+p[1]*BODY.n[i][1])>0?1:-1);if(c<0)BODY.n=BODY.n.map(n=>V.mul(n,-1))}
function bodyMesh(){const m=new Mesh();addS(m,BODY,[1,1,1],[.75,0,2]);
 const bk=loft([[-1.36,.09,.1,.1],[-1.46,.09,.095,.095],[-1.54,.075,.075,.088],[-1.61,.035,.052,.075],[-1.645,-.035,.026,.045],[-1.635,-.095,.008,.012]],6,2);{let c=0;bk.v.forEach((p,i)=>c+=(p[0]*bk.n[i][0])>0?1:-1);if(c<0)bk.n=bk.n.map(n=>V.mul(n,-1))}
 addS(m,bk,p=>V.mix([.95,.62,.08],[.07,.075,.09],sstep(-1.47,-1.51,p[2])),[.28,0,3]);
 for(const s of[-1,1]){m.sphere([s*.158,.165,-1.27],.064,[.95,.66,.1],[.35,0,3],14,10);m.sphere([s*.173,.168,-1.283],.054,[.012,.008,.006],[.04,0,3],14,10);m.sphere([s*.221,.19,-1.308],.0085,[3,3,3],[.2,0,3],6,5);m.sphere([s*.055,.13,-1.49],.014,[.1,.06,.02],[.8,0,3],6,5);
  /* الأرجل مضمومة */m.sphere([s*.17,-.36,.42],.15,[.8,.71,.56],[.9,0,3],10,8);m.box([s*.17,-.4,.72],[.035,.035,.2],[.95,.65,.1],[.5,0,3]);for(const k of[-1,0,1]){m.box([s*.17+k*.05,-.41,.98],[.018,.022,.12],[.95,.65,.1],[.5,0,3],k*.25);m.box([s*.17+k*.08,-.45,1.1],[.01,.03,.03],[.04,.04,.05],[.2,0,3])}}
 return m}
/* ريشة واحدة تُكرَّر بالـ Instancing */
function featherMesh(N=9){const m=new Mesh();for(let i=0;i<=N;i++){const y=i/N,w=.5*Math.pow(Math.sin(Math.PI*Math.min(1,y*.8+.1)),.62)*(y>.8?Math.sqrt(Math.max(0,1-((y-.8)/.2)**2)):1)*(y<.06?.5:1);for(const x of[-1,-.4,0,.4,1]){m.vert([x*w,(1-Math.abs(x))*.016-y*y*.07,y],V.norm([x*.3,1,.14*y]),[1,1,1],[x,y],[.55,0,1])}if(i)for(let k=0;k<4;k++){const b=(i-1)*5+k;m.i.push(b,b+5,b+6,b,b+6,b+1)}}return m}
const BI=15;/* pos3 scale3 r2 color3 quat4 */
function gpuB(mesh,arr){const o={n:mesh.i.length,c:arr.length/BI,vao:gl.createVertexArray(),ib:gl.createBuffer()};gl.bindVertexArray(o.vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh.v),gl.STATIC_DRAW);[3,3,3,2,3].reduce((f,s,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,gl.FLOAT,false,56,f*4);return f+s},0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(mesh.i),gl.STATIC_DRAW);
 gl.bindBuffer(gl.ARRAY_BUFFER,o.ib);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.DYNAMIC_DRAW);[3,3,2,3,4].reduce((f,s,i)=>{gl.enableVertexAttribArray(5+i);gl.vertexAttribPointer(5+i,s,gl.FLOAT,false,BI*4,f*4);gl.vertexAttribDivisor(5+i,1);return f+s},0);gl.bindVertexArray(null);return o}
const updB=(o,a,n)=>{gl.bindBuffer(gl.ARRAY_BUFFER,o.ib);gl.bufferData(gl.ARRAY_BUFFER,a.subarray(0,n),gl.DYNAMIC_DRAW);o.c=n/BI};
/* اتجاه ريشة: d للأمام، n للأعلى */
function fq(d,n,tw=0){d=V.norm(d);let x=V.norm(V.cross(n,d)),y=V.cross(d,x);if(tw){const c=Math.cos(tw),s=Math.sin(tw),X=V.add(V.mul(x,c),V.mul(y,s));y=V.cross(d,X);x=X}return Q.basis(x,y,d)}
/* Feather Groom: تمشيط مئات الريشات على سطح الجسم */
function groom(){const a=[],ord=BODY.v.map((p,i)=>i).filter(i=>BODY.v[i][2]>-1.0).sort((i,j)=>BODY.v[j][2]-BODY.v[i][2]),used=[];
 for(const i of ord){const p=BODY.v[i],n=BODY.n[i],sp=mix(.075,.12,sstep(-1,-.2,p[2]));if(used.some(q=>Math.abs(q[2]-p[2])<sp&&V.len(V.sub(q,p))<sp))continue;used.push(p);let d=V.sub([0,0,1],V.mul(n,n[2]));d=V.norm(V.add(V.norm(d),V.mul(n,.09)));const back=sstep(-.05,.35,n[1]),nk=sstep(-1,-.35,p[2]),len=mix(.2,.36,nk)*rr(.9,1.1),j=rr(.88,1.12);
  const dark=n[1]>.12+rr(-.08,.08),col=dark?V.mul([.125,.13,.15],j):V.mul(V.mix([.84,.76,.62],[.8,.68,.5],rnd()),j),ty=dark?2:p[2]>-.72?3:2.9;const c2=dark?col:col;
  a.push(...V.add(p,V.mul(n,.004+rnd()*.008)),len*.62,1,len,ty,1,...c2,...fq(V.add(d,[rr(-.06,.06),0,0]),n))}return a}
/* Inverse Kinematics: كتف ← كوع ← رسغ */
function ik(S,W,l1,l2,h){let d=V.sub(W,S),L=V.len(d);const mx=(l1+l2)*.995;if(L>mx){d=V.mul(d,mx/L);L=mx;W=V.add(S,d)}const u=V.mul(d,1/L),a=(l1*l1-l2*l2+L*L)/(2*L),q=Math.sqrt(Math.max(0,l1*l1-a*a)),p=V.norm(V.sub(h,V.mul(u,V.dot(h,u))));return[V.add(V.add(S,V.mul(u,a)),V.mul(p,q)),W]}
const FB=new Float32Array(BI*420),SB=new Float32Array(BI*12);let fn=0,sn=0;
const pf=(p,w,l,ty,sd,c,q,cv=1)=>{FB.set([...p,w,cv,l,ty,sd,...c,...q],fn);fn+=BI};
/* وضع الجناحين والذيل: ph طور الرفرفة، amp شدتها، tuck ضم الجناح، turn الميل */
function pose(ph,amp,tuck,turn,brake){fn=0;sn=0;
 for(const s of[-1,1]){const up=Math.sin(ph),lift=.16-tuck*.12,th=lift+amp*up*.72+turn*s*.1,ext=(1-.2*amp*Math.max(0,-Math.cos(ph)*-1)*.8)*(1-tuck*.42);
  const S=[s*.33,.17,-.38],W0=V.add(S,[s*1.86*ext*Math.cos(th),1.86*ext*Math.sin(th),-.34+tuck*.12-.12*amp*Math.cos(ph)]);const[E,W]=ik(S,W0,.92,1.12,[0,-.12,1]);
  const th2=th*1.05+amp*Math.sin(ph-.85)*.5+(1-amp)*.1,sw=mix(.5,1.28,tuck)+.22*amp*Math.max(0,Math.cos(ph)),hd=V.norm([s*Math.cos(th2)*Math.cos(sw),Math.sin(th2)*Math.cos(sw*.6),Math.sin(sw)]),T=V.add(W,V.mul(hd,.78));
  const nrm=(a,b)=>{const c=V.norm(V.cross(V.sub(b,a),[0,0,1]));return c[1]<0?V.mul(c,-1):c},n1=nrm(S,E),n2=nrm(E,W),n3=(()=>{const c=V.norm(V.cross(hd,[0,-.05,1]));return c[1]<0?V.mul(c,-1):c})();
  const dk=[.085,.088,.105],md=[.125,.132,.155];
  /* قوادم */for(let i=0;i<10;i++){const t=i/9,p=V.mix(W,T,t),d=V.norm(V.mix([s*.22,.02,1],V.add(hd,[0,0,.12*(1-tuck)]),Math.pow(t,.85)*.94)),l=mix(1.34,2.02,Math.sin(t*1.45))*(t>.95?.95:1);pf(V.add(p,V.mul(n3,-.01-.008*i)),mix(.34,.25,t),l,1,s,V.mul(dk,1+.12*(i%2)),fq(d,n3,s*-.1),1+amp*1.5)}
  /* خوافي */for(let i=0;i<12;i++){const t=i/11,p=V.mix(E,W,t),d=V.norm([s*mix(-.03,.2,t),.02,1]);pf(V.add(p,V.mul(n2,-.012+.004*(i%2))),.34,mix(1.12,1.3,t),1,s,V.mul(dk,1.06+.1*(i%2)),fq(d,n2,s*-.09),1+amp)}
  for(let i=0;i<8;i++){const t=i/7,p=V.mix(V.add(S,[-s*.05,-.02,.1]),E,t);pf(V.add(p,V.mul(n1,-.005)),.36,mix(1.05,1.12,t),1,s,V.mul(md,.95+.1*(i%2)),fq([s*mix(-.06,-.02,t),.01,1],n1,s*-.09))}
  /* أغطية */const A=t=>t<.3?[V.mix(S,E,t/.3),n1]:t<.66?[V.mix(E,W,(t-.3)/.36),n2]:[V.mix(W,T,(t-.66)/.34),n3];
  [[.66,.3,22,.035,.03],[.46,.25,24,.05,-.03],[.33,.2,26,.058,-.09],[.24,.16,28,.05,-.15]].forEach(([l,w,N,h,z],r)=>{for(let i=0;i<N;i++){const t=(i+(r%2)*.5)/N,[p,n]=A(Math.min(.995,t)),k=sstep(.66,1,t),d=V.norm(V.mix([s*.08,-.01-.03*r,1],V.add(hd,[0,0,.25]),k*.86)),q=V.add(V.add(p,V.mul(n,h)),V.mul(V.norm([0,0,1]),z*(1-k*.6)));pf(q,w,l*(1+k*.35),2,s,V.mul(md,(1+.14*Math.sin(i*2.3+r))*(1+.12*r)),fq(d,n,s*-.05))}});
  /* بطانة الجناح */for(let r=0;r<2;r++)for(let i=0;i<18;i++){const t=(i+r*.5)/18,[p,n]=A(t*.99),k=sstep(.66,1,t),d=V.norm(V.mix([s*.08,.0,1],V.add(hd,[0,0,.3]),k*.86));pf(V.add(p,V.mul(n,-.055-.02*r)),.25,r?.4:.68,5,s,[.78,.7,.57],fq(V.add(d,V.mul(n,-.05)),V.mul(n,-1)),.25)}
  /* عظام الجناح (كتلة العضل) */[[S,E,.085,.055],[E,W,.07,.045],[W,T,.05,.03]].forEach(([a,b,r,h])=>{const d=V.sub(b,a),L=V.len(d);SB.set([...V.mix(a,b,.5),r,h,L*.56,0,0,.13,.135,.155,...fq(d,[0,1,0])],sn);sn+=BI});}
 /* ذيل */const sp=.16+brake*.32+Math.abs(turn)*.22;for(let i=0;i<12;i++){const k=(i-5.5)/5.5,o=Math.abs(k);pf([k*.1,.075-.012*(1-o),1.02],.3,1.62-o*.12,4,1,V.mul([.14,.145,.165],1+.1*(i%2)),fq([Math.sin(k*sp),-.03-brake*.14-turn*k*.1,Math.cos(k*sp)],V.norm([turn*.35,1,0]),k*-.12))}
 for(let i=0;i<7;i++){const k=(i-3)/3;pf([k*.12,.11,.84],.26,.6,2,1,[.13,.137,.16],fq([k*.12,-.03,1],[0,1,0]));pf([k*.11,.0,.82],.25,.62,5,1,[.84,.76,.62],fq([k*.12,.02,1],[0,-1,0]))}}

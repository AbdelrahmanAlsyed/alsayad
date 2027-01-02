{
const $=id=>document.getElementById(id), B=window.BANK, CH=['#ffe27a','#ff9db0','#9fe3ff','#ffc078','#c3f08c','#dcc4ff','#ffffff'];
const bold=s=>s.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const tex=s=>s.split('$').map((p,i)=>i%2?katex.renderToString(p,{output:'html',throwOnError:false}):bold(esc(p))).join('');
const M=window.META, KEY='sayad-'+M.slug;
const right=(q,c)=>c===q.a||!!q.alt?.includes(c);
let done={}; try{done=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(done))}catch{}};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let T=0,Q=0,shown=0,run=0,skip=false,busy=false;
const id=()=>`${T+1}-${Q+1}`, cur=()=>B[T].q[Q];

/* ---------- الكتابة بالطباشير خلف نقطة الليزر ---------- */
const laser=$('laser'), board=$('board');
// يقسم السطر إلى وحدات: كل رمز رياضي أو كلمة وحدة تنكشف تدريجيًا
function units(el){
  const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),texts=[];
  while(w.nextNode())if(!w.currentNode.parentElement.closest('.katex')&&w.currentNode.data.trim())texts.push(w.currentNode);
  for(const t of texts){const f=document.createDocumentFragment();
    for(const p of t.data.split(/(\s+)/)){if(!p.trim()){f.append(p);continue}const s=document.createElement('span');s.className='u';s.textContent=p;f.append(s)}
    t.replaceWith(f)}
  for(const e of el.querySelectorAll('.katex *')){
    if(e.closest('svg')&&e.tagName.toLowerCase()!=='svg')continue;
    if(e.tagName.toLowerCase()==='svg'||e.matches('.frac-line')||(!e.children.length&&e.textContent.replace(/[\u200b\s]/g,'')))e.classList.add('u')}
  return [...el.querySelectorAll('.u')];
}
function write(el,ms,me){
  const us=units(el),rtl=getComputedStyle(el).direction==='rtl';
  if(calm){us.forEach(u=>u.classList.add('on'));return Promise.resolve()}
  return new Promise(ok=>{
    let k=0,t0=null;
    const step=t=>{
      if(me!==run)return ok();
      if(skip){us.forEach(u=>{u.classList.add('on');u.style.clipPath=''});return ok()}
      if(k>=us.length)return ok();
      const u=us[k]; t0??=t;
      const n=Math.max(1,u.textContent.length||3),p=Math.min(1,(t-t0)/(n*ms)),hide=(1-p)*100;
      u.classList.add('on');
      u.style.clipPath=p<1?(rtl?`inset(-60% -10% -60% ${hide}%)`:`inset(-60% ${hide}% -60% -10%)`):'';
      const a=u.getBoundingClientRect(),b=board.getBoundingClientRect();
      const x=rtl?a.right-a.width*p:a.left+a.width*p, y=a.top+a.height*(.5+.18*Math.sin(t/38));
      laser.style.opacity=1;laser.style.transform=`translate(${x-b.left}px,${y-b.top}px)`;
      if(p>=1){k++;t0=t}
      requestAnimationFrame(step)};
    requestAnimationFrame(step)});
}
const wide=e=>{const r=e.getBoundingClientRect().right+1-parseFloat(getComputedStyle(e).paddingRight);return[...e.querySelectorAll('.base')].some(b=>b.getBoundingClientRect().right>r)};
const fit=e=>{e.style.fontSize='';let f=parseFloat(getComputedStyle(e).fontSize);while(wide(e)&&f>12)e.style.fontSize=(f-=1)+'px'};
async function line(ms,me){
  const s=cur().s,i=shown++,st=s[i],li=document.createElement('li');
  li.style.setProperty('--c',CH[i%CH.length]); if(i===s.length-1)li.className='last';
  li.innerHTML=`<i>${i+1}</i><div class="m">${tex(st.m)}</div>${st.n?`<div class="n">${tex(st.n)}</div>`:''}`;
  $('sol').hidden=false;
  const m=li.children[1],n=li.children[2]; if(!calm)n&&(n.style.visibility='hidden');
  $('lines').append(li); li.scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'});
  fit(m); await write(m,ms,me); if(me!==run)return;
  if(n){n.style.visibility='';await write(n,ms*.8,me)}
}
async function solve(all){
  if(busy){skip=true;if(all)allNow=true;return}
  const s=cur().s; if(shown>=s.length){ if(!all)return; shown=0;$('lines').innerHTML='' }
  const me=++run; busy=true; allNow=all; bar();
  do{skip=false;await line(allNow?34:52,me);if(me!==run)return;if(allNow&&!calm)await new Promise(r=>setTimeout(r,skip?0:350));if(me!==run)return}while(allNow&&shown<s.length);
  busy=false;skip=false;laser.style.opacity=0;
  if(shown>=s.length&&!done[id()]){done[id()]={s:1};save();paint()}
  bar();
}
let allNow=false;
const stop=()=>{run++;busy=skip=allNow=false;shown=0;laser.style.opacity=0;$('lines').innerHTML='';$('sol').hidden=true};

/* ---------- السؤال ---------- */
function paint(){
  const q=cur(),d=done[id()];
  [...$('opts').children].forEach((b,i)=>{b.disabled=!!d;b.className=d?(i===q.a||(right(q,i)&&d.c===i)?'good':i===d.c?'bad':''):''});
  [...$('dots').children].forEach((e,i)=>{const k=done[`${T+1}-${i+1}`];e.className=(i===Q?'now ':'')+(!k?'':k.s?'seen':right(B[T].q[i],k.c)?'ok':'no')});
  $('verdict').textContent=!d?'':d.s?'شاهدت الحل. امسح السبورة وجرّب بنفسك':right(q,d.c)?'أحسنت، إجابة صحيحة':'ليست هذه. الإجابة الصحيحة مضاءة، وشاهد الحل لتعرف السبب';
}
function bar(){
  const n=cur().s.length;
  $('step').textContent=busy?'أكمل السطر فورًا':shown===0?'الحل خطوة خطوة':shown<n?`الخطوة التالية (${shown+1} من ${n})`:'انتهى الحل';
  $('step').disabled=!busy&&shown>=n; $('full').textContent=!busy&&shown>=n?'أعد الشرح':'الحل الكامل';
  $('prev').disabled=!T&&!Q; $('next').disabled=T===B.length-1&&Q===B[T].q.length-1;
}
function quiz(){
  stop(); const q=cur(),t=B[T];
  $('where').innerHTML=`<bdi dir="ltr">${T+1}. ${esc(t.en)}</bdi><br>سؤال ${Q+1} من ${t.q.length}`;
  $('text').innerHTML=`<b>${q.n}.</b> `+tex(q.t);$('trans').textContent=q.ar||'';$('fig').innerHTML=q.fig||'';
  $('opts').innerHTML=q.o.map((o,i)=>`<button data-i="${i}"><i>${'ABCDEFGH'[i]}</i><span>${o.fig||tex(o)}</span></button>`).join('');
  $('dots').innerHTML=t.q.map((_,i)=>`<a href="#t${T+1}-q${i+1}">${i+1}</a>`).join('');
  fit($('text'));document.querySelectorAll('#opts button>span').forEach(fit);
  paint();bar();
}
function home(){
  stop();
  $('hint').textContent=`${B.reduce((n,t)=>n+t.q.length,0)} سؤالًا في ${B.length} موضوعًا. اختر موضوعًا وابدأ`;
  $('tiles').innerHTML=B.map((t,i)=>{const k=t.q.map((_,j)=>done[`${i+1}-${j+1}`]),ok=k.filter((d,j)=>d&&d.c!=null&&right(t.q[j],d.c)).length,n=k.filter(Boolean).length;
    return `<a href="#t${i+1}-q1" style="--c:${CH[i%6]}"><b>${i+1}</b><span>${esc(t.en)}</span><em>${esc(t.ar)}</em><small>${n?`حللت ${n} · صحيح ${ok}`:`${t.q.length} ${t.q.length>10?"سؤالًا":"أسئلة"}`}</small></a>`}).join('');
  $('reset').hidden=!Object.keys(done).length;
}
function route(){
  const m=/^#t(\d+)-q(\d+)$/.exec(location.hash),on=m&&B[m[1]-1]?.q[m[2]-1];
  $('home').hidden=!!on;$('quiz').hidden=$('bar').hidden=!on;
  if(on){T=m[1]-1;Q=m[2]-1;quiz()}else home();
  scrollTo(0,0);
}
const go=d=>{let t=T,q=Q+d;if(q<0){t--;q=B[t]?.q.length-1}else if(q>=B[t].q.length){t++;q=0}if(B[t])location.hash=`t${t+1}-q${q+1}`};
$('opts').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;done[id()]={c:+b.dataset.i};save();paint()};
$('step').onclick=()=>solve(false);$('full').onclick=()=>solve(true);
$('prev').onclick=()=>go(-1);$('next').onclick=()=>go(1);
$('back').onclick=()=>location.hash='topics';
$('wipe').onclick=()=>{delete done[id()];save();quiz()};
$('reset').onclick=()=>{done={};save();home()};
addEventListener('keydown',e=>{if($('quiz').hidden)return;if(e.key==='ArrowLeft')go(1);if(e.key==='ArrowRight')go(-1)});
addEventListener('hashchange',route);
if(window.OFFLINE){$('tag').textContent='OFFLINE — بدون إنترنت';$('tag').style.background='#000'}
route();
}

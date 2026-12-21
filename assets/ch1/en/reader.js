(function(){
 "use strict";
 const root=document.documentElement, $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
 const drawer=$('#contents'), prefs=$('#settings'), veil=$('#shade'), header=$('#head'), query=$('#query');
 const toc=all('.toc-nav a'), topButton=$('.go-up'), night=$('#night'), choices=all('.choices button');
 const defaults={mode:'cream',size:null,air:false}, store='taranim.chapter01.en.v1';
 const arabic=n=>String(n);
 let cfg=Object.assign({},defaults), panel=null, from=null, frame=0, reading=null;
 const sizes=[17,33], regular=()=>parseInt(getComputedStyle(root).getPropertyValue('--font-base'),10)||23;
 function load(){
  try{
   const saved=JSON.parse(localStorage.getItem(store));
   if(!saved)return;
   if(['night','cream','white'].indexOf(saved.mode)>-1)cfg.mode=saved.mode;
   if(Number.isInteger(saved.size)&&saved.size>=sizes[0]&&saved.size<=sizes[1]) cfg.size=saved.size;
   cfg.air=saved.air===true;
  }catch(e){}
 }
 function save(){try{localStorage.setItem(store,JSON.stringify(cfg))}catch(e){}}
 function pressed(el,test){el.setAttribute('aria-pressed',String(test))}
 function count(){
  const current=cfg.size||regular();
  $('#sizeNum').textContent=arabic(current);
  $('#bigger').disabled=current>=sizes[1];$('#smaller').disabled=current<=sizes[0];
 }
 function appearance(){
  root.dataset.mode=cfg.mode;root.dataset.air=String(cfg.air);
  if(cfg.size)root.style.setProperty('--size',cfg.size+'px');else root.style.removeProperty('--size');
  choices.forEach(b=>pressed(b,b.dataset.mode===cfg.mode));
  pressed(night,cfg.mode==='night');pressed($('#spacing'),cfg.air);
  night.title=cfg.mode==='night'?'Day mode':'Night mode';night.setAttribute('aria-label',night.title);
  $('meta[name="theme-color"]').content=cfg.mode==='night'?'#19292f':cfg.mode==='white'?'#ffffff':'#fffdf8';
  count();queue();
 }
 function remember(){
  if(!window.scrollY)return null;
  const line=header.offsetHeight+42;
  const candidates=all('#chapter-opening>header,.volume-section>div:first-child,.reading [data-block],.epigraph,.leaf h3,.leaf h4,.leaf p,.borrowed,figure,details,.ending-copy p,.endnotes h2,.endnotes li');
  const node=candidates.find(el=>el.getBoundingClientRect().bottom>=line);
  if(!node)return null;
  const r=node.getBoundingClientRect();
  return {node:node,ratio:Math.max((line-r.top)/r.height,0),dy:Math.min(line-r.top,0),line:line};
 }
 function hold(place){
  if(!place)return;
  const r=place.node.getBoundingClientRect();
  window.scrollBy(0,Math.round(r.top+r.height*place.ratio+place.dy-place.line));
 }
 function change(opts){
  const place=remember();
  Object.assign(cfg,opts);appearance();save();hold(place);
 }
 let daylight='cream';
 choices.forEach(b=>b.addEventListener('click',()=>{
  if(b.dataset.mode!=='night')daylight=b.dataset.mode;
  change({mode:b.dataset.mode});
 }));
 night.addEventListener('click',()=>{
  if(cfg.mode!=='night')daylight=cfg.mode;
  change({mode:cfg.mode==='night'?daylight:'night'});
 });
 [1,-1].forEach(s=>$(s>0?'#bigger':'#smaller').addEventListener('click',()=>{
  const val=(cfg.size||regular())+s;
  change({size:Math.max(sizes[0],Math.min(sizes[1],val))});
 }));
 $('#spacing').addEventListener('click',()=>change({air:!cfg.air}));
 $('#reset').addEventListener('click',()=>{daylight='cream';change(defaults)});
 $('#print').addEventListener('click',()=>{close(false);window.print()});
 window.addEventListener('beforeprint',()=>close(false));
 function update(){
  frame=0;
  const y=Math.max(0,window.scrollY), max=Math.max(1,root.scrollHeight-window.innerHeight);
  $('.progress i').style.transform='scaleX('+Math.min(1,y/max)+')';
  topButton.hidden=y<window.innerHeight*.8;
 }
 function queue(){if(!frame) frame=requestAnimationFrame(update)}
 window.addEventListener('scroll',queue,{passive:true});
 window.addEventListener('resize',()=>{count();queue()});
 window.addEventListener('load',queue);
 function normalize(s){return s.normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g,"").replace(/[ʾʿ‘’'"]/g,"").replace(/[^a-z0-9\u0621-\u064a]+/g," ").trim()}
const branchSet=all('.idx-group'),navroot=$('.toc-nav');
 function fold(g,open){
  const btn=g.querySelector('.branch'),lst=g.querySelector('.entries');
  if(!btn)return;
  btn.setAttribute('aria-expanded',String(open));lst.hidden=!open;
 }
 branchSet.forEach(g=>{
  fold(g,false);
  const btn=g.querySelector('.branch');
  if(btn)btn.addEventListener('click',()=>{
   let newOpen=btn.getAttribute('aria-expanded')!=='true';
   fold(g,newOpen);
   if(newOpen){
    const box=$('.drawer-main');
    if(g.getBoundingClientRect().bottom>box.getBoundingClientRect().bottom)
     box.scrollTop+=g.getBoundingClientRect().top-box.getBoundingClientRect().top-4;
   }
  });
 });
 function filter(){
  const q=normalize(query.value);
  const terms=q.split(' '),match=a=>{
   const text=normalize([a.textContent,a.getAttribute('aria-label')||''].join(' '));
   return terms.every(p=>text.includes(p));
  };
  let hits=0;
  branchSet.forEach(g=>{
   const head=g.querySelector('.idx-root'),children=Array.from(g.querySelectorAll('.entries a'));
   const mainHit=match(head);let matched=0;
   children.forEach(a=>{
    const hit=match(a);a.hidden=Boolean(q)&&!hit&&!mainHit;
    a.classList.toggle('hit',Boolean(q)&&hit);
    if(hit)matched++;
   });
   g.hidden=!!q&&!mainHit&&!matched;
   head.classList.toggle('hit',Boolean(q)&&mainHit);
   if(!g.hidden)hits++;
   fold(g,Boolean(q)&&matched>0);
  });
  $('#none').hidden=hits>0;
  $('.drawer-main').scrollTop=0;
 }
 query.addEventListener('input',filter);
 query.addEventListener('keydown',e=>{
  if(e.key==='Enter'){
   const first=navroot.querySelector('a.hit')||toc.find(t=>t.getClientRects().length);
   if(first){e.preventDefault();first.click()}
  }
 });
 function current(){
  const threshold=header.offsetHeight+Math.min(window.innerHeight*.28,180);
  let active=null,top=-Infinity;
  toc.forEach(a=>{
   a.removeAttribute('aria-current');
   const target=document.getElementById(a.hash.slice(1));
   if(target){
    const y=target.getBoundingClientRect().top;
    if(y<=threshold&&y>=top){active=a;top=y}
   }
  });
  branchSet.forEach(g=>g.classList.toggle('is-here',!!active&&g.contains(active)));
  if(active)active.setAttribute('aria-current','location');
  const box=$('.drawer-main');
  box.scrollTop=0;
  if(active){
   const g=active.closest('.idx-group');
   box.scrollTop=Math.max(0,g.getBoundingClientRect().top-box.getBoundingClientRect().top-box.clientHeight*.38);
  }
 }

 function focus(el){if(el)try{el.focus({preventScroll:true})}catch(e){el.focus()}}
 function under(value){all('main,.head,footer,.go-up,.skip,.ch-jump').forEach(el=>{el.inert=value})}
 function show(next,trigger){
  if(panel)close(false);
  reading=remember();panel=next;from=trigger;
  from.setAttribute('aria-expanded','true');
  if(next===drawer){query.value='';filter()}
  veil.hidden=false;panel.classList.add('open');root.classList.add('popup');
  under(true);focus(panel);hold(reading);
  if(next===drawer)current();
 }
 function close(restore){
  if(!panel)return;
  const place=remember(),origin=from;
  panel.classList.remove('open');root.classList.remove('popup');veil.hidden=true;
  from.setAttribute('aria-expanded','false');under(false);
  panel=null;from=null;reading=null;
  if(restore!==false)focus(origin);
  hold(place);queue();
 }
 $('#indexButton').addEventListener('click',e=>{e.preventDefault();show(drawer,e.currentTarget)});
 $('#settingsButton').addEventListener('click',e=>show(prefs,e.currentTarget));
 all('[data-close]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();close()}));
 veil.addEventListener('click',()=>close());
 all('#contents nav a').forEach(a=>a.addEventListener('click',()=>close(false)));
 document.addEventListener('keydown',e=>{
  if(!panel)return;
  if(e.key==='Escape'){e.preventDefault();close();return}
  if(e.key!=='Tab')return;
  const items=Array.from(panel.querySelectorAll('a[href],button,input')).filter(b=>!b.hidden&&!b.disabled&&b.getClientRects().length);
  const first=items[0],last=items[items.length-1],active=document.activeElement;
  if(e.shiftKey&&(active===first||active===panel||!panel.contains(active))){e.preventDefault();last.focus()}
  else if(!e.shiftKey&&(active===last||active===panel||!panel.contains(active))){e.preventDefault();first.focus()}
 });
 window.addEventListener('hashchange',()=>{if(panel)close(false);queue()});
 all('a[role=doc-noteref]').forEach(a=>{
  a.addEventListener('click',()=>{
   const note=document.getElementById(a.hash.slice(1));
   if(note)note.querySelectorAll('.return').forEach(back=>back.setAttribute('href','#'+a.id));
  });
 });
 if($('#jump')){
 const num=$('#number'),err=$('#jump-error');
 num.addEventListener('input',()=>{err.hidden=true});
 $('#jump').addEventListener('submit',ev=>{
  ev.preventDefault();
  const value=num.value.trim().replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15));
  const n=Number(value);
  if(!/^\d{1,3}$/.test(value)||n<1||n>363){err.hidden=false;num.select();return}
  err.hidden=true;const target=document.querySelector('#notes li[role="doc-endnote"][value="'+n+'"]');
  if(target){location.hash=target.id;target.focus({preventScroll:true});target.scrollIntoView({block:'start'})}
 });
 }
 const requested=new URLSearchParams(location.search).get('ref');
 if(requested&&document.getElementById('notes')){
  const linkList=Array.from(document.querySelectorAll('#notes li[data-returns]'));
  for(const li of linkList){
   const entry=li.dataset.returns.split(' ').find(x=>x.split('#')[1]===requested);
   if(entry&&location.hash==='#'+li.id)li.querySelectorAll('a.return').forEach(a=>a.setAttribute('href',entry));
  }
 }
 function mark(){
  const id=location.hash.slice(1);
  const el=document.getElementById(id);
  if(!el) return;
  if(el.matches('a[role=doc-noteref]')){
   const destination=document.getElementById(el.hash.slice(1));
   if(destination)destination.querySelectorAll('a.return').forEach(a=>a.href='#'+id);
  }
  const details=el.closest('details');
  if(details)details.open=true;
 }
 window.addEventListener('hashchange',mark);
 mark();

 load();if(cfg.mode!=='night')daylight=cfg.mode;appearance();
})();
(function(){
 const details=document.getElementById('glossary');if(!details)return;
 let opened=false;
 const openFromAnchor=()=>{if(location.hash==='#glossary')details.open=true;};
 window.addEventListener('hashchange',openFromAnchor);
 document.querySelectorAll('a[href="#glossary"]').forEach(a=>a.addEventListener('click',()=>details.open=true));
 openFromAnchor();
 const box=document.getElementById('listen'),msg=document.getElementById('now');
 const keys=Array.from(box.querySelectorAll('button')),pins=Array.from(box.querySelectorAll('i'));
 const AudioCtx=window.AudioContext||window.webkitAudioContext;
 let ctx,player,tones=[],timers=[],run=0;
 function stop(){
  run+=1;
  timers.forEach(t=>clearTimeout(t));timers=[];
  tones.forEach(o=>{try{o.stop()}catch(e){}});tones=[];
  player=null;
  keys.forEach(b=>{b.setAttribute('aria-pressed','false');b.textContent=b.dataset.label;});
  pins.forEach(p=>p.className='');
  msg.textContent='';
 }
 window.addEventListener('beforeprint',()=>{opened=details.open;details.open=true;stop();});
 window.addEventListener('afterprint',()=>{details.open=opened;});
 if(!AudioCtx){keys.forEach(k=>{k.disabled=true});msg.textContent='Audio is unavailable in this browser.';return;}
 function note(t,f){
  const o=ctx.createOscillator(),v=ctx.createGain();
  o.type='sine';o.frequency.setValueAtTime(f,t);
  v.gain.setValueAtTime(.00001,t);v.gain.exponentialRampToValueAtTime(.105,t+.013);
  v.gain.exponentialRampToValueAtTime(.053,t+.085);v.gain.exponentialRampToValueAtTime(.00001,t+.182);
  o.connect(v);v.connect(ctx.destination);o.start(t);o.stop(t+.193);tones.push(o);
 }
 async function start(b){
  const same=player===b;stop();if(same)return;
  player=b;b.setAttribute('aria-pressed','true');b.textContent='Stop';
  const trial=run;
  try{
   if(!ctx)ctx=new AudioCtx();
   await ctx.resume();if(trial!==run)return;
   const t0=ctx.currentTime+.095;
   msg.textContent='Playing the example';
   for(let j=0;j<3;j++)for(let i=0;i<5;i++){
    const t=t0+j*1.72+i*.26,skip=j===2&&i===4;
    if(!skip)note(t,i===4&&b.id==='varied'?659.255:440);
    timers.push(setTimeout(()=>{
     pins.forEach(p=>p.className='');
     pins[i].className=skip?'pause':'on';
    },1000*(t-ctx.currentTime)));
   }
   timers.push(setTimeout(()=>{stop();msg.textContent='Example finished';},5180));
  }catch(e){stop();msg.textContent='This browser could not play the audio.';}
 }
 keys.forEach(b=>{b.dataset.label=b.textContent;b.addEventListener('click',()=>start(b));});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
 window.addEventListener('pagehide',stop);
})();

(function(){
 if(!document.getElementById('paths'))return;
 const d=document,lab=d.getElementById('paths'),cv=lab.querySelector('canvas'),ctx=cv.getContext('2d');
 const now={device:0,watch:0,amount:2};
 const out=d.getElementById('result');
 function draw(){
  const n=[24,400,6000][now.amount],v=[1,.55,0][now.device];
  let seed=201369;
  function random(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
  ctx.fillStyle='#fafffe';ctx.fillRect(0,0,cv.width,cv.height);
  ctx.fillStyle='rgba(15,100,104,.80)';
  for(let i=0;i<n;i++){
   let z,p;
   do{
    z=2*random()-1;
    const a=z*2.9;
    p=(a?Math.sin(a)/a:1)**2*(1+v*Math.cos(10*Math.PI*z))/(1+v);
   }while(random()>p);
   ctx.beginPath();ctx.arc(9+(z+1)*(cv.width-18)/2,8+random()*(cv.height-16),3.05,0,Math.PI*2);ctx.fill();
  }
  let status=['Nothing distinguishes the paths. Interference fringes appear.','The paths are partly distinguishable. The contrast between fringes decreases.','The path markers are fully distinguishable. The interference fringes disappear.'][now.device];
  if(now.amount===0)status='It is hard to see a pattern in so few dots. Increase the number and look again.';
  out.textContent=status+' '+(now.watch?'We waited until tomorrow to read the result. The distribution stayed the same.':'We read the result as soon as it is recorded.');
  cv.setAttribute('aria-label',status);
 }
 Object.keys(now).forEach(key=>{
  const buttons=lab.querySelectorAll('#'+key+' button');
  buttons.forEach(b=>b.addEventListener('click',()=>{
   now[key]=Number(b.dataset.v);
   buttons.forEach(other=>other.setAttribute('aria-pressed',String(b===other)));draw();
  }));
 });
 const openLab=()=>{if(location.hash==='#paths')lab.open=true;};
 window.addEventListener('hashchange',openLab);
 d.querySelectorAll('a[href="#paths"]').forEach(a=>a.addEventListener('click',()=>lab.open=true));
 openLab();draw();
 const dlg=d.createElement('dialog');dlg.className='diagram-modal';dlg.setAttribute('aria-label','Enlarged diagram');
 dlg.innerHTML='<div class="imgbar"><button type="button" id="dismiss">Close</button><button type="button" id="version" aria-pressed="false">Arabic Original</button><button type="button" id="zoom" aria-pressed="false">Zoom In</button></div><div class="imgscroll"><div class="diagramstage"><img alt="Selected diagram from the section on quantum consciousness"></div></div><p></p>';
 d.body.append(dlg);
 const img=dlg.querySelector('img'),z=dlg.querySelector('#zoom'),sc=dlg.querySelector('.imgscroll');
 function zoom(on){z.textContent=on?'Fit':'Zoom In';z.setAttribute('aria-pressed',String(on));dlg.classList.toggle('zoomin',on);
  if(on){sc.scrollLeft=(sc.scrollWidth-sc.clientWidth)/2;sc.scrollTop=(sc.scrollHeight-sc.clientHeight)/2;}}
 d.querySelectorAll('.plate button').forEach(b=>b.addEventListener('click',()=>{
  const picture=b.querySelector('img');
  const stage=dlg.querySelector('.diagramstage');
  stage.querySelector('.legend-layer')?.remove();
  stage.append(b.querySelector('.legend-layer').cloneNode(true));
  dlg.classList.remove('show-original');
  const version=dlg.querySelector('#version');
  version.textContent='Arabic Original';version.setAttribute('aria-pressed','false');
  version.onclick=()=>{let orig=dlg.classList.toggle('show-original');version.textContent=orig?'English Labels':'Arabic Original';version.setAttribute('aria-pressed',String(orig));};
  img.src=picture.src;img.alt=picture.alt;dlg.querySelector('p').textContent=b.closest('figure').querySelector('figcaption').textContent;
  if(!dlg.showModal){window.open(picture.src,'_blank','noopener');return}
  zoom(false);dlg.showModal();
 }));
 z.addEventListener('click',()=>zoom(!dlg.classList.contains('zoomin')));
 img.addEventListener('click',()=>z.click());
 dlg.querySelector('#dismiss').addEventListener('click',()=>dlg.close());
 dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
})();

(function(){
if(!document.getElementById("part-7"))return;
const w=document.getElementById("fwin"),z=w.querySelector("[data-z]"),pic=w.querySelector("img"),pane=w.querySelector(".pane");
function zoom(b){pic.classList.toggle('large',b);z.textContent=b?'Zoom Out':'Zoom In';z.setAttribute("aria-pressed",String(b));requestAnimationFrame(()=>{pane.scrollLeft=(pane.scrollWidth-pane.clientWidth)/2;pane.scrollTop=0})}
const centerImage=document.querySelector('#part-7 .scene img'),subImage=document.querySelector('[data-image=pair] img');
const names={pair:'Marked area',center:'The Milky Way',fig:'Comparing the two networks',art:'Section illustration'};
function view(a,label){
 pic.src=a.src;pic.alt=a.alt;w.querySelector('#imgname').textContent=label;w.showModal();zoom(false);
}
for(const button of document.querySelectorAll('.showfig')){
 const par=button.parentElement,photo=par.querySelector('img');
 function show(){view(photo,names[par.dataset.image])}
 button.addEventListener('click',show);photo.addEventListener('click',show)
}
function closestars(){view(subImage,'Marked area')}
document.querySelector('.locator').addEventListener('click',closestars);
document.querySelector('.toClose').addEventListener('click',closestars);
document.querySelector('.toFull').addEventListener('click',()=>view(centerImage,'Abell 3128'));
centerImage.addEventListener('click',()=>view(centerImage,'Abell 3128'));
w.querySelector('[data-cl]').addEventListener('click',()=>w.close());
w.addEventListener('click',e=>{if(e.target===w)w.close()});
z.addEventListener('click',()=>zoom(!pic.classList.contains("large")));pic.addEventListener('click',()=>z.click());
})();
(()=>{
'use strict';
const id=name=>document.getElementById(name), all=(sel,root=document)=>Array.from(root.querySelectorAll(sel)), root=document.documentElement;
const ar=n=>String(n).replace(/\d/g,c=>'٠١٢٣٤٥٦٧٨٩'[c]);
const key='taranim.chapter13.';
function recall(k){try{return localStorage.getItem(key+k)}catch{return null}}
function keep(k,val){try{localStorage.setItem(key+k,val);return true}catch{return false}}
const overview=document.querySelector('.overview');
id('contents-outline').addEventListener('toggle',()=>tick());
// Keep one local reading position. It never overrides a direct link or browser history.
const resume=id('resume'), passages=all('.copy > [id]');
function offerBookmark(mark) {
 const spot=id(mark);
 if(!spot || !spot.matches('.copy > [id]'))return;
 const label=spot.closest('.movement').dataset.current;
 resume.href='#'+mark;
 resume.textContent='واصل القراءة من '+label;
 resume.hidden=false
}
offerBookmark(recall('place'));
let readingTimer,bookmark=null;
function savePosition(){
 if(scrollY<innerHeight*.65 || id('notes').getBoundingClientRect().top < innerHeight*.45 || document.querySelector('dialog[open]'))return;
 let left=0,right=passages.length;
 while(left<right){
  const mid=(left+right)>>1;
  if(passages[mid].getBoundingClientRect().bottom>innerHeight*.26)right=mid;
  else left=mid+1
 }
 const spot=passages[left];
 if(!spot || spot.getBoundingClientRect().top>=innerHeight || spot===bookmark)return;
 if(keep('place',spot.id)) {
  bookmark=spot;
  if(!resume.hidden)offerBookmark(spot.id)
 }
}
addEventListener('scroll',()=>{clearTimeout(readingTimer);readingTimer=setTimeout(savePosition,550)},{passive:true});
addEventListener('pagehide',savePosition);

overview.addEventListener('toggle',()=>tick());
const bar=document.querySelector('.bar');
let current,scheduled=false;
const sections=all('[data-current]'),links=all('.tocrow>a'),progress=id('progress'),up=document.querySelector('.top');
function sync(){
 scheduled=false;
 const barrier=Math.max(innerHeight*.22,bar.offsetHeight+30);
 const now=sections.filter(e=>e.getBoundingClientRect().top<=barrier).pop()||sections[0];
 if(now!==current){
  current=now;id('current').textContent=now.dataset.current;
  links.forEach(a=>{const same=a.hash==='#'+now.id;
   a.closest('.item').classList.toggle('now',same);if(same)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')
  })
 }
 const dist=Math.max(1,id('notes').getBoundingClientRect().top+scrollY-innerHeight*.36);
 const pct=Math.min(1,Math.max(0,scrollY/dist));
 progress.style.transform='scaleX('+pct+')';up.hidden=scrollY<innerHeight*.8
}
function tick(){if(!scheduled){scheduled=true;requestAnimationFrame(sync)}}
addEventListener('scroll',tick,{passive:true});addEventListener('resize',tick);
let fadeTimer;addEventListener('scroll',()=>{up.classList.remove('idle');clearTimeout(fadeTimer);fadeTimer=setTimeout(()=>up.classList.add('idle'),1500)},{passive:true});
const viewer=id('viewer'), drawer=id('contents'), foot=id('footnote'), journal=id('diary'), q=id('q');
function openPanel(d){
 const open=document.querySelector('dialog[open]'); if(open) open.close();
 d.showModal();d.scrollTop=0;
 if(d===drawer){if(q.value){q.value='';search()}if(!q.value){const now=drawer.querySelector('.item.now');if(now&&now.offsetTop>drawer.clientHeight-130)drawer.scrollTop=now.offsetTop-165}
 if(innerWidth>900)q.focus({preventScroll:true})}
 if(d===journal)id('memo').focus({preventScroll:true})
}
all('[data-dialog]').forEach(b=>b.onclick=()=>openPanel(id(b.dataset.dialog)));
all('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
all('dialog').forEach(d=>{d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})});
all('.branch').forEach(b=>b.onclick=()=>{const sub=id(b.getAttribute('aria-controls'));sub.hidden=!sub.hidden;b.setAttribute('aria-expanded',!sub.hidden)});
drawer.addEventListener('close',()=>{
 if(location.hash==='#chapter-map'||location.hash==='#toc'){
  try{history.replaceState(null,'',location.pathname+location.search)}catch{}
 }
});
let clearGlow;
function jump(a,flash=false){
 let tar=id(a.hash.slice(1));if(!tar)return;
 if(tar.matches('.legacy'))tar=tar.parentElement;
 const d=a.closest('dialog');if(d)d.close();
 const hidden=tar.closest('details');if(hidden) hidden.open=true;
 if(location.hash!==a.hash){try{history.pushState(null,'',a.hash)}catch{location.hash=a.hash}}
 if(flash && tar.querySelector('details.witness'))tar.querySelector('details.witness').open=true;
 tar.scrollIntoView({block:'start'});tick();
 if(!tar.hasAttribute('tabindex')&&tar.tagName!=='A')tar.tabIndex=-1;
 tar.focus({preventScroll:true});
 if(flash){clearTimeout(clearGlow);all('.hit').forEach(x=>x.classList.remove('hit'));tar.classList.add('hit');clearGlow=setTimeout(()=>tar.classList.remove('hit'),2700)}
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');if(!a||e.button!==0||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
 const target=id(a.hash.slice(1));if(!target)return;
 e.preventDefault();
 if(a.classList.contains('nref')){
  all('.backref',target).forEach(link=>{
   if(link.hash==='#'+a.id)link.setAttribute('aria-current','location');
   else link.removeAttribute('aria-current');
  });
  const copy=target.cloneNode(true);all('.backref',copy).forEach(n=>n.remove());id('excerpt').replaceChildren(...copy.querySelector('div').childNodes);
  id('footnote-title').textContent='الحاشية '+a.textContent;id('nlink').href=a.hash;openPanel(foot)
 }else{jump(a,a.closest('#hits')!==null||a.classList.contains('backref'))}
});
addEventListener('popstate',()=>{const d=document.querySelector('dialog[open]');if(d)d.close();tick()});
const big=id('big'),view=id('viewport'),zoom=id('zoom');
function resizePic(enable){
 view.classList.toggle('enlarged',enable);
 big.style.width=enable?Math.max(Math.min(big.naturalWidth,view.clientWidth*2.35),view.clientWidth*1.65)+'px':'100%';
 zoom.querySelector('span').textContent=enable?'تصغير':'تكبير';
 zoom.setAttribute('aria-pressed',String(enable));view.scrollTo((view.scrollWidth-view.clientWidth)/2,(view.scrollHeight-view.clientHeight)/2)
}
const caption=id('detail-caption');
const artButtons=all('main .art.zoomable');
const folder=id('panels'),gallery=id('album'),manifest=artButtons.map((b,i)=>{
  const panel=b.closest('figure'),credit=panel.querySelector('figcaption'),im=b.querySelector('img');
  const label=credit?credit.querySelector('b').textContent:b.dataset.art;
  const thumb=document.createElement('button'),pic=new Image(),title=document.createElement('span');
  thumb.type='button';thumb.className='thumb';thumb.dataset.group=credit?'source':'new';
  pic.alt='';pic.loading='lazy';pic.decoding='async';pic.src=im.dataset.preview||im.src;title.textContent=label;
  thumb.setAttribute('aria-label','عرض الصورة، '+label);thumb.append(pic,title);folder.append(thumb);
  b.onclick=()=>showPicture(i,false);thumb.onclick=()=>showPicture(i,true);return {panel,credit,im,label,thumb,b}
});
let pageIndex=0;
document.querySelector('.cover-view').onclick=()=>showPicture(manifest.findIndex(r=>r.panel.id==='p473'),false);
function showPicture(index,fromAlbum){
  const order=manifest.map((row,i)=>i);
  if(fromAlbum!==undefined)pageIndex=index;
  else {
    const target=order.indexOf(pageIndex)+Math.sign(index-pageIndex);
    pageIndex=order[(target+order.length)%order.length];
  }
  const {im,label,credit}=manifest[pageIndex];
  const curr=manifest[pageIndex].b.closest('section')?.dataset.current||'غلاف الفصل';
  const clean=credit?.cloneNode(true); if(clean) all('.nref',clean).forEach(n=>n.remove());
  caption.textContent=clean?clean.textContent.trim():curr+' · '+label+' — '+im.alt;
  caption.hidden=false;caption.scrollTop=0;
  id('picturePosition').textContent=ar(order.indexOf(pageIndex)+1)+' من '+ar(order.length);
  big.alt=im.alt;big.src=im.src;
  if(!viewer.open)openPanel(viewer);
  resizePic(false);
}
function showGallery(){
  
  openPanel(gallery);const item=manifest[pageIndex].thumb;
  if(!item.hidden){item.scrollIntoView({block:'center'});item.focus({preventScroll:true})}
}
id('prevImage').onclick=()=>showPicture(pageIndex-1);
id('nextImage').onclick=()=>showPicture(pageIndex+1);
id('allImages').onclick=showGallery;
id('inBook').onclick=()=>{
  const {b,panel}=manifest[pageIndex];viewer.close();
  panel.scrollIntoView({block:'center'});b.focus({preventScroll:true});tick()
};
viewer.addEventListener('keydown',e=>{
  if(view.classList.contains('enlarged'))return;
  if(e.key==='ArrowRight'){e.preventDefault();showPicture(pageIndex-1)}
  if(e.key==='ArrowLeft'){e.preventDefault();showPicture(pageIndex+1)}
});
let sw;
view.addEventListener('touchstart',ev=>{
 sw=null;
 if(ev.touches.length===1&&!view.classList.contains('enlarged'))sw=[ev.touches[0].clientX,ev.touches[0].clientY]
},{passive:true});
view.addEventListener('touchend',ev=>{
 if(!sw||ev.touches.length||!ev.changedTouches.length)return;
 const dx=ev.changedTouches[0].clientX-sw[0],dy=ev.changedTouches[0].clientY-sw[1];
 if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.6)showPicture(pageIndex+(dx>0?1:-1));sw=null;
},{passive:true});
gallery.addEventListener('close',()=>{
 if(location.hash==='#album'){
  try{history.replaceState(null,'',location.pathname+location.search)}catch{}
 }
});
function linkToAlbum(){
 if(location.hash==='#album'&&!gallery.open)openPanel(gallery);
}
window.addEventListener('hashchange',linkToAlbum);
window.addEventListener('load',linkToAlbum);

big.addEventListener('load',()=>{if(viewer.open && !view.classList.contains('enlarged'))resizePic(false)});
zoom.onclick=big.onclick=()=>resizePic(!view.classList.contains('enlarged'));
viewer.addEventListener('close',()=>{big.removeAttribute('src');resizePic(false)});
let settings={skin:'paper',font:'naskh'};
try{const s=JSON.parse(recall('prefs'));if(s&&['day','night','paper'].includes(s.skin)&&['naskh','amiri'].includes(s.font))settings={skin:s.skin,font:s.font}}catch{}
function apply(){
 root.dataset.skin=settings.skin;root.dataset.font=settings.font;
 all('#settings [data-skin]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.skin===settings.skin));
 all('#settings [data-font]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.font===settings.font));
 tick()
}
function change(vals){
 const y=innerHeight*.27,anchor=all('.part,.copy p,.copy blockquote,.copy .detail,.q,.copy figure,#notes li').find(e=>e.getBoundingClientRect().bottom>y);
 const before=anchor?anchor.getBoundingClientRect().top:0;
 Object.assign(settings,vals);apply();keep('prefs',JSON.stringify(settings));
 if(anchor&&scrollY>200)scrollBy(0,anchor.getBoundingClientRect().top-before)
}
all('#settings [data-skin]').forEach(b=>b.onclick=()=>change({skin:b.dataset.skin}));
all('#settings [data-font]').forEach(b=>b.onclick=()=>change({font:b.dataset.font}));
id('reset').onclick=()=>change({skin:'paper',font:'naskh'});
id('print').onclick=()=>{id('settings').close();window.print()};
let collapsed=[];
addEventListener('beforeprint',()=>{all('dialog[open]').forEach(x=>x.close());collapsed=all('details:not([open])');collapsed.forEach(x=>x.open=true);all('img[loading=lazy]').forEach(x=>x.loading='eager')});
addEventListener('afterprint',()=>collapsed.forEach(x=>x.open=false));
// Make local comments from the previous edition readable without changing stored entries.
try {
 const oldComments=JSON.parse(localStorage.getItem('chapter13_comments')||'[]');
 if(Array.isArray(oldComments)){
  const section=document.createElement('details'),head=document.createElement('summary');
  head.textContent='تعليقاتي السابقة على هذا الفصل';section.append(head);
  for(const entry of oldComments){
   if(!entry||typeof entry.text!=='string')continue;
   const body=document.createElement('p'),label=document.createElement('small');
   label.textContent=[entry.name,entry.date].filter(v=>typeof v==='string').join(' · ');
   body.textContent=entry.text;
   body.style.whiteSpace='pre-wrap';body.style.overflowWrap='anywhere';
   section.append(label,body)
  }
  if(section.childElementCount>1)id('journal-hint').after(section);
 }
}catch{}

const memo=id('memo');
memo.value=recall('journal')||'';
function journalStatus(ok){id('memostate').textContent=ok?(memo.value?'محفوظ في هذا المتصفح':''):'نزّل تأمّلاتك قبل إغلاق الصفحة'}
if(memo.value)journalStatus(true);
memo.addEventListener('input',()=>journalStatus(keep('journal',memo.value)));
id('save').onclick=()=>{
 if(!memo.value.trim()){memo.focus();id('memostate').textContent='اكتب تأمّلك أولاً';return}
 const file=new Blob(['\uFEFFترانيم الكون\nالفصل الثالث عشر · التصميم الذكي في الكون · تسبيح المخلوقات في محراب الإتقان\n\n'+memo.value+'\n'],{type:'text/plain;charset=utf-8'});
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='تأملاتي-الفصل-الثالث-عشر.txt';
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
};
function simple(v){return v.toLowerCase().replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[^a-z0-9\u0621-\u063a\u0641-\u064a]+/g,' ').trim()}
const candidates=all('.bookhead h1,.overview p,main h2,.copy h3,.copy h4,.copy .detail,.copy p,.copy blockquote:not(.passage),.copy .art-note figcaption,.copy .q,#notes li');
const catalogue=candidates.map((el,i)=>{
 if(!el.id)el.id='line-'+i;
 const node=el.cloneNode(true);
 all('.backref,.nref,.witness summary',node).forEach(e=>e.remove());
 all('br',node).forEach(br=>br.replaceWith(' '));
 all('.ayat,.kicker,.refno,.note-text,.witness,.reflinks a,span[lang="en"]',node).forEach(span=>span.append(' '));
 all('span[lang=en]',node).forEach(n=>n.before(' '));
 let txt=node.textContent.replace(/\s+/g,' ').trim();
 const part=el.closest('[data-section]');let label=(part?id(part.dataset.section):el.closest('[data-current]'))?.dataset.current||'الفصل الثالث عشر';if(el.matches('#notes li'))label+=' · '+el.querySelector('.refno').textContent;
 return {el,txt,normal:simple(txt),label}
});
function search(){
 const text=simple(q.value),chunks=text.split(' ');id('matches').hidden=!text;id('list').hidden=!!text;id('hits').replaceChildren();drawer.scrollTop=0;
 if(!text)return;
 let set=catalogue.filter(x=>x.normal.includes(text));const exact=!!set.length;
 if(!exact&&chunks.length>1)set=catalogue.filter(x=>chunks.every(w=>x.normal.includes(w)));
 id('total').textContent=set.length?'عدد النتائج '+ar(set.length):'لم نجد هذه العبارة في الفصل.';
 const frag=document.createDocumentFragment();
 for(let row of set){
  const a=document.createElement('a'),k=document.createElement('small');a.href='#'+row.el.id;k.textContent=row.label;a.append(k);
  const term=exact?text:chunks[0],at=row.normal.indexOf(term);
  let left=0,right=row.txt.length;
  function pos(n){let lo=0,hi=row.txt.length;while(lo<hi){let m=Math.floor((lo+hi)/2);if(simple(row.txt.slice(0,m)).length<n)lo=m+1;else hi=m}return lo}
  left=Math.max(0,pos(at+1)-1);right=pos(at+term.length);
  while(/[\u064b-\u065f\u0670]/.test(row.txt[right]||''))right++;
  const prefix=Math.max(0,left-39),suffix=Math.min(row.txt.length,Math.max(left+105,right+36));
  const mark=document.createElement('mark');mark.textContent=row.txt.slice(left,right);
  a.append((prefix?'…':'')+row.txt.slice(prefix,left),mark,row.txt.slice(right,suffix)+(suffix<row.txt.length?'…':''));
  frag.append(a)
 }
 id('hits').append(frag)
}
let delay;q.addEventListener('input',()=>{clearTimeout(delay);delay=setTimeout(search,110)});
q.addEventListener('keydown',e=>{if(e.key==='Enter'){clearTimeout(delay);search();const first=id('hits').querySelector('a');if(first)first.click()}});
function directContents(){
 if ((location.hash === '#chapter-map' || location.hash === '#toc') && !drawer.open) openPanel(drawer);
 const dest=id(location.hash.slice(1));if(!dest)return;
 if(dest.matches('.legacy'))dest.parentElement.scrollIntoView({block:'start'});
 const desc=dest.closest('details');
 if(desc && !desc.open){desc.open=true;dest.scrollIntoView({block:'start'});}
}
addEventListener('hashchange',directContents);
apply();sync();
const startingHash=location.hash;
let navigating=false;
for(const event of ['pointerdown','wheel','touchstart','keydown'])addEventListener(event,()=>navigating=true,{once:true,passive:true});
Promise.all([document.fonts.ready,new Promise(resolve=>document.readyState==='complete'?resolve():addEventListener('load',resolve,{once:true}))]).then(()=>{
 if(startingHash && startingHash===location.hash && !navigating){
   directContents();
   const anchor=id(startingHash.slice(1));if(anchor && !drawer.open && !gallery.open)(anchor.matches('.legacy')?anchor.parentElement:anchor).scrollIntoView({block:'start'});
 }
 tick()
});
})();
;

(function(){
const D=x=>document.getElementById(x), pane=D('gas'),arr=[1,2,4,8],names=['١','٢','٣','٤'],colors=['#12685e','#9b5219','#3a649a','#843f69'],pairs=[3,5,9,6,10,12];
let value=15;
const dig=n=>String(n).replace(/\d/g,x=>'٠١٢٣٤٥٦٧٨٩'[x]);
const count=z=>arr.filter(n=>z&n).length;
const chips=arr.map((n,i)=>{
 const b=document.createElement('button');b.type='button';b.textContent=names[i];b.style.setProperty('--co',colors[i]);b.id='chip'+i;
 b.onclick=()=>{show(value^n);b.focus({preventScroll:true})};return b
});
const options=pairs.map((z,t)=>{
 const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','الورقتان في اليمين '+arr.map((n,i)=>z&n?names[i]:'').filter(Boolean).join(' و'));
 arr.forEach((n,i)=>{if(z&n){const a=document.createElement('i');a.style.setProperty('--co',colors[i]);a.textContent=names[i];b.append(a)}});
 b.onclick=()=>show(z);D('gchoose').append(b);return b
});
function show(z){
 value=z;const n=count(z),i=pairs.indexOf(z);
 chips.forEach((b,j)=>{const right=Boolean(z&arr[j]);b.setAttribute('aria-label','انقل الورقة '+names[j]+(right?' إلى اليسار':' إلى اليمين'));D(right?'rightgas':'leftgas').append(b)});
 options.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
 const label=n===4?'الأربع كلّها في اليمين. لا يحقّق هذا الوصف إلّا توزيع واحد.':n===0?'الأربع كلّها في اليسار. لا يحقّق هذا الوصف إلّا توزيع واحد.':n===2?'ورقتان في كلّ نصف. هذه واحدة من ستّ طرائق. جرّب تبديل الألوان مع بقاء العدد نفسه.':dig(n)+' في اليمين و'+dig(4-n)+' في اليسار. يتحقّق هذا الوصف بأربع طرائق.';
 D('ganswer').textContent=label;D('gnext').textContent=n===2?'اعرض التوزيع التالي':'جرّب ورقتين في كلّ نصف'
}
D('gnext').onclick=()=>show(pairs[(pairs.indexOf(value)+1)%6]);D('greset').onclick=()=>show(15);
D('sheets').onclick=()=>{show(15);pane.showModal();pane.scrollTop=0};D('gasclose').onclick=()=>pane.close();
})();

(function(){
 const box=document.getElementById('gas'), action=document.getElementById('sheets');
 function showExperiment(){
   if(location.hash!=='#gas' || box.open)return;
   document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close());
   action.scrollIntoView({block:'center',behavior:'instant'});action.click();
 }
 addEventListener('hashchange',showExperiment);
 addEventListener('load',()=>document.fonts.ready.then(showExperiment));
 box.addEventListener('close',()=>{
   if(location.hash!=='#gas')return;
   try{history.replaceState(null,'',location.pathname+location.search+'#p338')}catch{}
   action.scrollIntoView({block:'center',behavior:'instant'});
   action.focus({preventScroll:true})
 });
})();

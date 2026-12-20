(()=>{
'use strict';
const id=name=>document.getElementById(name), all=(sel,root=document)=>Array.from(root.querySelectorAll(sel)), root=document.documentElement;
const ar=String;
const key='taranim.chapter15.en.';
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
 resume.textContent='Resume at '+label;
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
 if(d===gallery)all('#panels img').forEach(im=>im.loading='eager');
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
 
 dispatchEvent(new Event('readerposition'));tar.scrollIntoView({block:'start'});tick();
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
  const copy=target.cloneNode(true);all('.backref',copy).forEach(n=>n.remove());id('excerpt').textContent='';id('excerpt').append(...Array.from(copy.querySelector('div').childNodes));
  id('footnote-title').textContent='Note '+a.textContent;id('nlink').href=a.hash;openPanel(foot)
 }else{jump(a,a.closest('#hits')!==null||a.classList.contains('backref'))}
});
addEventListener('popstate',()=>{const d=document.querySelector('dialog[open]');if(d)d.close();tick()});
const big=id('big'),view=id('viewport'),zoom=id('zoom');
function resizePic(enable){
 view.classList.toggle('enlarged',enable);
 big.style.width=enable?Math.max(Math.min(big.naturalWidth,view.clientWidth*2.35),view.clientWidth*1.65)+'px':'100%';
 zoom.querySelector('span').textContent=enable?'Zoom out':'Zoom in';
 zoom.setAttribute('aria-pressed',String(enable));view.scrollTo((view.scrollWidth-view.clientWidth)/2,(view.scrollHeight-view.clientHeight)/2)
}
const caption=id('detail-caption');
const folder=id('panels'),gallery=id('album'),manifest=[];
let pageIndex=0;
function register(row){
  const n=manifest.length,thumb=document.createElement('button'),pic=new Image(),title=document.createElement('span');
  thumb.type='button';thumb.className='thumb';
  pic.alt='';pic.loading='lazy';pic.decoding='async';pic.src=row.thumb;pic.width=860;pic.height=430;
  title.textContent=row.label;
  thumb.setAttribute('aria-label','View illustration · '+row.label);thumb.setAttribute('aria-haspopup','dialog');
  const part=document.createElement('small');part.textContent=row.panel.closest('section')?.dataset.current||'Chapter cover';thumb.append(pic,part,title);folder.append(thumb);
  thumb.onclick=()=>showPicture(n,true);manifest.push({...row,thumb});
}
for(const b of all('main .art.zoomable')){
 const pos=manifest.length,im=b.querySelector('img'),panel=b.closest('figure');
 register({panel,b,source:im.src,thumb:im.dataset.preview,alt:im.alt,label:b.dataset.art});
 b.onclick=()=>showPicture(pos,false);
}
all('[data-dialog=album]').forEach(btn=>btn.onclick=()=>openPanel(gallery));
function showPicture(index,fromAlbum){
  const order=manifest.map((row,i)=>i).filter(i=>!manifest[i].thumb.hidden);
  if(fromAlbum!==undefined)pageIndex=index;
  else {
    const target=order.indexOf(pageIndex)+Math.sign(index-pageIndex);
    pageIndex=order[(target+order.length)%order.length];
  }
  const row=manifest[pageIndex],curr=row.panel.closest('section')?.dataset.current||'Chapter cover';
  caption.textContent=curr+' · '+row.label+'\n'+row.alt;
  caption.hidden=false;caption.scrollTop=0;
  id('picturePosition').textContent=ar(order.indexOf(pageIndex)+1)+' of '+ar(order.length);
  id('inBook').textContent='In chapter';
  big.alt=row.alt;big.src=row.source;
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
  const mark=panel.closest('section')?.id||'cover';
  if(location.hash!=='#'+mark){try{history.pushState(null,'','#'+mark)}catch{}}
  dispatchEvent(new Event('readerposition'));
  panel.scrollIntoView({block:'center'});b.focus({preventScroll:true});tick()
};

viewer.addEventListener('keydown',e=>{
  if(view.classList.contains('enlarged'))return;
  if(e.key==='ArrowLeft'){e.preventDefault();showPicture(pageIndex-1)}
  if(e.key==='ArrowRight'){e.preventDefault();showPicture(pageIndex+1)}
});
let sw;
view.addEventListener('touchstart',ev=>{
 sw=null;
 if(ev.touches.length===1&&!view.classList.contains('enlarged'))sw=[ev.touches[0].clientX,ev.touches[0].clientY]
},{passive:true});
view.addEventListener('touchend',ev=>{
 if(!sw||ev.touches.length||!ev.changedTouches.length)return;
 const dx=ev.changedTouches[0].clientX-sw[0],dy=ev.changedTouches[0].clientY-sw[1];
 if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.6)showPicture(pageIndex+(dx>0?-1:1));sw=null;
},{passive:true});
gallery.addEventListener('close',()=>{
 if(location.hash==='#album'){
  try{history.replaceState(null,'',location.pathname+location.search)}catch{}
 }
});
function linkToAlbum(){
 if(location.hash==='#album'&&!gallery.open&&!viewer.open)openPanel(gallery);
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
 const oldComments=JSON.parse(localStorage.getItem('chapter15_en_comments')||'[]');
 if(Array.isArray(oldComments)){
  const section=document.createElement('details'),head=document.createElement('summary');
  head.textContent='My earlier comments on this chapter';section.append(head);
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
function journalStatus(ok){id('memostate').textContent=ok?(memo.value?'Saved in this browser':''):'Download your notes before closing this page'}
if(memo.value)journalStatus(true);
memo.addEventListener('input',()=>journalStatus(keep('journal',memo.value)));
id('save').onclick=()=>{
 if(!memo.value.trim()){memo.focus();id('memostate').textContent='Write a reflection first.';return}
 const file=new Blob(['\uFEFFHymns of the Universe\nChapter 15 · Hymns of Healing and Pulses of Praise\n\n'+memo.value+'\n'],{type:'text/plain;charset=utf-8'});
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='Hymns-15-Reflections.txt';
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
};
function simple(v){return v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[ʿʾ’']/g,'').replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[^a-z0-9\u0621-\u063a\u0641-\u064a]+/g,' ').trim()}
const candidates=all('.bookhead h1,.overview p,main h2,.copy h3,.copy h4,.copy .detail,.copy p,.copy blockquote:not(.passage),.plate .plate-signature,.copy .art-note figcaption,.bookhead .subline,.bookhead .byline,.copy .farewell,.copy .q,#notes li');
const catalogue=candidates.map((el,i)=>{
 if(!el.id)el.id='line-'+i;
 const node=el.cloneNode(true);
 all('.backref,.nref,.witness summary',node).forEach(e=>e.remove());
 all('br',node).forEach(br=>br.replaceWith(' '));
 all('.overline,.ayat,.kicker,.refno,.note-text,.witness,.reflinks a,span[lang="en"],.meta',node).forEach(span=>span.append(' '));
 all('span[lang=en]',node).forEach(n=>n.before(' '));
 all('.meta, .note-text, .reflinks, p',node).forEach(n=>n.before(' '));
 let txt=node.textContent.replace(/\s+/g,' ').trim();
 const part=el.closest('[data-current]');let label=part?.dataset.current||'Chapter 15';if(el.matches('#notes li'))label+=' · '+el.querySelector('.refno').textContent;
 return {el,txt,normal:simple(txt),label}
});
function search(){
 const text=simple(q.value),chunks=text.split(' ');id('matches').hidden=!text;id('list').hidden=!!text;id('hits').textContent='';drawer.scrollTop=0;
 if(!text)return;
 let set=catalogue.filter(x=>x.normal.includes(text));const exact=!!set.length;
 if(!exact&&chunks.length>1)set=catalogue.filter(x=>chunks.every(w=>x.normal.includes(w)));
 id('total').textContent=set.length?'Results · '+ar(set.length):'No matches in this chapter.';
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
apply();sync();directContents();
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
/* Chapter 1 is the book's source for text size and line spacing.
   Keep the reader's theme, typeface and private notes in their own chapters. */
(() => {
  'use strict';
  const key = 'taranim.chapter01.en.v1';
  const root = document.documentElement;
  const plus = document.getElementById('plus');
  const minus = document.getElementById('minus');
  const reset = document.getElementById('reset') || document.getElementById('normal');
  const output = document.getElementById('size');
  const digits = new Intl.NumberFormat('en-US');
  const defaults = () => parseInt(getComputedStyle(root).getPropertyValue('--font-base'), 10) || 23;
  let selected = null;
  function read() {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      if (value && typeof value === 'object' && !Array.isArray(value)) return value;
    } catch {}
    return {};
  }
  function counter() {
    const size = selected || defaults();
    if (output) output.textContent = digits.format(size);
    plus.disabled = size >= 33;
    minus.disabled = size <= 17;
  }
  function show(prefs) {
    selected = Number.isInteger(prefs.size) && prefs.size >= 17 && prefs.size <= 33 ? prefs.size : null;
    if (selected) root.style.setProperty('--chosen-size', selected + 'px');
    else root.style.removeProperty('--chosen-size');
    root.dataset.air = String(prefs.air === true);
    counter();
  }
  function adjust(step) {
    const line = innerHeight * .28;
    const blocks = '.passage p, .passage blockquote, .reading p, .reading blockquote, .copy p, .copy .q, .copy .detail, .copy .saying, #notes li';
    const anchor = scrollY > 150 && Array.from(document.querySelectorAll(blocks)).find(node => {
      const rect = node.getBoundingClientRect();
      return rect.height > 0 && rect.bottom > line && rect.top < innerHeight;
    });
    const before = anchor && anchor.getBoundingClientRect();
    const prefs = read();
    prefs.size = step ? Math.min(33, Math.max(17, (selected || defaults()) + step)) : null;
    if (!step) prefs.air = false;
    show(prefs);
    try { localStorage.setItem(key, JSON.stringify(prefs)); } catch {}
    if (before) {
      const after = anchor.getBoundingClientRect();
      const ratio = Math.max(0, (line - before.top) / before.height);
      scrollBy(0, after.top - before.top + ratio * (after.height - before.height));
    }
  }
  plus.addEventListener('click', () => adjust(1));
  minus.addEventListener('click', () => adjust(-1));
  reset.addEventListener('click', () => adjust(0));
  addEventListener('resize', counter);
  addEventListener('pageshow', e => { if (e.persisted) show(read()); });
  addEventListener('storage', e => { if (e.key === key || e.key === null) show(read()); });
  show(read());
})();

(() => {
  const languageLinks = document.querySelectorAll('a[hreflang="ar"]');
  function linkToOriginal(){
    const id=location.hash.slice(1);
    const target=id&&document.getElementById(id);
    const common=target&&(/^line-|^title-notes$/.test(target.id)?target.parentElement?.closest('[id]:not([id^=line-]),[data-section],.folio,[data-current]'):target);
    const dest=common && (common.closest('main')||['comments','album'].includes(common.id)) ? '#'+(common.id||common.dataset.section) : '';
    languageLinks.forEach(a=>{
      if(!a.dataset.arBase)a.dataset.arBase=a.getAttribute('href').split('#')[0];
      a.setAttribute('href',a.dataset.arBase+dest);
    });
  }
  addEventListener('hashchange',linkToOriginal);addEventListener('popstate',linkToOriginal);addEventListener('readerposition',linkToOriginal);
  linkToOriginal();
})();


document.addEventListener('copy',ev=>{
 const s=getSelection();
 if(!ev.clipboardData||!s||!s.rangeCount||s.isCollapsed||!document.querySelector('main').contains(s.anchorNode)||!document.querySelector('main').contains(s.focusNode))return;
 const c=s.getRangeAt(0).cloneContents();
 c.querySelectorAll('br').forEach(x=>x.replaceWith('\n'));
 c.querySelectorAll('.nref,.backref,.refno,.reflinks,.witness summary,.q-credit,.full,svg,.journal-open').forEach(x=>x.remove());
 c.querySelectorAll('.aya,bdi[lang=ar],bdi[lang=fa],.poem[lang=fa] .half').forEach(x=>x.textContent='\u2067'+x.textContent+'\u2069');
 c.querySelectorAll('.inline-meaning').forEach(x=>{const inside=x.closest('.c,.d,.nest');x.textContent=(inside?'‘':'“')+x.textContent+(inside?'’':'”')});
 c.querySelectorAll('.half,.poem>span').forEach(x=>x.append('\n'));
 c.querySelectorAll('.evidence,.source,.q .ayah-meaning,.ayah-meaning:not(.inline-meaning),p,h2,h3,h4,h5,h6,blockquote,.poem,li,figcaption').forEach(x=>x.prepend('\n'));
 const content=c.textContent.replace(/[ \t]*\n[ \t]*/g,'\n').replace(/\n{3,}/g,'\n\n').trim();
 if(content){ev.clipboardData.setData('text/plain',content);ev.preventDefault()}
});

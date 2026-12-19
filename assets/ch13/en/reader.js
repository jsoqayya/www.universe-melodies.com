(()=>{
'use strict';
const id=name=>document.getElementById(name), all=(sel,root=document)=>Array.from(root.querySelectorAll(sel)), root=document.documentElement;
const ar=n=>String(n);
const key='taranim.chapter13.en.';
function recall(k){try{return localStorage.getItem(key+k)}catch{return null}}
function keep(k,val){try{localStorage.setItem(key+k,val);return true}catch{return false}}
const overview=document.querySelector('.overview');
// Keep one local reading position. It never overrides a direct link or browser history.
const resume=id('resume'), passages=all('.copy > [id]');
function offerBookmark(mark) {
 const spot=id(mark);
 if(!spot || !spot.matches('.copy > [id]'))return;
 const label=spot.closest('.movement').dataset.current;
 resume.href='#'+mark;
 resume.textContent='Resume reading · '+label;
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

all('details.overview').forEach(t=>t.addEventListener('toggle',tick));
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
 const d=a.closest('dialog');if(d)d.close();
 if(tar.matches('.legacy'))tar=tar.parentElement;
 const hidden=tar.closest('details');if(hidden) hidden.open=true;
 if(location.hash!==a.hash){try{history.pushState(null,'',a.hash)}catch{location.hash=a.hash}}
 if(flash && tar.querySelector('details.witness'))tar.querySelector('details.witness').open=true;
 dispatchEvent(new Event("readerposition"));tar.scrollIntoView({block:'start'});tick();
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
  const copy=target.cloneNode(true);all('.backref',copy).forEach(n=>n.remove());id('excerpt').textContent='';id('excerpt').append(...copy.querySelector('div').childNodes);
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
const artButtons=all('main .art.zoomable');
const folder=id('panels'),gallery=id('album'),manifest=artButtons.map((b,i)=>{
  const panel=b.closest('figure'),credit=panel.querySelector('figcaption'),im=b.querySelector('img');
  const label=credit?credit.querySelector('b').textContent:(b.dataset.art||b.closest('section')?.dataset.current||'Chapter cover');
  const thumb=document.createElement('button'),pic=new Image(),title=document.createElement('span');
  thumb.type='button';thumb.className='thumb';thumb.dataset.group=credit?'source':'new';
  pic.alt='';pic.loading='lazy';pic.decoding='async';pic.src=im.dataset.preview||im.src;title.textContent=label;
  thumb.setAttribute('aria-label','View image · '+label);thumb.append(pic,title);folder.append(thumb);
  b.onclick=thumb.onclick=()=>showPicture(i);return {panel,credit,im,label,thumb,b}
});
let pageIndex=0;
document.querySelector('.cover-view').onclick=()=>showPicture(manifest.findIndex(r=>r.panel.id==='p473'));

function showPicture(index){
  pageIndex=(index+manifest.length)%manifest.length;
  const {im,label,credit}=manifest[pageIndex];
  const curr=credit?.querySelector('b')?.textContent;
  if(credit){const cp=credit.cloneNode(true);all('.nref',cp).forEach(n=>n.remove());cp.querySelector('b').after('\n');caption.textContent=cp.innerText||cp.textContent.trim()}else caption.textContent=im.alt;
  caption.hidden=false;caption.scrollTop=0;
  id('picturePosition').textContent=ar(pageIndex+1)+' of '+ar(manifest.length);
  big.alt=im.alt;big.src=im.src;
  if(!viewer.open)openPanel(viewer);
  resizePic(false);
}
function showGallery(){
  openPanel(gallery);const item=manifest[pageIndex].thumb;
  if(!item.hidden){item.scrollIntoView({block:'center'});item.focus({preventScroll:true})}
}
all('[data-filter]',gallery).forEach(btn=>btn.onclick=()=>{
  all('[data-filter]',gallery).forEach(x=>x.setAttribute('aria-pressed',String(x===btn)));
  manifest.forEach(row=>row.thumb.hidden=btn.dataset.filter!=='all'&&btn.dataset.filter!==row.thumb.dataset.group);
  gallery.scrollTop=0;
})
id('prevImage').onclick=()=>showPicture(pageIndex-1);
id('nextImage').onclick=()=>showPicture(pageIndex+1);
id('allImages').onclick=showGallery;
id('inBook').onclick=()=>{
  const {b,panel}=manifest[pageIndex];viewer.close();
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
 const oldComments=JSON.parse(localStorage.getItem('chapter13_en_comments')||'[]');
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
function journalStatus(ok){id('memostate').textContent=ok?(memo.value?'Saved in this browser':''):'Download your reflections before closing this page.'}
if(memo.value)journalStatus(true);
memo.addEventListener('input',()=>journalStatus(keep('journal',memo.value)));
id('save').onclick=()=>{
 if(!memo.value.trim()){memo.focus();id('memostate').textContent='Write a reflection first.';return}
 const file=new Blob(['\uFEFFHymns of the Universe\nChapter 13 · Intelligent Design in the Universe — Creation’s Praise in the Sanctuary of Divine Mastery\n\n'+memo.value+'\n'],{type:'text/plain;charset=utf-8'});
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='Hymns-Chapter-13-Journal.txt';
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
};
function simple(v){return v.toLowerCase().replace(/⁻/g,'-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g,k=>'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(k)).normalize('NFD').replace(/[\u0300-\u036fʿʾ’'ʻ]/g,'').replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/ϕ/g,'φ').replace(/\bphi\b/g,'φ').replace(/[^a-z0-9φ\u0621-\u063a\u0641-\u064aپچژگکی]+/g,' ').trim()}
const candidates=all('.bookhead h1,.bookhead .subline,.overview p,main h2,.copy h3,.copy h4,.copy .detail,.copy p,.copy blockquote:not(.passage),.copy .art-note figcaption,.copy .q,#notes li');
const catalogue=candidates.map((el,i)=>{
 if(!el.id && !el.matches('figcaption'))el.id='line-'+i;
 const node=el.cloneNode(true);
 all('.backref,.nref,.q-credit,.reflinks,.witness summary',node).forEach(e=>e.remove());
 all('br',node).forEach(br=>br.replaceWith(' '));
 all('.aya,.kicker,.refno,.note-text,.witness,span[lang="en"],.detail strong,figcaption b',node).forEach(span=>span.append(' '));
 all('span[lang=en]',node).forEach(n=>n.before(' '));
 let txt=node.textContent.replace(/\s+/g,' ').trim();
 const part=el.closest('[data-section]');let label=(part?id(part.dataset.section):el.closest('[data-current]')).dataset.current;if(el.matches('#notes li'))label+=' · '+el.querySelector('.refno').textContent;
 return {el:el.matches('figcaption')?el.closest('figure'):el,txt,normal:simple(txt),label}
});
function search(){
 const text=simple(q.value),chunks=text.split(' ');id('matches').hidden=!text;id('list').hidden=!!text;id('hits').textContent='';drawer.scrollTop=0;
 if(!text)return;
 let set=catalogue.filter(x=>x.normal.includes(text));const exact=!!set.length;
 if(!exact&&chunks.length>1)set=catalogue.filter(x=>chunks.every(w=>x.normal.includes(w)));
 id('total').textContent=set.length?'Matches · '+ar(set.length):'No matches in this chapter.';
 const frag=document.createDocumentFragment();
 for(let row of set){
  const a=document.createElement('a'),k=document.createElement('small');a.href='#'+row.el.id;k.textContent=row.label;a.append(k);
  const term=exact?text:chunks[0],at=row.normal.indexOf(term);
  let left=0,right=row.txt.length;
  function pos(n){let lo=0,hi=row.txt.length;while(lo<hi){let m=Math.floor((lo+hi)/2);if(simple(row.txt.slice(0,m)).length<n)lo=m+1;else hi=m}return lo}
  left=Math.max(0,pos(at+1)-1);right=pos(at+term.length);if(row.txt.slice(left,left+3).toLowerCase()==='phi' && term==='φ')right=left+3;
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
apply();sync();if(location.hash==='#description'||location.hash.startsWith('#desc-'))directContents();
const startingHash=location.hash;
let navigating=false;
for(const event of ['pointerdown','wheel','touchstart','keydown'])addEventListener(event,()=>navigating=true,{once:true,passive:true});
Promise.all([document.fonts.ready,new Promise(resolve=>document.readyState==='complete'?resolve():addEventListener('load',resolve,{once:true}))]).then(()=>{
 if(startingHash && startingHash===location.hash && !navigating){
   directContents();
   const anchor=id(startingHash.slice(1));if(anchor && !document.querySelector('dialog[open]'))(anchor.matches('.legacy')?anchor.parentElement:anchor).scrollIntoView({block:'start'});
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
    const dest=common && (common.closest('main')||['comments','gas','album'].includes(common.id)) ? '#'+(common.id||common.dataset.section) : '';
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
;
(function(){
const D=x=>document.getElementById(x), pane=D('gas'),arr=[1,2,4,8],names=['1','2','3','4'],colors=['#12685e','#9b5219','#3a649a','#843f69'],pairs=[3,5,9,6,10,12];
let value=15;
const dig=String;
const count=z=>arr.filter(n=>z&n).length;
const chips=arr.map((n,i)=>{
 const b=document.createElement('button');b.type='button';b.textContent=names[i];b.style.setProperty('--co',colors[i]);b.id='chip'+i;
 b.onclick=()=>{show(value^n);b.focus({preventScroll:true})};return b
});
const options=pairs.map((z,t)=>{
 const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Keep on the right, slips '+arr.map((n,i)=>z&n?names[i]:'').filter(Boolean).join(' and '));
 arr.forEach((n,i)=>{if(z&n){const a=document.createElement('i');a.style.setProperty('--co',colors[i]);a.textContent=names[i];b.append(a)}});
 b.onclick=()=>show(z);D('gchoose').append(b);return b
});
function show(z){
 value=z;const n=count(z),i=pairs.indexOf(z);
 chips.forEach((b,j)=>{const right=Boolean(z&arr[j]);b.setAttribute('aria-label','Move slip '+names[j]+(right?' to the left':' to the right'));D(right?'rightgas':'leftgas').append(b)});
 options.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
 const label=n===4?'All four on the right. Only one arrangement fits this description.':n===0?'All four on the left. Only one arrangement fits this description.':n===2?'Two in each half. This is one of six ways. Try changing the colors while keeping the numbers the same.':dig(n)+' on the right and '+dig(4-n)+' on the left. Four arrangements fit this description.';
 D('ganswer').textContent=label;D('gnext').textContent=n===2?'Show the next arrangement':'Try two in each half'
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
   action.focus({preventScroll:true});dispatchEvent(new Event('readerposition'))
 });
})();

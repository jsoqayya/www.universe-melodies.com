(()=>{
'use strict';
const id=name=>document.getElementById(name), all=(sel,root=document)=>Array.from(root.querySelectorAll(sel)), root=document.documentElement;
const ar=n=>String(n);
const key='taranim.chapter08.en.';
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
let clearGlow;
function jump(a,flash=false){
 let tar=id(a.hash.slice(1));if(!tar)return;
 const d=a.closest('dialog');if(d)d.close();
 const hidden=tar.closest('details');if(hidden) hidden.open=true;
 if(location.hash!==a.hash){try{history.pushState(null,'',a.hash)}catch{location.hash=a.hash}}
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
  const copy=target.cloneNode(true);all('.backref',copy).forEach(n=>n.remove());id('excerpt').replaceChildren(...copy.querySelector('div').childNodes);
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
all('.art.zoomable').forEach(b=>b.onclick=()=>{
 const im=b.querySelector('img'), credit=b.closest('figure').querySelector('figcaption');
 caption.textContent=credit ? [credit.querySelector('b')?.textContent,credit.lastChild.nodeType===3?credit.lastChild.textContent.trim():''].filter(Boolean).join('\n') : '';
 caption.hidden=!credit; caption.scrollTop=0;
 big.alt=im.alt;big.src=im.src;openPanel(viewer);resizePic(false);
});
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
 const y=innerHeight*.27,anchor=all('.part,.copy p,.copy blockquote,.copy .poem,.q,.copy .li,#notes li').find(e=>e.getBoundingClientRect().bottom>y);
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
const memo=id('memo');
memo.value=recall('journal')||'';
function journalStatus(ok){id('memostate').textContent=ok?(memo.value?'Saved in this browser':''):'Download your reflections before closing this page.'}
if(memo.value)journalStatus(true);
memo.addEventListener('input',()=>journalStatus(keep('journal',memo.value)));
id('save').onclick=()=>{
 if(!memo.value.trim()){memo.focus();id('memostate').textContent='Write a reflection first.';return}
 const file=new Blob(['\uFEFFHymns of the Universe\nThe Islamic Tradition and the Conscious Universe\n\n'+memo.value+'\n'],{type:'text/plain;charset=utf-8'});
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='Hymns-Chapter-8-Journal.txt';
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
};
function simple(v){return v.toLowerCase().replaceAll("ٱلسَّمَٰوَٰتُ","السماوات").replaceAll("ٱلسَّمَٰوَٰتِ","السماوات").replaceAll("صَـٰٓفَّـٰتٖۖ","صافات").replaceAll("ءَايَٰتِهِ","آياته").replaceAll("ٱلَّيۡلُ","الليل").replaceAll("وَٱلۡمَلَـٰٓئِكَةُ","والملائكة").replaceAll("ٱلصَّوَٰعِقَ","الصواعق").replaceAll("يُجَٰدِلُونَ","يجادلون").replaceAll("شَيۡـًٔا","شيئا").replaceAll("يَتَفَيَّؤُاْ","يتفيأ").replaceAll("ظِلَٰلُهُۥ","ظلاله").replaceAll("دَٰخِرُونَ","داخرون").replaceAll("ٱلۡأَنۡهَٰرُۚ","الأنهار").replaceAll("بِغَٰفِلٍ","بغافل").replaceAll("وَٰلِدَيَّ","والدي").replaceAll("صَٰلِحٗا","صالحا").replaceAll("تَرۡضَىٰهُ","ترضاه").replaceAll("ٱلصَّـٰلِحِينَ","الصالحين").replaceAll("ءَادَمَ","آدم").replaceAll("ٱلۡقِيَٰمَةِ","القيامة").replaceAll("غَٰفِلِينَ","غافلين").replaceAll("ٱلشَّيۡطَٰنُ","الشيطان").replaceAll("أَعۡمَٰلَهُمۡ","أعمالهم").replaceAll("ٱلۡكَٰذِبِينَ","الكاذبين").replaceAll("ٱلۡأٓيَٰتُ","الآيات").normalize('NFD').replace(/[\u0300-\u036f\u200cʿʾ’'ʻ]/g,'').replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[^a-z0-9\u0621-\u063a\u0641-\u064aپچژگکی]+/g,' ').trim()}
const candidates=all('.bookhead h1,.overview p,main h2,.copy h3,.copy h4,.copy h5,.copy h6,.copy .poem,.copy p,.copy blockquote,.copy .art-note figcaption,.copy .q,.copy .li,.copy .z,.copy .anecdote,#notes li');
const catalogue=candidates.map((el,i)=>{
 if(!el.id)el.id='line-'+i;
 const node=el.cloneNode(true);
 all('.backref,.nref,.q-credit,.reflinks',node).forEach(e=>e.remove());
 all('br',node).forEach(br=>br.replaceWith(' '));
 all('.aya,.kicker,.badge,.refno,.ayah-meaning,.couplet span,.poem>span',node).forEach(span=>span.append(' '));
 let txt=node.textContent.replace(/\s+/g,' ').trim();
 const part=el.closest('[data-section]');let label=(part?id(part.dataset.section):el.closest('[data-current]')).dataset.current;if(el.matches('#notes li'))label+=' · '+el.querySelector('.refno').textContent;
 return {el,txt,normal:simple(txt),label}
});
function search(){
 const text=simple(q.value),chunks=text.split(' ');id('matches').hidden=!text;id('list').hidden=!!text;id('hits').replaceChildren();drawer.scrollTop=0;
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
   const anchor=id(startingHash.slice(1));if(anchor && !drawer.open)anchor.scrollIntoView({block:'start'});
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
    const blocks = '.passage p, .passage blockquote, .reading p, .reading blockquote, .copy p, .copy .q, .copy .poem, .copy .saying, #notes li';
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
    const dest=common && (common.closest('main')||common.id==='comments') ? '#'+(common.id||common.dataset.section) : '';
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
 c.querySelectorAll('.nref,.backref,.refno,.reflinks,.q-credit,.full,svg,.journal-open').forEach(x=>x.remove());
 c.querySelectorAll('.aya,bdi[lang=ar],bdi[lang=fa],.poem[lang=fa] .half').forEach(x=>x.textContent='\u2067'+x.textContent+'\u2069');
 c.querySelectorAll('.inline-meaning:not([data-q="13"]):not([data-q="29"])').forEach(x=>{const inside=x.closest('.c,.d');x.textContent=(inside?'‘':'“')+x.textContent+(inside?'’':'”')});
 c.querySelectorAll('[data-q="28"],[data-q="29"]').forEach(x=>x.textContent=x.textContent+'"');
 c.querySelectorAll('.half,.poem>span').forEach(x=>x.append('\n'));
 c.querySelectorAll('.source,.q>.ayah-meaning,.ayah-meaning:not(.inline-meaning),p,h2,h3,h4,h5,h6,blockquote,.poem,li,figcaption').forEach(x=>x.prepend('\n'));
 const content=c.textContent.replace(/[ \t]*\n[ \t]*/g,'\n').replace(/\n{3,}/g,'\n\n').trim();
 if(content){ev.clipboardData.setData('text/plain',content);ev.preventDefault()}
});

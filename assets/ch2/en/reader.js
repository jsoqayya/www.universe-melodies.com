(() => {
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),each=(s,f)=>all(s).forEach(f);
const numberText=String;
each('[data-open]',b=>b.onclick=()=>{const d=$('#'+b.dataset.open);d.showModal();d.scrollTop=0;});
each('dialog',d=>d.addEventListener('click',e=>{if(e.target.closest('.close')||e.target.closest('a[href^="#"]'))d.close();else if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}));
function expand(b,open){b.setAttribute('aria-expanded',open);b.textContent=open?'−':'+';$('#'+b.getAttribute('aria-controls')).hidden=!open}
each('.row button',b=>b.onclick=()=>expand(b,b.getAttribute('aria-expanded')!=='true'));
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036fʿʾ’‘']/g,'').replace(/[\u064b-\u065f\u0670\u0640]/g,'').trim().toLowerCase();
function filterTOC(){
 let q=norm($('#toc input').value),one=$('.single');
 one.hidden=!norm(one.textContent).includes(q);
 each('.row',r=>{
 let match=norm(r.querySelector('.destination').textContent).includes(q),show=match;
 r.querySelectorAll('.sublist a').forEach(a=>{a.hidden=!match&&!norm(a.textContent).includes(q);if(!a.hidden)show=true});
 r.hidden=!show;expand(r.querySelector('button'),!!q&&show)
 });
 $('#toc p').hidden=!!$('.catalog a.single:not([hidden]),.catalog .row:not([hidden])');
}
$('#toc input').oninput=filterTOC;
$('#toc input').addEventListener('keydown',e=>{
 if(e.key!=='Enter'||!norm(e.target.value))return;
 const first=$('.catalog a.single:not([hidden]),.catalog .row:not([hidden]) .destination');
 if(!first)return;
 const detail=first.closest('.row')?.querySelector('.sublist a:not([hidden])');
 (detail&&!norm(first.textContent).includes(norm(e.target.value))?detail:first).click();
});
$('#toc').onclose=()=>{$('#toc input').value='';filterTOC()};
function dark(v){document.body.classList.toggle('night',v);$('#theme').textContent=v?'Day Mode':'Night Mode'}
$('#theme').onclick=()=>dark(!document.body.classList.contains('night'));$('#normal').onclick=()=>{dark(false)};
let backNight=false;
addEventListener('beforeprint',()=>{backNight=document.body.classList.contains('night');dark(false)});
addEventListener('afterprint',()=>dark(backNight));
const v=$('#viewer'),vi=$('#viewer img'),arts=all('.art');let ix=0;
function zoom(on){v.classList.toggle('big',on);$('#zoom').textContent=on?'Zoom Out':'Zoom In';const c=$('.canvas');c.scrollTop=on?(c.scrollHeight-c.clientHeight)/2:0;c.scrollLeft=on?(c.scrollWidth-c.clientWidth)/2:0}
function imageAt(i){ix=(i+arts.length)%arts.length;const a=arts[ix],orig=a.querySelector('img');vi.src=orig.src;vi.alt=orig.alt;$('#head-viewer').textContent=numberText(ix+1)+' / '+numberText(arts.length)+'　'+a.dataset.label;zoom(false)}
arts.forEach((b,i)=>b.onclick=()=>{imageAt(i);v.showModal()});
v.onclose=()=>vi.removeAttribute('src');
$('#zoom').onclick=vi.onclick=()=>zoom(!v.classList.contains('big'));
$('#prev').onclick=()=>imageAt(ix-1);$('#next').onclick=()=>imageAt(ix+1);
v.onkeydown=e=>{if(!v.classList.contains('big')&&['ArrowLeft','ArrowRight'].includes(e.key)){imageAt(ix+(e.key=='ArrowRight'?1:-1));e.preventDefault()}};
each('.mark',a=>a.onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey)return;
 e.preventDefault();const link=a.getAttribute('href'),n=$(link).cloneNode(true);
 n.querySelectorAll('a[href^="#"]').forEach(c=>c.remove());$('#head-ref').textContent=a.title;
 $('#noteContents').replaceChildren(...n.childNodes);$('#goNote').href=link;$('#ref').showModal();$('#ref').scrollTop=0;
});
const sections=all('[data-current]');let raf=false;
function progress(){
 const top=window.scrollY;
 $('#progress').style.width=Math.max(0,Math.min(100,100*top/Math.max(1,document.documentElement.scrollHeight-innerHeight)))+'%';
 let current='Chapter 2';sections.forEach(d=>{if(d.getBoundingClientRect().top<innerHeight*.28)current=d.dataset.current});
 $('#here').textContent=current;raf=false;
}
addEventListener('scroll',()=>{if(!raf){raf=true;requestAnimationFrame(progress)}},{passive:true});addEventListener('resize',progress);progress();
function field(where,txt){
 const label=document.createElement('label'),ta=document.createElement('textarea');
 label.textContent=txt;ta.rows=2;ta.setAttribute('dir','auto');ta.value='';
 label.appendChild(ta);$(where).appendChild(label)
}
each('.question p',p=>field('#questions',p.textContent));
['My observations of the first plant','My observations of the second plant','What I noticed in myself'].forEach(t=>field('#plants',t));
each('#m7s9 .day',row=>field('#week',row.firstElementChild.textContent+' — '+row.lastElementChild.textContent));
field('#week','Reflections at the end of the week');
$('#saveText').onclick=()=>{
 const entries=[];each('#journal textarea',t=>{if(t.value.trim())entries.push(t.parentElement.firstChild.textContent+'\n'+t.value.trim())});
 if(!entries.length){$('#status').textContent='You have not written any notes yet.';return}
 const url=URL.createObjectURL(new Blob(['\ufeffHymns of the Universe • Reflection Journal\n\n'+entries.join('\n\n')],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='Hymns-of-the-Universe-Chapter-2-Notes.txt';$('#journal').appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);$('#status').textContent='Your notes are ready to download.';
}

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
    const blocks = '.prose p, .prose blockquote, .reading p, .reading blockquote, .copy p, .copy .verse, .copy .saying, #notes li';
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
    const dest=target && (target.closest('main') || target.id==='comments') ? '#'+id : '';
    languageLinks.forEach(a=>{
      if(!a.dataset.arBase)a.dataset.arBase=a.getAttribute('href').split('#')[0];
      a.setAttribute('href',a.dataset.arBase+dest);
    });
  }
  addEventListener('hashchange',linkToOriginal);
  linkToOriginal();
})();

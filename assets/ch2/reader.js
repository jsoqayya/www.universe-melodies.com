const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),each=(s,f)=>all(s).forEach(f);
const arabic=n=>(''+n).replace(/[0-9]/g,c=>'٠١٢٣٤٥٦٧٨٩'[+c]);
each('[data-open]',b=>b.onclick=()=>{const d=$('#'+b.dataset.open);d.showModal();d.scrollTop=0;});
each('dialog',d=>d.addEventListener('click',e=>{if(e.target.closest('.close')||e.target.closest('a[href^="#"]'))d.close();else if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}));
function expand(b,open){b.setAttribute('aria-expanded',open);b.textContent=open?'−':'+';$('#'+b.getAttribute('aria-controls')).hidden=!open}
each('.row button',b=>b.onclick=()=>expand(b,b.getAttribute('aria-expanded')!=='true'));
const norm=s=>s.normalize('NFD').replace(/[\u064b-\u065f\u0670\u0640]/g,'').trim().toLowerCase();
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
$('#toc').onclose=()=>{$('#toc input').value='';filterTOC()};
let size=23;
function adjust(inc){size=Math.min(33,Math.max(18,size+inc));document.documentElement.style.setProperty('--size',size+'px')}
$('#plus').onclick=()=>adjust(2);$('#minus').onclick=()=>adjust(-2);
function dark(v){document.body.classList.toggle('night',v);$('#theme').textContent=v?'الوضع النهاري':'الوضع الليلي'}
$('#theme').onclick=()=>dark(!document.body.classList.contains('night'));$('#normal').onclick=()=>{size=23;adjust(0);dark(false)};
let backNight=false;
addEventListener('beforeprint',()=>{backNight=document.body.classList.contains('night');dark(false)});
addEventListener('afterprint',()=>dark(backNight));
const v=$('#viewer'),vi=$('#viewer img'),arts=all('.art');let ix=0;
function zoom(on){v.classList.toggle('big',on);$('#zoom').textContent=on?'تصغير':'تكبير';const c=$('.canvas');c.scrollTop=on?(c.scrollHeight-c.clientHeight)/2:0;c.scrollLeft=on?-(c.scrollWidth-c.clientWidth)/2:0}
function imageAt(i){ix=(i+arts.length)%arts.length;const a=arts[ix],orig=a.querySelector('img');vi.src=orig.src;vi.alt=orig.alt;$('#head-viewer').textContent=arabic(ix+1)+' / '+arabic(arts.length)+'　'+a.dataset.label;zoom(false)}
arts.forEach((b,i)=>b.onclick=()=>{imageAt(i);v.showModal()});
v.onclose=()=>vi.removeAttribute('src');
$('#zoom').onclick=vi.onclick=()=>zoom(!v.classList.contains('big'));
$('#prev').onclick=()=>imageAt(ix-1);$('#next').onclick=()=>imageAt(ix+1);
v.onkeydown=e=>{if(!v.classList.contains('big')&&['ArrowLeft','ArrowRight'].includes(e.key)){imageAt(ix+(e.key=='ArrowLeft'?1:-1));e.preventDefault()}};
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
 let current='الفصل الثاني';sections.forEach(d=>{if(d.getBoundingClientRect().top<innerHeight*.28)current=d.dataset.current});
 $('#here').textContent=current;raf=false;
}
addEventListener('scroll',()=>{if(!raf){raf=true;requestAnimationFrame(progress)}},{passive:true});addEventListener('resize',progress);progress();
function field(where,txt){
 const label=document.createElement('label'),ta=document.createElement('textarea');
 label.textContent=txt;ta.rows=2;ta.setAttribute('dir','auto');ta.value='';
 label.appendChild(ta);$(where).appendChild(label)
}
each('.question p',p=>field('#questions',p.textContent));
['ملاحظاتي على النبتة الأولى','ملاحظاتي على النبتة الثانية','ما لاحظتُه في نفسي'].forEach(t=>field('#plants',t));
each('#m7s9 .day',row=>field('#week',row.firstElementChild.textContent+' — '+row.lastElementChild.textContent));
field('#week','تأمّلات نهاية الأسبوع');
$('#saveText').onclick=()=>{
 const entries=[];each('#journal textarea',t=>{if(t.value.trim())entries.push(t.parentElement.firstChild.textContent+'\n'+t.value.trim())});
 if(!entries.length){$('#status').textContent='لم تُكتب ملاحظات بعد.';return}
 const url=URL.createObjectURL(new Blob(['\ufeffترانيم الكون • دفتر التأمّل\n\n'+entries.join('\n\n')],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='Taranim-Notes.txt';$('#journal').appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);$('#status').textContent='أُعِدّ الملف للتنزيل.';
}

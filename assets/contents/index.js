(() => {
  const get = id => document.getElementById(id);
  const menu = get('menu'), nav = get('nav');
  const toggleMenu = open => {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  };
  menu.addEventListener('click', e => {
    toggleMenu(!nav.classList.contains('open'));
    if (!e.detail && nav.classList.contains('open')) nav.querySelector('a').focus();
  });
  document.addEventListener('click', e => { if (!menu.contains(e.target)) toggleMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      toggleMenu(false);
      menu.focus();
    }
  });
  document.addEventListener('focusin', e => {
    if (!nav.contains(e.target) && !menu.contains(e.target)) toggleMenu(false);
  });
  document.documentElement.classList.add('enhanced');

  const q=get('q'), all=get('all'), reset=get('reset'), jump=get('jump'), entries=get('entries');
  const clear=get('clear'), finder=get('finder'), search=q.closest('.find'), count=get('results');
  const digits=n=>String(n).replace(/[0-9]/g, s=>'٠١٢٣٤٥٦٧٨٩'[+s]);
  const list=Array.from(entries.children, (node, i)=>{
    const label=node.querySelector('.label'), topic=node.querySelector('.topic');
    return {node, i, label, topic, heading:label.textContent+' '+topic.textContent,
      fold:node.querySelector('.fold'),rows:Array.from(node.querySelectorAll('.line'),el=>{
        const caption=el.querySelector('.caption');
        return {el,caption,title:caption.textContent};
      })};
  });
  const panels=list.filter(it=>it.fold);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const normalize=s=>s.toLowerCase().replace(/[\u0610-\u061a\u0640\u064b-\u065f\u0670\u06d6-\u06ed]/g,'')
      .replace(/[إأآٱ]/g,'ا').replace(/[ىئ]/g,'ي').replace(/ؤ/g,'و').replace(/ة/g,'ه')
      .replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
      .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const matches=(s,terms)=>terms.every(t=>s.includes(t));
  function mark(el, terms){
    if (!terms.length && !el.querySelector('mark')) return;
    const original=el.textContent;
    if(!terms.length){ el.textContent=original;return; }
    let str='', positions=[];
    for (let i=0;i<original.length;i++){
      const ch=normalize(original[i]);
      if(ch){str+=ch;positions.push(i);}
      else if(!/[\u0640\u064b-\u065f\u0670]/.test(original[i])){str+=' ';positions.push(i);}
    }
    const selected=new Set();
    terms.forEach(t=>{
      if(!t)return;
      for(let pos=str.indexOf(t);pos!==-1;pos=str.indexOf(t,pos+t.length)){
        for(let x=pos;x<pos+t.length;x++)selected.add(x);
      }
    });
    let groups=[], s=null;
    positions.forEach((start,i)=>{
      if(selected.has(i)){if(s===null)s=start;}
      else if(s!==null){groups.push([s,start]);s=null;}
    });
    if(s!==null)groups.push([s,original.length]);
    const fragment=document.createDocumentFragment();let offset=0;
    for(const [a,b] of groups){
      const m=document.createElement('mark');m.textContent=original.slice(a,b);
      fragment.append(original.slice(offset,a),m);offset=b;
    }
    fragment.append(original.slice(offset));el.replaceChildren(fragment);
  }
  let searching=false, previous=[], printing=false;
  const visible=()=>panels.filter(it=>!it.node.hidden);
  function reflect(){
    const open=visible().every(it=>it.fold.open);
    all.classList.toggle('expanded',open);
    all.querySelector('span').textContent=open?'طيّ الكل':'فتح الكل';
    all.setAttribute('aria-expanded',String(open));
  }
  function searchNow(){
    const term=normalize(q.value);
    const terms=term?term.split(' '):[];
    if(term&&!searching) previous=panels.map(it=>it.fold.open);
    const numeric=term.match(/^(?:الفصل |فصل )?(\d+)$/);
    let total=0;
    list.forEach(it=>{
      let n=0;
      const titleMatch=term && (numeric ? (it.i===Number(numeric[1])&&it.i>0&&it.i<list.length) : matches(normalize(it.heading),terms));
      if(titleMatch) total++;
      mark(it.label,titleMatch&&!numeric?terms:[]);
      mark(it.topic,titleMatch&&!numeric?terms:[]);
      it.rows.forEach(row=>{
        const hit=term&&!numeric&&matches(normalize(row.title),terms);
        row.el.hidden=!!term&&!hit;
        mark(row.caption,hit?terms:[]);
        if(hit)n++;
      });
      total+=n;
      if(titleMatch && !n)it.rows.forEach(row=>row.el.hidden=false);
      it.node.hidden=!!term&&!n&&!titleMatch;
      if(it.fold){
        if(term)it.fold.open=!!n || !!(titleMatch && (numeric || /^الفصل /.test(term)));
        else if(searching) it.fold.open=previous[it.i];
      }
    });
    searching=!!term;
    count.textContent=!term?'فصول الكتاب':!total?'نتائج البحث':total===1?'نتيجة واحدة':total===2?'نتيجتان':digits(total)+(total>=3&&total<=10?' نتائج':' نتيجة');
    clear.hidden=!q.value;
    search.querySelector('kbd').hidden=!!q.value;
    reset.hidden=!term;
    jump.closest('label').hidden=all.hidden=!!term;
    get('empty').hidden=!term||!!total;
    reflect();
  }
  const goTo=(element)=>element.scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'});
  function showSearch(){
    q.focus({preventScroll:true});
    window.scrollTo({top:0,behavior:reduce.matches?'instant':'smooth'});
  }
  function resetSearch(){q.value='';searchNow();showSearch();}
  q.addEventListener('input',searchNow);
  q.addEventListener('keydown',e=>{
    if(e.key==='Escape'){ e.preventDefault();resetSearch(); }
    if(e.key==='Enter'){
      const hit=entries.querySelector('.entry:not([hidden])');
      if(!hit)return;
      const target=hit.querySelector('.line:not([hidden]) > a:has(mark)')||hit.querySelector('.opener[href], summary');
      target.focus({preventScroll:true});goTo(target);
    }
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.target.matches('input,select,textarea,[contenteditable]')){
      e.preventDefault();showSearch();
    }
  });
  [clear,reset,get('back')].forEach(b=>b.addEventListener('click',resetSearch));
  function jumpTo(it){
    if(!it)return;
    if(it.fold)it.fold.open=true;
    const target=it.node.querySelector('summary,.opener[href]');
    target.focus({preventScroll:true});goTo(it.node);reflect();
  }
  jump.addEventListener('change',()=>{
    if(!jump.value)return;
    jumpTo(list[Number(jump.value)]);jump.value='';
  });
  all.addEventListener('click',()=>{
    const group=visible(), open=!group.every(it=>it.fold.open);
    group.forEach(it=>it.fold.open=open);
    reflect();
    if(get('actions').getBoundingClientRect().top<=1)goTo(entries);
  });
  panels.forEach(it=>it.fold.addEventListener('toggle',reflect));
  finder.addEventListener('click',showSearch);
  function track(){finder.hidden=search.getBoundingClientRect().bottom > -185;}
  window.addEventListener('scroll',track,{passive:true});
  let restore;
  window.addEventListener('beforeprint',()=>{
    if(printing)return;
    printing=true;
    const wasOpen=panels.map(it=>it.fold.open);
    restore=()=>panels.forEach((it,i)=>it.fold.open=wasOpen[i]);
    visible().forEach(it=>it.fold.open=true);
  });
  window.addEventListener('afterprint',()=>{if(restore)restore(); printing=false;reflect();});
  get('print').addEventListener('click',()=>window.print());
  search.hidden=get('print').hidden=all.closest('.options').hidden=false;
  searchNow();track();
  function deepLink(){
    const m=location.hash.match(/^#chapter-(\d{1,2})$/);
    if(m){q.value='';searchNow();jumpTo(list[+m[1]]);}
  }
  window.addEventListener('hashchange',deepLink);deepLink();

})();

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
  const edition=get('edition'), placeholder=q.placeholder;
  const stateNodes=Array.from(entries.querySelectorAll('details'));
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const foldChar=c => c.normalize('NFD').replace(/[\u0300-\u036f'’‘ʾʿ\u0640\u064b-\u065f]/g,'')
    .toLowerCase().replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[^\p{L}\p{N}]/gu,' ');
  const normalize=s=>Array.from(s,foldChar).join('').trim().replace(/ +/g,' ');
  const item=el=>({el,title:el.textContent,search:normalize(el.textContent)});
  const list=Array.from(entries.children,(node,i)=>{
    const label=item(node.querySelector('.label')),topic=item(node.querySelector('.topic'));
    return {node,i,label,topic,heading:label.search+' '+topic.search,fold:node.querySelector('.fold'),
      rows:Array.from(node.querySelectorAll('.line'),el=>({
        el,cap:item(el.querySelector('.caption')),map:el.querySelector('details'),
        children:Array.from(el.querySelectorAll('ol a'),item)
      }))};
  });
  const visible=()=>list.filter(it=>!it.node.hidden);
  function matches(str,terms){return terms.every(t=>/^\d+$/.test(t)?str.split(' ').includes(t):str.includes(t));}
  function mark(obj,terms){
    const {el,title}=obj;
    if(!terms.length){if(el.querySelector('mark'))el.textContent=title;return;}
    let str='',pos=[],ptr=0;
    for(const char of title){
      const ch=foldChar(char);
      if(ch){for(const letter of ch){pos.push(ptr);str+=letter;}}
      ptr+=char.length;
    }
    pos.push(ptr);
    const on=new Set();
    for(const t of terms){
      for(let j=str.indexOf(t);j!==-1;j=str.indexOf(t,j+t.length)){
        if(/^\d+$/.test(t)&&(/\d/.test(str[j-1]||'')||/\d/.test(str[j+t.length]||'')))continue;
        for(let n=j;n<j+t.length;n++)on.add(n);
      }
    }
    const fragment=document.createDocumentFragment();
    let start=null,off=0;
    pos.forEach((x,i)=>{
      if(on.has(i)){if(start===null)start=x;}
      else if(start!==null){
        const m=document.createElement('mark');m.textContent=title.slice(start,x);
        fragment.append(title.slice(off,start),m);off=x;start=null;
      }
    });
    fragment.append(title.slice(off));el.replaceChildren(fragment);
  }
  const take=()=>stateNodes.map(x=>x.open);
  const apply=values=>stateNodes.forEach((x,i)=>{x.open=values[i];});
  let searching=false,previous=[],printing=false,scope=null;
  function reflect(){
    const group=visible(),open=group.length>0&&group.every(x=>x.fold.open);
    all.classList.toggle('expanded',open);
    all.querySelector('span').textContent=open?'Collapse All':'Expand All';
    all.setAttribute('aria-expanded',String(open));
  }
  function searchNow(){
    const term=normalize(q.value),terms=term?term.split(' '):[];
    const numeric=term.match(/^(?:(?:ch|chapter|الفصل|فصل) *)?(\d+)$/);
    const active=!!term||scope!==null;
    if(active&&!searching)previous=take();
    let total=0;
    for(const it of list){
      const permitted=scope===null||it.i===scope;
      const titleMatch=!!term&&permitted&&(numeric?it.i===Number(numeric[1])&&it.i!==0:matches(it.heading,terms));
      if(titleMatch)total++;
      mark(it.label,titleMatch&&!numeric?terms:[]);
      mark(it.topic,titleMatch&&!numeric?terms:[]);
      let n=0;
      for(const row of it.rows){
        const hit=!!term&&permitted&&!numeric&&matches(row.cap.search,terms);
        mark(row.cap,hit?terms:[]);
        let childMatch=false;
        for(const a of row.children){
          const found=!!term&&permitted&&!numeric&&matches(a.search,terms);
          mark(a,found?terms:[]);
          a.el.parentElement.hidden=!!term&&!hit&&!found&&!titleMatch;
          if(found)childMatch=true;
        }
        if(row.map&&active)row.map.open=!!childMatch;
        row.el.hidden=!!term&&!hit&&!childMatch;
        if(hit||childMatch)n++;
      }
      total+=n;
      if(titleMatch&&!n)it.rows.forEach(row=>row.el.hidden=false);
      it.node.hidden=!permitted||!!term&&!n&&!titleMatch;
      if(active)it.fold.open=!it.node.hidden;
    }
    if(!active&&searching)apply(previous);
    searching=active;
    count.textContent=!term?(scope===null?'Chapters':'Chapter '+scope):
      !total?'No Results':total===1?'1 Result':total+' Results';
    clear.hidden=!q.value;
    search.querySelector('kbd').hidden=!!q.value;
    reset.hidden=!active;
    jump.closest('label').hidden=all.hidden=active;
    get('empty').hidden=!term||!!total;
    reflect();
  }
  const goTo=el=>el.scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'});
  function showSearch(){
    q.focus({preventScroll:true});
    window.scrollTo({top:0,behavior:reduce.matches?'instant':'smooth'});
  }
  function resetSearch(){
    scope=null;q.value='';q.placeholder=placeholder;searchNow();showSearch();
  }
  q.addEventListener('input',searchNow);
  q.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();resetSearch();}
    if(e.key==='Enter'){
      e.preventDefault();
      const hit=visible()[0];
      if(!hit)return;
      const mark=hit.node.querySelector('.line:not([hidden]) a mark');
      const target=mark?mark.closest('a'):hit.node.querySelector('summary');
      target.focus({preventScroll:true});goTo(target);
    }
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='/'&&!edition.open&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.target.matches('input,select,textarea,[contenteditable]')){
      e.preventDefault();showSearch();
    }
  });
  [reset,get('back')].forEach(b=>b.addEventListener('click',resetSearch));
  clear.addEventListener('click',()=>{q.value='';searchNow();showSearch();});
  function jumpTo(it){
    if(!it)return;
    it.fold.open=true;
    it.node.querySelector('summary').focus({preventScroll:true});goTo(it.node);reflect();
  }
  jump.addEventListener('change',()=>{
    if(jump.value==='')return;
    jumpTo(list[Number(jump.value)]);jump.value='';
  });
  all.addEventListener('click',()=>{
    const group=visible(),open=!group.every(it=>it.fold.open);
    group.forEach(it=>it.node.querySelectorAll('details').forEach(d=>d.open=open));
    reflect();
    if(get('actions').getBoundingClientRect().top<=1)goTo(entries);
  });
  list.forEach(it=>it.fold.addEventListener('toggle',reflect));
  finder.addEventListener('click',showSearch);
  function track(){finder.hidden=search.getBoundingClientRect().bottom > -185;}
  window.addEventListener('scroll',track,{passive:true});
  window.addEventListener('resize',track);
  let before;
  window.addEventListener('beforeprint',()=>{
    if(printing)return;
    printing=true;before=take();
    visible().forEach(it=>it.node.querySelectorAll('details').forEach(el=>el.open=true));
  });
  window.addEventListener('afterprint',()=>{if(printing)apply(before);printing=false;reflect();});
  get('print').addEventListener('click',()=>window.print());
  entries.addEventListener('click',e=>{
    const a=e.target.closest('a[data-ar],a[data-chapter-search]');
    if(!a||e.button!==0||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    if(a.hasAttribute('data-chapter-search')){
      e.preventDefault();scope=Number(a.dataset.chapterSearch);q.value='';
      q.placeholder='Search Chapter '+scope+'…';searchNow();showSearch();
    }else if(typeof edition.showModal==='function'){
      e.preventDefault();
      const entry=a.closest('article');
      get('edition-chapter').textContent=entry.querySelector('.label').textContent;
      get('edition-title').textContent=a.textContent.trim();
      get('english-link').href=a.href;
      get('arabic-link').href=new URL(a.dataset.ar,a.href).href;
      edition.showModal();
    }
  });
  edition.addEventListener('click',e=>{if(e.target===edition){
    const b=edition.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)edition.close();
  }});
  search.hidden=get('print').hidden=all.closest('.options').hidden=false;
  searchNow();track();
  function deepLink(){
    const m=location.hash.match(/^#chapter-(\d{1,2})$/);
    if(m&&list[+m[1]]){scope=null;q.placeholder=placeholder;q.value='';searchNow();jumpTo(list[+m[1]]);}
  }
  window.addEventListener('hashchange',deepLink);deepLink();
})();

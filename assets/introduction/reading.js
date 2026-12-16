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

  const all = (q,el=document)=>Array.from(el.querySelectorAll(q));
  const parts=all('.part'), jumps=all('.rail a'), tabs=all('.rail details'), bar=document.querySelector('.rail'), meter=document.querySelector('.meter');
  const doc=document.documentElement;
  const arabic=s=>String(s).replace(/[0-9]/g,k=>'٠١٢٣٤٥٦٧٨٩'[k]);
  const button = (id,fn)=>get(id).addEventListener('click',fn);
  let current;
  function refresh(){
    const y=bar.offsetHeight+55;
    const target=parts.filter(el=>el.getBoundingClientRect().top<=y).pop() || parts[0];
    if(target!==current) {
      current=target;
      jumps.forEach(a=>a.hash==='#'+target.id ? a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
      const active=bar.querySelector('.links [aria-current]');
      bar.querySelector('.quick').classList.toggle('here',!!active && !active.offsetWidth);
    }
    const progress=Math.min(1,Math.max(0,window.scrollY/Math.max(1,doc.scrollHeight-innerHeight)));
    meter.style.transform='scaleX('+progress+')';
  }
  let frame=0;
  function tick(){
    if(!frame) frame=requestAnimationFrame(()=>{frame=0;refresh()});
  }
  addEventListener('scroll',tick,{passive:true});
  addEventListener('resize',()=>{current=null;tick()});
  addEventListener('load',tick);
  if('ResizeObserver'in window) new ResizeObserver(tick).observe(document.body);
  tabs.forEach(t=>t.addEventListener('toggle',()=>{if(t.open) tabs.forEach(o=>{if(t!==o)o.open=false})}));
  const collapse=e=>tabs.forEach(t=>{if(!t.contains(e.target) || (e.type==='click' && e.target.closest('a'))) t.open=false});
  document.addEventListener('click',collapse);
  document.addEventListener('focusin',collapse);
  document.addEventListener('keydown',e=>{if(e.key==='Escape') tabs.forEach(t=>{if(t.open){t.open=false;t.querySelector('summary').focus()}})});
  const scaleKey='taranim-intro-font';
  let scale=100;
  try{const saved=Number(localStorage.getItem(scaleKey)); if([80,90,100,110,120,130,140].includes(saved))scale=saved}catch{}
  function setScale(n,save=true){
    const y=bar.offsetHeight+30;
    const anchor=save && document.elementFromPoint(innerWidth/2,y)?.closest('.prose p,.prose li,.caption,.prose h3');
    const before=anchor && anchor.getBoundingClientRect().top;
    scale=Math.min(140,Math.max(80,n));
    doc.style.setProperty('--scale',scale/100);
    get('reset').firstElementChild.textContent=arabic(scale)+'٪';
    get('enlarge').disabled=scale===140;
    get('reduce').disabled=scale===80;
    if(anchor)scrollBy({top:anchor.getBoundingClientRect().top-before,behavior:'instant'});
    if(save)try{localStorage.setItem(scaleKey,scale)}catch{}
    tick();
  }
  setScale(scale,false);
  button('enlarge',()=>setScale(scale+10));
  button('reduce',()=>setScale(scale-10));
  button('reset',()=>setScale(100));
  document.querySelector('.resize').hidden=false;
  const folds=all('.panel'), foldButton=get('unfold');
  function foldState(){
    const opened=folds.every(f=>f.open);
    foldButton.querySelector('span').textContent=opened?'طيّ الكل':'فتح الكل';
    foldButton.setAttribute('aria-expanded',String(opened));
  }
  foldButton.hidden=false;
  folds.forEach(f=>f.addEventListener('toggle',()=>{foldState();tick()}));
  button('unfold',()=>{const open=!folds.every(f=>f.open);folds.forEach(f=>f.open=open);foldState()});
  const extras=all('.extra');
  const reveal=(el)=>{
    if(!el)return;
    const append=el.closest('.appendix')?.querySelector('details.extra');
    if (append)append.open=true;
    const panel=el.closest('details.panel');
    if (panel)panel.open=true;
  };
  function follow(){
    const hash=location.hash.slice(1);
    const target=get(hash);
    if(!target || hash==='top')return;
    reveal(target);
    requestAnimationFrame(()=>target.scrollIntoView({block:'start',behavior:'instant'}));
  }
  jumps.forEach(a=>a.addEventListener('click',ev=>{
    if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey)return;
    reveal(get(a.hash.slice(1)));
    if (location.hash===a.hash) follow();
  }));
  all('.close-row').forEach(row=>{
    row.hidden=false;
    row.querySelector('button').addEventListener('click',()=>{
      const extra=row.closest('details.extra');
      extra.open=false;
      const head=extra.querySelector('summary');
      head.focus({preventScroll:true});
      head.scrollIntoView({block:'start',behavior:'instant'});
    });
  });
  extras.forEach(node=>node.addEventListener('toggle',tick));
  addEventListener('hashchange',follow);
  if(location.hash)document.fonts.ready.then(follow);
  const viewer=get('leaves'), platen=get('platen'), sheet=get('sheet'), magnify=get('magnify');
  const leaves=all('img',get('plates').content);
  let num=18;
  function zoom(on){
    platen.classList.toggle('zoomed',on);
    magnify.setAttribute('aria-pressed',String(on));
    magnify.setAttribute('aria-label',on?'تصغير الصفحة':'تكبير الصفحة');
    platen.scrollTop=0;platen.scrollLeft=0;
  }
  function show(n){
    num=Math.max(18,Math.min(27,n));
    const page=leaves[num-18];
    sheet.src=page.dataset.path;
    sheet.alt=page.alt;
    get('folio').textContent= 'صفحة '+arabic(num);
    get('earlier').disabled=num===18;
    get('later').disabled=num===27;
    zoom(false);
  }
  if(viewer.showModal)all('.fac').forEach(b=>{
    b.hidden=false;
    b.addEventListener('click',()=>{
      show(Number(b.dataset.leaf));
      document.body.classList.add('viewing');
      viewer.showModal();
    });
  });
  button('dismiss',()=>viewer.close());
  viewer.addEventListener('close',()=>document.body.classList.remove('viewing'));
  viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
  button('earlier',()=>show(num-1));button('later',()=>show(num+1));
  button('magnify',()=>zoom(!platen.classList.contains('zoomed')));
  button('sheet',e=>{
    if(platen.classList.contains('zoomed')) return zoom(false);
    const r=sheet.getBoundingClientRect(),ar=sheet.naturalWidth/sheet.naturalHeight;
    const h=Math.min(r.height,r.width/ar),w=h*ar;
    const x=(e.clientX-r.left-(r.width-w)/2)/w,y=(e.clientY-r.top-(r.height-h)/2)/h;
    zoom(true);
    platen.scrollTop=y*sheet.clientHeight-platen.clientHeight/2;
    platen.scrollLeft=(x-1)*sheet.clientWidth+platen.clientWidth/2;
  });
  document.addEventListener('keydown',e=>{
    if(!viewer.open)return;
    if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&!platen.classList.contains('zoomed')){
      e.preventDefault();show(num+(e.key==='ArrowLeft'?1:-1));
    }
  });
  const reply=get('commentBox');
  reply.addEventListener('input',()=>{
    const body=encodeURIComponent(reply.value.trim());
    get('mail').href='mailto:jsoqayya@gmail.com?subject='+encodeURIComponent('ترانيم الابتداء')+'&body='+body;
    get('wa').href='https://wa.me/966556728649?text='+body;
  });
  let state;
  const printable=[...extras,...folds];
  function before(){
    if(!state)state=printable.map(d=>d.open);
    printable.forEach(d=>d.open=true);
  }
  function after(){
    if(!state)return;
    printable.forEach((d,i)=>d.open=state[i]);
    state=null;foldState();tick();
  }
  get('print').hidden=false;
  button('print',()=>window.print());
  addEventListener('beforeprint',before);
  addEventListener('afterprint',after);
  refresh();
  const copyQuote=get('copy-quote');
  const showCopy=copyQuote.querySelector('span');
  let copyTimer;
  copyQuote.hidden=false;
  button('copy-quote',async()=>{
    const node=get('quoted-line');
    let ok=false;
    try{await navigator.clipboard.writeText(node.textContent);ok=true}catch{}
    if(!ok){
      const sel=getSelection(),range=document.createRange();
      range.selectNodeContents(node);
      sel.removeAllRanges();
      sel.addRange(range);
      try{ok=document.execCommand('copy')}catch{}
      if(ok)sel.removeAllRanges();
    }
    showCopy.textContent=ok?'تم النسخ':'انسخ النصّ المحدّد';
    clearTimeout(copyTimer);
    copyTimer=setTimeout(()=>{showCopy.textContent='نسخ الاقتباس'},3000);
  });

})();

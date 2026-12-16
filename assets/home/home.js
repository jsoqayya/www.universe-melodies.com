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

  const cards = get('cards'), prev = get('prev'), next = get('next'), expand = get('expand');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  function update() {
    prev.disabled = Math.abs(cards.scrollLeft) < 3;
    next.disabled = Math.abs(cards.scrollLeft) + cards.clientWidth >= cards.scrollWidth - 3;
  }
  function page(direction) {
    const count = parseInt(getComputedStyle(cards).getPropertyValue('--columns'), 10);
    const step = cards.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(cards).columnGap);
    cards.scrollBy({left: -direction * step * count, behavior: reduced.matches ? 'instant' : 'smooth'});
  }
  prev.addEventListener('click', () => page(-1));
  next.addEventListener('click', () => page(1));
  cards.addEventListener('keydown', e => {
    if (e.target !== cards || !cards.classList.contains('rail')) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      page(e.key === 'ArrowLeft' ? 1 : -1);
    }
  });
  cards.classList.add('rail');
  get('paging').hidden = expand.hidden = false;
  expand.addEventListener('click', () => {
    const rail = cards.classList.toggle('rail');
    expand.setAttribute('aria-expanded', String(!rail));
    expand.firstChild.textContent = rail ? 'عرض الكل ' : 'طيّ القائمة ';
    get('paging').hidden = !rail;
    if (rail) cards.scrollLeft = 0;
    update();
  });
  cards.addEventListener('scroll', update, {passive:true});
  window.addEventListener('resize', update);
  update();

  const share = get('share'), dialog = get('share-dialog'), url = document.querySelector('link[rel=canonical]').href;
  const field = dialog.querySelector('input'), status = dialog.querySelector('[role=status]');
  share.hidden = false;
  share.addEventListener('click', async () => {
    if (navigator.share) {
      try {
        await navigator.share({title: 'ترانيم الكون | الدكتور جميل السقيا', url});
        return;
      } catch (e) { if (e.name === 'AbortError') return; }
    }
    status.textContent = '';
    if (dialog.showModal) dialog.showModal();
    else window.prompt('انسخ رابط ترانيم الكون', url);
  });
  field.addEventListener('click', () => field.select());
  get('copy').addEventListener('click', async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(url);
      ok = true;
    } catch {
      field.focus();
      field.select();
      try { ok = document.execCommand('copy'); } catch { /* Work with manual selection. */ }
    }
    status.textContent = ok ? 'تم نسخ الرابط' : 'حدّد الرابط وانسخه من الحقل أعلاه';
  });
})();

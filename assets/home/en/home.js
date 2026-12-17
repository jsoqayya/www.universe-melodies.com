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
    cards.scrollBy({left: direction * step * count, behavior: reduced.matches ? 'instant' : 'smooth'});
  }
  prev.addEventListener('click', () => page(-1));
  next.addEventListener('click', () => page(1));
  cards.addEventListener('keydown', e => {
    if (e.target !== cards || !cards.classList.contains('rail')) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      page(e.key === 'ArrowRight' ? 1 : -1);
    }
  });
  cards.classList.add('rail');
  get('paging').hidden = expand.hidden = false;
  expand.addEventListener('click', () => {
    const rail = cards.classList.toggle('rail');
    expand.setAttribute('aria-expanded', String(!rail));
    expand.firstChild.textContent = rail ? 'Show All ' : 'Collapse ';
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
        await navigator.share({title: 'Hymns of the Universe | Dr. Jameel Al-Suqayya', url});
        return;
      } catch (e) { if (e.name === 'AbortError') return; }
    }
    status.textContent = '';
    if (dialog.showModal) dialog.showModal();
    else window.prompt('Copy the link to Hymns of the Universe', url);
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
    status.textContent = ok ? 'Link copied' : 'Select and copy the link above.';
  });
})();

(() => {
  const opener = document.getElementById('cover-open');
  const viewer = document.getElementById('cover-view');
  if (!opener || !viewer?.showModal) return; // The image link works without the dialog.
  const stage = viewer.querySelector('.cover-stage');
  const image = stage.querySelector('img');
  const zoom = document.getElementById('cover-zoom');
  const root = document.documentElement;
  let ownsFullscreen = false;
  opener.setAttribute('aria-haspopup', 'dialog');

  function setZoom(large, x = .5, y = .5) {
    viewer.classList.toggle('magnified', large);
    zoom.title = large ? 'Show full cover' : 'Zoom in';
    zoom.setAttribute('aria-label', zoom.title);
    stage.scrollLeft = image.offsetWidth * x - stage.clientWidth / 2;
    stage.scrollTop = image.offsetHeight * y - stage.clientHeight / 2;
  }
  opener.addEventListener('click', async event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    image.src = opener.href;
    // Enter fullscreen first so that the dialog stays above the page.
    if (!document.fullscreenElement && document.fullscreenEnabled && root.requestFullscreen) {
      try {
        await root.requestFullscreen();
        ownsFullscreen = document.fullscreenElement === root;
      } catch {
        // The dialog still fills the browser window.
      }
    }
    viewer.showModal();
    root.classList.add('cover-visible');
    setZoom(false);
  });
  const toggle = () => setZoom(!viewer.classList.contains('magnified'));
  zoom.addEventListener('click', toggle);
  image.addEventListener('click', event => {
    const r = image.getBoundingClientRect();
    setZoom(!viewer.classList.contains('magnified'), (event.clientX - r.left) / r.width, (event.clientY - r.top) / r.height);
  });
  stage.addEventListener('click', event => { if (event.target === stage) viewer.close(); });
  document.getElementById('cover-close').addEventListener('click', () => viewer.close());
  document.addEventListener('fullscreenchange', () => {
    if (ownsFullscreen && !document.fullscreenElement && viewer.open) viewer.close();
  });
  viewer.addEventListener('close', () => {
    root.classList.remove('cover-visible');
    if (ownsFullscreen && document.fullscreenElement === root) document.exitFullscreen().catch(() => {});
    ownsFullscreen = false;
    opener.focus({preventScroll:true});
  });
})();

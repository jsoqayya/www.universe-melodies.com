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

  const share = get('share'), dialog = get('share-dialog'), url = document.querySelector('link[rel=canonical]').href;
  const field = dialog.querySelector('input'), status = dialog.querySelector('[role=status]');
  share.hidden = false;
  share.addEventListener('click', async () => {
    if (navigator.share) {
      try {
        await navigator.share({title: 'Dr. Jameel Al-Suqayya | About the Author', url});
        return;
      } catch (e) { if (e.name === 'AbortError') return; }
    }
    status.textContent = '';
    if (dialog.showModal) dialog.showModal();
    else window.prompt('Copy the link to the author page', url);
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
    status.textContent = ok ? 'Link copied' : 'Select the link above and copy it.';
  });
})();

(() => {
  const panel = document.getElementById('picture-viewer');
  const pan = panel.querySelector('.picture-pan');
  const img = pan.querySelector('img');
  const zoom = document.getElementById('picture-zoom');
  function size(bigger) {
    zoom.querySelector('span').textContent = bigger ? 'Zoom Out' : 'Zoom In';
    zoom.setAttribute('aria-pressed', String(bigger));
    img.style.width = img.style.height = '0px';
    const fitted = Math.min(pan.clientWidth / img.naturalWidth, pan.clientHeight / img.naturalHeight, 1);
    const ratio = bigger ? fitted * 2.1 : fitted;
    img.style.width = (ratio * img.naturalWidth) + 'px';
    img.style.height = (ratio * img.naturalHeight) + 'px';
    pan.classList.toggle('bigger', bigger);
    pan.scrollTo((pan.scrollWidth - pan.clientWidth)/2,(pan.scrollHeight - pan.clientHeight)/2);
  }
  function measure(enlarged) {
    if (!img.naturalWidth || !panel.open) return;
    img.hidden = false;
    size(enlarged);
  }
  const change = () => measure(zoom.getAttribute('aria-pressed') !== 'true');
  if (panel.showModal) {
    for (const anchor of document.querySelectorAll('a.enlarge')) {
      anchor.addEventListener('click', e => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button) return;
        e.preventDefault();
        img.hidden = true;
        img.alt = anchor.querySelector('img').alt;
        panel.setAttribute('aria-label', img.alt);
        panel.showModal();
        img.onload = () => measure(false);
        img.onerror = () => panel.close();
        img.src = anchor.href;
      });
    }
    zoom.addEventListener('click', change);
    img.addEventListener('click', change);
    document.getElementById('picture-close').addEventListener('click', () => panel.close());
    pan.addEventListener('click', e => { if(e.target===pan) panel.close(); });
    window.addEventListener('resize', () => { if(panel.open) measure(false); });
    panel.addEventListener('close', () => { img.onload = img.onerror = null; img.removeAttribute('src'); });
  }
  const top = document.querySelector('.top-link');
  function back() { top.hidden = scrollY < innerHeight; }
  addEventListener('scroll', back, {passive:true});
  back();
})();

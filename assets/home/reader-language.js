// The static href works without JavaScript. Only add an anchor for a reading position.
(() => {
  const link = document.querySelector('header a[hreflang]');
  if (!link) return;
  const page = link.getAttribute('href').split('#')[0];
  const sections = document.querySelectorAll(
    'main [data-current][id], main .volume-section[id], main #introduction, ' +
    'main section.part[id], main #notes, #comments'
  );

  function fragment() {
    const id = location.hash.slice(1);
    let target = id && document.getElementById(id);
    if (!target || (!target.closest('main') && id !== 'album' && id !== 'comments')) return null;
    // Search results and old section aliases may exist in only one edition.
    if (target.matches('.legacy, #title-notes, [id^="line-"]')) {
      target = target.parentElement.closest('[id]:not([id^="line-"]), [data-section]');
    }
    return target;
  }

  function update(onActivation = false) {
    let target = fragment();
    if (onActivation && link.classList.contains('tc-language')) {
      // The reader can scroll past the last link they followed without changing the URL.
      const bounds = target?.getBoundingClientRect();
      if (!bounds || bounds.bottom < 0 || bounds.top > innerHeight) {
        const line = Math.max(link.closest('header').offsetHeight + 24, innerHeight * .25);
        target = scrollY > 0 && Array.from(sections).reverse().find(section => {
          const box = section.getBoundingClientRect();
          return box.height && box.top <= line && box.bottom > 0;
        });
      }
    }
    // A section published in only one edition can specify an existing destination.
    const alternate = target && target.closest('[data-language-target]');
    const id = alternate ? alternate.dataset.languageTarget : target && (target.id || target.dataset.section);
    link.setAttribute('href', id && id !== 'cover' ? page + '#' + id : page);
  }

  for (const event of ['pageshow', 'hashchange', 'popstate', 'readerposition']) {
    window.addEventListener(event, () => update());
  }
  // Also cover touch, keyboard, open-in-new-tab and readers that use history.pushState.
  for (const event of ['focus', 'pointerdown', 'contextmenu', 'click']) {
    link.addEventListener(event, () => update(true));
  }
  update();
})();

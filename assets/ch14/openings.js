(() => {
  const panel = document.getElementById('tc-picture');
  const view = panel.querySelector('.tc-picture-view');
  const picture = view.querySelector('img');
  const zoom = panel.querySelector('[aria-pressed]');
  const closer = panel.querySelector('[data-dismiss]');

  function setZoom(on) {
    view.classList.toggle('tc-closeup', on);
    zoom.setAttribute('aria-pressed', String(on));
    zoom.querySelector('span').textContent = on ? 'تصغير' : 'تكبير';
    view.scrollTo((view.scrollWidth - view.clientWidth) / 2, (view.scrollHeight - view.clientHeight) / 2);
  }

  for (const button of document.querySelectorAll('.tc-opening .zoomable')) {
    button.addEventListener('click', () => {
      const source = button.querySelector('img');
      if (!panel.showModal) { window.open(source.src, '_blank', 'noopener'); return; }
      picture.alt = source.alt;
      picture.width = source.width;
      picture.height = source.height;
      picture.src = source.src;
      panel.showModal();
      setZoom(false);
    });
  }

  const toggle = () => setZoom(!view.classList.contains('tc-closeup'));
  zoom.addEventListener('click', toggle);
  picture.addEventListener('click', toggle);
  closer.addEventListener('click', () => panel.close());
  panel.addEventListener('close', () => {
    picture.removeAttribute('src');
    picture.alt = '';
    setZoom(false);
  });
})();

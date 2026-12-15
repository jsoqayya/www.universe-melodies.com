/* Chapter 1 is the book's source for text size and line spacing.
   Keep the reader's theme, typeface and private notes in their own chapters. */
(() => {
  'use strict';
  const key = 'taranim.chapter01.v2';
  const root = document.documentElement;
  const plus = document.getElementById('plus');
  const minus = document.getElementById('minus');
  const reset = document.getElementById('reset') || document.getElementById('normal');
  const output = document.getElementById('size');
  const digits = new Intl.NumberFormat('ar-u-nu-arab');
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

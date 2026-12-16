// Keep the native disclosure usable when scripts are unavailable.
const chapterMenu = document.querySelector('.tc-reader-nav .tc-local');
if (chapterMenu) {
  document.addEventListener('click', event => {
    if (!chapterMenu.contains(event.target) || event.target.closest('a')) chapterMenu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && chapterMenu.open) {
      chapterMenu.open = false;
      chapterMenu.querySelector('summary').focus();
    }
  });
  document.addEventListener('focusin', event => {
    if (!chapterMenu.contains(event.target)) chapterMenu.open = false;
  });
}

(() => {
  'use strict';
  const form = document.querySelector('.tc-ending .tc-reflect-form');
  if (!form || form.dataset.ready) return;
  const chapter = Number(form.dataset.id);
  if (!Number.isInteger(chapter) || chapter < 1 || chapter > 15) return;
  const area = form.closest('#comments');
  const name = form.querySelector('#tc-name'), body = form.querySelector('#tc-comment');
  const publish = form.querySelector('.tc-compose'), message = form.querySelector('.tc-reply');
  const list = area.querySelector('.tc-reflections'), status = area.querySelector('.tc-list-status');
  const refresh = area.querySelector('.tc-refresh'), more = area.querySelector('.tc-more');
  const date = new Intl.DateTimeFormat('en-US',{year:'numeric',month:'long',day:'numeric'});
  if (!['www.universe-melodies.com','universe-melodies.com'].includes(location.hostname)) {
    for (const el of [publish, refresh, more]) el.disabled = true;
    name.readOnly = body.readOnly = true;
    form.addEventListener('submit', event=>event.preventDefault());
    status.textContent='Comments are available on the live website.';
    return;
  }
  let loading = false, posting = false, loaded = false;

  // START_REMOTE
  const endpoint = 'https://ngqfwpwkndktyoozceyn.supabase.co/functions/v1/chapter-comments';
  const publicKey = 'sb_publishable_DUt3MzUUgj9_0KRUTRj9aQ_mQumo96l';
  async function request(entry, before) {
    const url = new URL(endpoint);
    const headers = {apikey:publicKey};
    const ctl = new AbortController();
    const options = {headers,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:ctl.signal};
    if (entry) {
      headers['Content-Type'] = 'application/json';
      options.method = 'POST';
      options.body = JSON.stringify(entry);
    } else {
      url.searchParams.set('chapter',chapter);
      if (before) url.searchParams.set('before',before);
    }
    const timer = setTimeout(() => ctl.abort(),18000);
    try {
      const res = await fetch(url,options);
      if (!res.ok) throw new Error(String(res.status));
      return await res.json();
    } finally { clearTimeout(timer); }
  }
  // END_REMOTE

  function valid(row) {
    return row && Number.isSafeInteger(row.id) && row.id > 0 && row.chapter === chapter &&
      typeof row.name === 'string' && typeof row.comment === 'string' && Number.isFinite(Date.parse(row.created_at));
  }

  function card(row) {
    const item = document.createElement('li');
    item.dataset.id = row.id;
    const head = document.createElement('div');
    head.className = 'tc-byline';
    const initial = document.createElement('span');
    initial.setAttribute('aria-hidden','true');
    initial.textContent = Array.from(row.name)[0] || '';
    const author = document.createElement('bdi');
    author.textContent = row.name;
    const time = document.createElement('time');
    time.dateTime = row.created_at;
    time.textContent = date.format(new Date(row.created_at));
    head.append(initial,author,time);
    const text = document.createElement('p');
    text.dir = 'auto';
    text.textContent = row.comment;
    item.append(head,text);
    return item;
  }

  function buttons() {
    for (const el of [publish,refresh,more]) el.disabled = loading || posting;
    name.readOnly = body.readOnly = posting;
  }

  async function read(append = false) {
    if (loading || posting) return;
    loading = true;
    refresh.hidden = false;
    buttons();
    status.textContent = 'Loading reflections…';
    try {
      const data = await request(null,append && list.lastElementChild?.dataset.id);
      if (!Array.isArray(data.comments) || !data.comments.every(valid)) throw new Error();
      if (!append) list.replaceChildren();
      const seen = new Set(Array.from(list.children,el => el.dataset.id));
      for (const row of data.comments) {
        if (!seen.has(String(row.id))) list.append(card(row));
        seen.add(String(row.id));
      }
      more.hidden = !data.more || !list.childElementCount;
      loaded = true;
      status.textContent = list.childElementCount ? '' : 'Be the first to share a reflection on this chapter.';
    } catch {
      status.textContent = 'Could not load reflections. Select Refresh to try again.';
    } finally { loading = false; buttons(); }
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (loading || posting) return;
    const entry = {chapter,name:name.value.trim(),comment:body.value.trim()};
    if (!entry.name || !entry.comment) {
      message.textContent = 'Enter your name and comment first.';
      (!entry.name ? name : body).focus();
      return;
    }
    posting = true;
    buttons();
    message.textContent = 'Posting your comment…';
    try {
      const result = await request(entry);
      if (!valid(result.comment)) throw new Error();
      const item = card(result.comment);
      list.prepend(item);
      body.value = '';
      refresh.hidden = false;
      if (loaded) status.textContent = '';
      message.textContent = 'Your comment has been posted.';
      item.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',block:'nearest'});
    } catch (error) {
      if (error.message === '429') message.textContent = 'Check whether your comment is already visible, or wait a moment and try again.';
      else if (error.message === '400') message.textContent = 'Check your name and comment. Remove links from your name and limit the links in your comment.';
      else message.textContent = 'We could not confirm that your comment was posted. Your text is still here. Refresh the reflections before trying again.';
    } finally { posting = false; buttons(); }
  });
  refresh.addEventListener('click',() => read());
  more.addEventListener('click',() => read(true));
  form.dataset.ready = '1';
  buttons();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) {
        observer.disconnect();
        if (!loaded) read();
      }
    },{rootMargin:'650px'});
    observer.observe(area);
  } else read();
})();

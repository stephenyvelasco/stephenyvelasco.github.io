/* Loads the shared navbar + footer into every page and runs the sliding nav bar. */
(async function () {
  // 1. Load shared parts into their placeholders
  const parts = { '#site-navbar': 'navbar.html', '#site-footer': 'footer.html' };
  await Promise.all(Object.entries(parts).map(async ([selector, url]) => {
    const slot = document.querySelector(selector);
    if (!slot) return;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(res.status);
      slot.outerHTML = await res.text();
    } catch (err) {
      console.error('Could not load ' + url, err);
    }
  }));

  // 2. On the home page, turn "index.html#x" links into plain "#x" links
  const file = location.pathname.split('/').pop() || 'index.html';
  if (file === 'index.html') {
    document.querySelectorAll('a[href^="index.html#"]').forEach(a =>
      a.setAttribute('href', a.getAttribute('href').replace('index.html', '')));
  }

  // 3. Sliding bar under the navbar links
  const bar = document.querySelector('.nav-indicator');
  const links = [...document.querySelectorAll('.navbar-nav .nav-link')];
  if (!bar || !links.length) return;

  function moveBar(a) {
    const pad = parseFloat(getComputedStyle(a).paddingLeft);
    bar.style.width = (a.offsetWidth - pad * 2) + 'px';
    bar.style.transform = `translateX(${a.offsetLeft + pad}px)`;
  }

  function setActive(a) {
    links.forEach(l => l.removeAttribute('aria-current'));
    a.setAttribute('aria-current', 'page');
    moveBar(a);
  }

  function startLink() {
    const clean = l => l.getAttribute('href').replace('index.html', '');
    return links.find(l => l.getAttribute('href') === file)
        || links.find(l => location.hash && clean(l) === location.hash)
        || links.find(l => clean(l) === '#home')
        || links[0];
  }

  function refresh() {                 // re-place the bar without sliding
    const a = links.find(l => l.hasAttribute('aria-current'));
    if (!a) return;
    bar.style.transition = 'none';
    moveBar(a);
    bar.offsetWidth;
    bar.style.transition = '';
  }

  setActive(startLink());
  refresh();
  window.addEventListener('load', refresh);
  window.addEventListener('resize', refresh);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);

    links.forEach(a => a.addEventListener('click', e => {
    setActive(a);
    const href = a.getAttribute('href');
    const samePage = href.startsWith('#') || href === file;
    if (!samePage) {                   // other page: let the bar slide first
      e.preventDefault();
      setTimeout(() => location.href = href, 300);
    }
  }));
})();

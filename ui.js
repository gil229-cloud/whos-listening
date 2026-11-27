// Small UI touches shared by every page:
// 1. scroll progress bar   2. menu underline for the current page
// 3. quote words light up while scrolling (home)   4. timeline draws in (home)
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Scroll progress bar */
  const bar = document.createElement('div');
  bar.className = 'progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.prepend(bar);
  const setBar = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
  };

  /* 2. Underline the menu link for the page you're on */
  const here = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.topbar nav a').forEach(a => {
    if (a.getAttribute('href') === here) { a.classList.add('active'); a.setAttribute('aria-current', 'page'); }
  });

  /* 3. Quote lights up word by word */
  const quote = document.querySelector('.quote blockquote p');
  let words = [];
  if (quote && !reduce) {
    quote.setAttribute('aria-label', quote.textContent);
    quote.innerHTML = quote.textContent.split(' ')
      .map(w => `<span class="w" aria-hidden="true">${w.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`)
      .join(' ');
    words = [...quote.querySelectorAll('.w')];
  }
  // when the quote comes into view, the words light up by themselves, one by one;
  // it resets when you scroll away and plays again when you come back
  let quoteTimers = [];
  const resetQuote = () => { quoteTimers.forEach(clearTimeout); quoteTimers = []; words.forEach(w => w.classList.remove('lit')); };
  const playQuote = () => {
    resetQuote();
    words.forEach((w, i) => quoteTimers.push(setTimeout(() => w.classList.add('lit'), 300 + i * 220)));
  };
  if (words.length) {
    const quoteWatch = new IntersectionObserver(([en]) => {
      if (en.isIntersecting) playQuote(); else resetQuote();
    }, { threshold: 0.6 });
    quoteWatch.observe(quote);
  }

  /* 4. Timelines draw in every time you scroll to them */
  document.querySelectorAll('.timeline, .case-timeline').forEach(tl => {
    if (reduce) { tl.classList.add('in'); return; }
    const watch = new IntersectionObserver(([en]) => {
      tl.classList.toggle('in', en.isIntersecting);
    }, { threshold: 0.2 });
    watch.observe(tl);
  });

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { setBar(); ticking = false; });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();
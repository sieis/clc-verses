(() => {
  const track = document.querySelector('.strip-track');
  const list = document.createElement('ol');
  for (const mod of window.versesData.modules) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = '/app/?module=' + mod.id;
    const number = document.createElement('span');
    number.textContent = String(mod.id).padStart(2, '0');
    link.append(number, mod.name);
    item.append(link);
    list.append(item);
  }
  // A second copy fills the trailing edge while the first moves off screen.
  const copy = list.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  copy.querySelectorAll('a').forEach(link => { link.tabIndex = -1; });
  track.append(list, copy);

  const motion = document.querySelector('.motion');
  const viewport = document.querySelector('.strip-viewport');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function setPaused(paused) {
    motion.hidden = reduced.matches;
    motion.setAttribute('aria-label', paused ? 'Play scrolling' : 'Pause scrolling');
    motion.classList.toggle('is-paused', paused);
    const offset = viewport.getBoundingClientRect().left - track.getBoundingClientRect().left;
    viewport.classList.toggle('is-static', paused);
    viewport.scrollLeft = paused ? offset : 0;
  }
  setPaused(reduced.matches);
  reduced.addEventListener('change', () => setPaused(reduced.matches));
  motion.addEventListener('click', () => setPaused(!motion.classList.contains('is-paused')));
  list.addEventListener('focusin', event => {
    if (!event.target.matches(':focus-visible')) return;
    setPaused(true);
    event.target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });

  const watch = document.querySelector('.watch');
  watch.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const frame = document.createElement('iframe');
    frame.title = 'How to use CLC Verses';
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; web-share';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = 'https://www.youtube-nocookie.com/embed/kFVUiHfwEnk?autoplay=1';
    watch.replaceWith(frame);
    frame.focus();
  });
})();

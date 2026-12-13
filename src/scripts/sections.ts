// The same reading marker drives the month index and the article outline.
export function trackSections(selector: string) {
  const links = [...document.querySelectorAll<HTMLAnchorElement>(selector)];
  const targets = links.map(link => document.getElementById(decodeURIComponent(link.hash.slice(1))));
  let current = -1;
  let pending = false;

  function measure() {
    pending = false;
    let next = 0;
    const top = Math.min(140, innerHeight * .2);
    for (let i = 0; i < targets.length; i++) {
      const target = targets[i];
      if (target && target.getBoundingClientRect().top <= top) next = i;
    }
    if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 1) next = targets.length - 1;
    if (current === next) return;
    links[current]?.removeAttribute('aria-current');
    links[next]?.setAttribute('aria-current', 'location');
    current = next;
    const link = links[next];
    if (!link) return;
    const panel = link.closest<HTMLElement>('[data-scroll-panel]');
    if (panel && panel.scrollHeight > panel.clientHeight) {
      panel.scrollTop = link.offsetTop - panel.clientHeight / 2;
    }
  }
  function schedule() {
    if (!pending) requestAnimationFrame(measure);
    pending = true;
  }
  if (links.length) {
    measure();
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    addEventListener('load', schedule);
  }
}

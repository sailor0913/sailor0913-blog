import { trackSections } from './sections';
import './copy-code';

const prose = document.querySelector<HTMLElement>('.article-body')!;
const percent = document.querySelector<HTMLElement>('#percentage')!;
const progress = document.querySelector<HTMLElement>('.progress')!;
const shrink = document.querySelector<HTMLButtonElement>('#shrink')!;
const grow = document.querySelector<HTMLButtonElement>('#grow')!;
const outline = document.querySelector<HTMLDetailsElement>('#outline');
const small = matchMedia('(max-width: 980px)');
let size = 0;
let scheduled = false;

function readProgress() {
  scheduled = false;
  const { y, height } = prose.getBoundingClientRect();
  const ratio = Math.max(0, Math.min(1, -y / Math.max(1, height - innerHeight)));
  const result = Math.round(ratio * 100) + '%';
  if (percent.textContent !== result) percent.textContent = result;
  progress.style.transform = `scaleX(${ratio})`;
}

function schedule() {
  if (!scheduled) requestAnimationFrame(readProgress);
  scheduled = true;
}

function updateSize(delta: number) {
  size = Math.max(-2, Math.min(4, size + delta));
  prose.style.setProperty('--size-adjust', size + 'px');
  shrink.disabled = size <= -2;
  grow.disabled = size >= 4;
  try { localStorage.setItem('reader-size', String(size)); } catch {}
}

try { size = Number(localStorage.getItem('reader-size')) || 0; } catch {}
updateSize(0);
shrink.addEventListener('click', () => updateSize(-1));
grow.addEventListener('click', () => updateSize(1));

if (outline) {
  const sync = () => { outline.open = !small.matches; };
  sync();
  small.addEventListener('change', sync);
  document.addEventListener('click', event => {
    const target = event.target as HTMLElement;
    if (small.matches && (!outline.contains(target) || target.closest('a'))) outline.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && small.matches && outline.open) {
      outline.open = false;
      outline.querySelector('summary')?.focus();
    }
  });
  trackSections('#outline nav a');
}

addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', schedule);
new ResizeObserver(schedule).observe(prose);
schedule();

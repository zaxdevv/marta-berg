'use strict';

const viewer = document.querySelector('.viewer');
const stage = viewer.querySelector('.viewer__stage');
const photo = viewer.querySelector('.viewer__img');
const credit = viewer.querySelector('.viewer__credit');
const series = new Map([...document.querySelectorAll('.series')].map(section => [section, [...section.querySelectorAll('[data-full]')]]));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let frames;
let current;
let fromCover;
let swipe;
let animation;

function show(index) {
  current = (index + frames.length) % frames.length;
  const link = frames[current];
  const image = link.querySelector('img');
  const label = link.closest('.frame');
  photo.src = link.href;
  photo.alt = image.alt;
  viewer.querySelector('.viewer__cap').textContent = ['.label__name', '.label__place'].map(selector => label.querySelector(selector).textContent).join(' · ');
  credit.replaceChildren(...[...label.querySelector('.label__credit').childNodes].map(node => node.cloneNode(true)));
  viewer.querySelector('.viewer__count').textContent = `${String(current + 1).padStart(2, '0')} / ${String(frames.length).padStart(2, '0')}`;
  animation?.cancel();
  if (!reducedMotion.matches) animation = photo.animate([{ opacity: .48 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' });
}

function open(section, index, cover) {
  frames = series.get(section);
  fromCover = cover;
  viewer.querySelector('.viewer__title').textContent = section.querySelector('.series__title').textContent;
  show(index);
  viewer.showModal();
}

for (const [section, links] of series) {
  for (const [index, link] of links.entries()) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      open(section, index, false);
    });
  }
}
const cover = document.querySelector('[data-open-series]');
cover.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  open(document.querySelector(cover.hash), 0, true);
});
viewer.querySelector('.viewer__close').addEventListener('click', () => viewer.close());
viewer.querySelector('.viewer__prev').addEventListener('click', () => show(current - 1));
viewer.querySelector('.viewer__next').addEventListener('click', () => show(current + 1));
viewer.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  show(current + (event.key === 'ArrowRight' ? 1 : -1));
});
stage.addEventListener('pointerdown', event => {
  if (event.pointerType === 'mouse' || !event.isPrimary) return;
  swipe = { id: event.pointerId, x: event.clientX, y: event.clientY };
  stage.setPointerCapture(event.pointerId);
});
stage.addEventListener('pointercancel', () => { swipe = undefined; });
stage.addEventListener('pointerup', event => {
  if (event.pointerId !== swipe?.id) return;
  const dx = event.clientX - swipe.x;
  const dy = event.clientY - swipe.y;
  swipe = undefined;
  if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.4) show(current + (dx < 0 ? 1 : -1));
});
viewer.addEventListener('close', () => {
  const link = fromCover && current === 0 ? cover : frames[current];
  link.focus({ preventScroll: true });
  link.scrollIntoView({ block: 'center', behavior: 'instant' });
});

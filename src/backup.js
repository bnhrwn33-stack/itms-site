import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import file from '@phosphor-icons/core/bold/file-text-bold.svg?raw';
import lock from '@phosphor-icons/core/bold/lock-simple-bold.svg?raw';

/* The same damage hits two offices. Sync copies it to the cloud;
   the backup stays clean, the clock turns back and the files return.
   The scroll drives the whole story, forwards and backwards. */

export function backup($, $$, anim) {
  const duo = $('#duo');
  const [pcA, cloud, pcB] = $$('.tiles', duo).map(s => {
    s.innerHTML = `<div class="t">${file}${lock}</div>`.repeat(4);
    return [...s.children];
  });
  const mark = (tiles, on) => tiles.forEach(t => t.classList.toggle('lock', on));

  if (!anim) return mark(pcA, true), mark(cloud, true);

  /* the words slide in, the panes close in from both sides */
  const head = $$('#cloud h2, #cloud .sub, #cloud .big');
  gsap.from(head, { x: 90, autoAlpha: 0, stagger: .25, ease: 'power2.out', scrollTrigger: { trigger: head[0], start: 'top 95%', end: 'top 55%', scrub: .5 } });
  gsap.matchMedia().add({ wide: '(min-width:821px)', narrow: '(max-width:820px)' }, ({ conditions: { wide } }) => {
    $$('.pane', duo).forEach((p, i) => gsap.from(p, {
      x: (i ? -1 : 1) * (wide ? 160 : 50), rotation: (i ? -1 : 1) * (wide ? 4 : 2), autoAlpha: 0, ease: 'power2.out',
      scrollTrigger: { trigger: p, start: 'top 98%', end: 'top 62%', scrub: .5 },
    }));
  });
  gsap.from('#cloud .act', { y: 60, autoAlpha: 0, ease: 'power2.out', scrollTrigger: { trigger: '#cloud .act', start: 'top 100%', end: 'top 80%', scrub: .5 } });

  const [bad, good] = $$('.state', duo), [dotA, dotB] = $$('.link-line b', duo), hand = $('.hand', duo);
  const travel = dot => dot.parentElement.clientWidth - dot.offsetWidth;
  const pop = tiles => gsap.fromTo(tiles, { scale: .7 }, { scale: 1, duration: .5, stagger: .06, ease: 'back.out(2.5)', overwrite: true });
  const show = { autoAlpha: 1, y: 0, duration: .4, ease: 'power2.out' };
  gsap.set([bad, good], { autoAlpha: 0, y: 10 });

  /* locked tiles follow the playhead, so scrolling back undoes them */
  const span = [[pcA, .3, 9], [pcB, .3, 3.6], [cloud, 1.7, 9]];
  const state = [false, false, false];
  const paint = t => span.forEach(([tiles, from, till], i) => {
    const on = t >= from && t < till;
    if (on === state[i]) return;
    state[i] = on;
    mark(tiles, on);
    pop(tiles);
  });

  gsap.timeline({
    defaults: { ease: 'none' },
    onUpdate() { paint(this.time()); },
    scrollTrigger: { trigger: duo, start: 'top 72%', end: 'center 42%', scrub: .6, invalidateOnRefresh: true },
  })
    .set(dotA, { autoAlpha: 1 }, 1)
    .fromTo(dotA, { x: 0 }, { x: () => -travel(dotA), duration: .7 }, 1)
    .set(dotA, { autoAlpha: 0 }, 1.7)
    .to(bad, show, 1.8)
    .to(hand, { rotation: -720, duration: 1.1 }, 1.9)
    .set(dotB, { autoAlpha: 1 }, 2.9)
    .fromTo(dotB, { x: 0 }, { x: () => travel(dotB), duration: .7 }, 2.9)
    .set(dotB, { autoAlpha: 0 }, 3.6)
    .to(good, show, 3.7)
    .to({}, { duration: .3 }, 4.1);
}

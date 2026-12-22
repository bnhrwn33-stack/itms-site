import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import file from '@phosphor-icons/core/bold/file-text-bold.svg?raw';
import broken from '@phosphor-icons/core/bold/file-x-bold.svg?raw';

/* The same damage hits two computers. Sync copies it to the cloud. The backup
   keeps separate copies: the damage bounces off, time turns back, the file returns.
   The scroll drives the whole story, forwards and backwards. */

export function backup($, $$, anim) {
  const duo = $('#duo');
  const [pcA, cloud, pcB] = $$('.t', duo).map(t => { t.innerHTML = file + broken; return t; });
  const mark = (t, on) => t.classList.toggle('hurt', on);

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

  const [bad, good] = $$('.state', duo), [dotA, dotB] = $$('.link-line b', duo);
  const [, turn] = $$('.link-line i', duo), copies = $$('.copies .puff', duo), safe = $('.copies', duo);
  const travel = dot => dot.parentElement.clientWidth - dot.offsetWidth;
  const show = { autoAlpha: 1, y: 0, duration: .4, ease: 'power2.out' };
  const BLUE = '#3f97ea', RED = '#e0101b', GOLD = '#ffc94d';
  gsap.set([bad, good], { autoAlpha: 0, y: 10 });

  /* damaged files follow the playhead, so scrolling back undoes them */
  const span = [[pcA, 1.2, 9], [pcB, 1.2, 4.1], [cloud, 2.1, 9]];
  const state = [false, false, false];
  const paint = t => span.forEach(([tile, from, till], i) => {
    const on = t >= from && t < till;
    if (on === state[i]) return;
    state[i] = on;
    mark(tile, on);
    gsap.fromTo(tile, { scale: .7 }, { scale: 1, duration: .5, ease: 'back.out(2.5)', overwrite: true });
  });

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    onUpdate() { paint(this.time()); },
    scrollTrigger: { trigger: duo, start: 'top 78%', end: 'center 42%', scrub: .6, invalidateOnRefresh: true },
  });
  /* one trip along the line: 0 is the computer, 1 is the cloud */
  const trip = (dot, color, a, b, at, duration = .7) => tl
    .set(dot, { autoAlpha: 1, backgroundColor: color }, at)
    .fromTo(dot, { x: () => -travel(dot) * a }, { x: () => -travel(dot) * b, duration, immediateRender: false }, at)
    .set(dot, { autoAlpha: 0 }, at + duration);

  /* a normal day: the file goes up, the backup stacks another copy */
  trip(dotA, BLUE, 0, 1, .2);
  trip(dotB, GOLD, 0, 1, .2);
  tl.from([copies[1], copies[0]], { xPercent: 0, yPercent: 0, x: 0, y: 0, duration: .4, stagger: .12, ease: 'back.out(2)' }, .8);
  /* damage: sync lets it through, the backup throws it back */
  trip(dotA, RED, 0, 1, 1.4);
  trip(dotB, RED, 0, 1, 1.4, .6);
  trip(dotB, RED, 1, .25, 2, .4);
  tl.to(safe, { x: -7, duration: .1, repeat: 1, yoyo: true }, 2)
    .to(bad, show, 2.2)
    /* time turns back and the file comes home */
    .to('.rewind svg', { rotation: -360, duration: 1, ease: 'power2.inOut' }, 2.5)
    .to(turn, { rotation: 180, duration: .4, ease: 'power2.inOut' }, 3);
  trip(dotB, GOLD, 1, 0, 3.4);
  tl.to(good, show, 4.2).to({}, { duration: .3 }, 4.6);
}

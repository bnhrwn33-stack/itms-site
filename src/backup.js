import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import file from '@phosphor-icons/core/bold/file-text-bold.svg?raw';
import lock from '@phosphor-icons/core/bold/lock-simple-bold.svg?raw';

/* The same damage hits two offices. Sync copies it to the cloud;
   the backup stays clean, the clock turns back and the files return. */

export function backup($, $$, anim) {
  const duo = $('#duo');
  const [pcA, cloud, pcB] = $$('.tiles', duo).map(s => {
    s.innerHTML = `<div class="t">${file}${lock}</div>`.repeat(4);
    return [...s.children];
  });
  const mark = (tiles, on) => tiles.forEach(t => t.classList.toggle('lock', on));

  if (!anim) return mark(pcA, true), mark(cloud, true);

  const [bad, good] = $$('.state', duo), [dotA, dotB] = $$('.link-line b', duo), hand = $('.hand', duo);
  const travel = dot => dot.parentElement.clientWidth - dot.offsetWidth;
  const hit = (tiles, on) => () => { mark(tiles, on); gsap.fromTo(tiles, { scale: .7 }, { scale: 1, duration: .5, stagger: .06, ease: 'back.out(2.5)' }); };
  const from = { autoAlpha: 0, y: 10 }, to = { autoAlpha: 1, y: 0, duration: .5, ease: 'expo.out' };
  gsap.set([bad, good], { autoAlpha: 0 });

  const tl = gsap.timeline({ paused: true })
    .call(() => { hit(pcA, true)(); hit(pcB, true)(); }, null, .3)
    .fromTo(dotA, { x: 0, autoAlpha: 1 }, { x: () => -travel(dotA), duration: .7, ease: 'power1.inOut', immediateRender: false }, 1)
    .set(dotA, { autoAlpha: 0 })
    .call(hit(cloud, true), null, 1.7)
    .fromTo(bad, from, { ...to }, 1.8)
    .to(hand, { rotation: -720, duration: 1.1, ease: 'power2.inOut' }, 1.9)
    .fromTo(dotB, { x: 0, autoAlpha: 1 }, { x: () => travel(dotB), duration: .7, ease: 'power1.inOut', immediateRender: false }, 2.9)
    .set(dotB, { autoAlpha: 0 })
    .call(hit(pcB, false), null, 3.6)
    .fromTo(good, from, { ...to }, 3.7);
  ScrollTrigger.create({ trigger: duo, start: 'top 60%', once: true, onEnter: () => tl.play() });
}

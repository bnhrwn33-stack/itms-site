import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import file from '@phosphor-icons/core/bold/file-text-bold.svg?raw';
import lock from '@phosphor-icons/core/bold/lock-simple-bold.svg?raw';

/* The same damage hits two offices. Sync copies it to the cloud;
   the backup stays clean, the clock turns back and the files return. */

const SAY = {
  lock: ['הקבצים ננעלו גם בענן', 'הכול חזר לגרסה של אתמול'],
  gone: ['הקובץ נמחק גם בענן', 'הקובץ חזר מהגיבוי של אתמול'],
};

export function backup($, $$, anim) {
  const duo = $('#duo'), buttons = $$('#hit button');
  const sets = $$('.tiles', duo).map(s => {
    s.innerHTML = `<div class="t">${file}${lock}</div>`.repeat(4);
    return [...s.children];
  });
  const [pcA, cloud, pcB] = sets;
  const [bad, good] = $$('.state', duo), [dotA, dotB] = $$('.link-line b', duo), hand = $('.hand', duo);

  const mark = (tiles, kind) => tiles.forEach((t, i) => {
    t.classList.toggle('lock', kind === 'lock');
    t.classList.toggle('gone', kind === 'gone' && i === 1);
  });
  const pop = (tiles, kind) => gsap.fromTo(kind === 'gone' ? tiles[1] : tiles, { scale: .7 }, { scale: 1, duration: .5, stagger: .06, ease: 'back.out(2.5)' });
  const travel = dot => dot.parentElement.clientWidth - dot.offsetWidth;

  let tl;
  function finish(kind) {
    mark(pcA, kind); mark(cloud, kind); mark(pcB);
  }
  function play(kind) {
    tl?.kill();
    [bad, good].forEach((s, i) => { $('span', s).textContent = SAY[kind][i]; });
    if (!anim) return finish(kind);
    sets.forEach(s => mark(s));
    gsap.set([bad, good, dotA, dotB], { autoAlpha: 0 });
    gsap.set(hand, { rotation: 0 });
    const hit = (s, k) => () => { mark(s, k); pop(s, kind); };
    tl = gsap.timeline()
      .call(() => { hit(pcA, kind)(); hit(pcB, kind)(); }, null, .5)
      .fromTo(dotA, { x: 0, autoAlpha: 1 }, { x: () => -travel(dotA), duration: .7, ease: 'power1.inOut', immediateRender: false }, 1.2)
      .set(dotA, { autoAlpha: 0 })
      .call(hit(cloud, kind), null, 1.9)
      .fromTo(bad, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .5, ease: 'expo.out' }, 2)
      .to(hand, { rotation: -720, duration: 1.1, ease: 'power2.inOut' }, 2.1)
      .fromTo(dotB, { x: 0, autoAlpha: 1 }, { x: () => travel(dotB), duration: .7, ease: 'power1.inOut', immediateRender: false }, 3.1)
      .set(dotB, { autoAlpha: 0 })
      .call(hit(pcB), null, 3.8)
      .fromTo(good, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .5, ease: 'expo.out' }, 3.9);
  }

  buttons.forEach(b => b.addEventListener('click', () => {
    buttons.forEach(o => o.setAttribute('aria-pressed', o === b));
    [bad, good].forEach(s => s.setAttribute('aria-live', 'polite'));
    play(b.dataset.hit);
  }));

  if (!anim) return finish('lock');
  gsap.set([bad, good], { autoAlpha: 0 });
  let touched = false;
  buttons.forEach(b => b.addEventListener('click', () => { touched = true; }));
  ScrollTrigger.create({ trigger: duo, start: 'top 60%', once: true, onEnter: () => touched || play('lock') });
  gsap.from('#days i', { backgroundSize: '0% 100%', duration: 1.3, stagger: .14, ease: 'expo.out', scrollTrigger: { trigger: '#days', start: 'top 80%' } });
}

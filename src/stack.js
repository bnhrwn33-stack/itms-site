import { ScrollTrigger } from 'gsap/ScrollTrigger';

/* Four layers of an IT setup drop onto each other, lock together,
   then open up flat into the ITMS mark: three blue tiles and a red one. */

const clamp = v => Math.min(1, Math.max(0, v));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const out = t => 1 - (1 - t) ** 3;
const inOut = t => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const mix = (a, b, t) => a + (b - a) * t;

export function stack($, $$) {
  const root = $('.stack'), stage = $('.stage', root), plates = $$('.plate', root), steps = $$('.steps li', root);
  const cards = $$('.mark article', root), text = $('.stack-txt', root);
  const N = 7, THICK = plates[0].offsetWidth / 68;
  plates.forEach(p => {
    $$('span', p).forEach((s, i) => { s.style.transform = `translateZ(${i * THICK}px)`; });
    $('.top', p).style.transform = `translateZ(${(N - 1) * THICK}px)`;
  });
  steps[0].classList.add('hot');

  /* plate order is hardware, sharing, backup, security; cards are sharing, backup, hardware, security */
  const cardOf = [2, 0, 1, 3];
  let m;
  function measure() {
    const W = stage.clientWidth, H = stage.clientHeight, wide = innerWidth > 820, S = plates[0].offsetWidth;
    const goal = plates.map((_, i) => {
      const c = cards[cardOf[i]];
      if (wide) {
        const box = c.parentElement;
        return { x: box.offsetLeft + c.offsetLeft + c.offsetWidth / 2 - W / 2, y: box.offsetTop + c.offsetTop + c.offsetHeight / 2 - H / 2, s: c.offsetHeight / S };
      }
      const s = Math.min(W * .84, H * .345) / (S * 2.07), o = S * s * .535;
      return { x: i === 0 || i === 1 ? o : -o, y: -H * .2 + (i === 0 || i === 3 ? o : -o), s };
    });
    m = { W, H, S, wide, goal, x: wide ? -W * .235 : 0, y: wide ? H * .22 : -H * .125 };
  }

  const start = [.03, .15, .27, .39], land = .1;
  function render(p) {
    const squash = inOut(seg(p, .53, .61)), morph = seg(p, .63, .86);
    const gap = mix(m.S * (m.wide ? .36 : .23), N * THICK, squash);
    plates.forEach((el, i) => {
      const drop = out(seg(p, start[i], start[i] + land));
      const t = inOut(clamp(morph * 1.35 - i * .115));
      const g = m.goal[i];
      const z = i * gap * (1 - t) + (1 - t) * (1 - drop) * m.H * 1.1 + i * .5;
      const bounce = Math.sin(seg(p, .6, .64) * Math.PI) * 10;
      el.style.transform = `translate3d(${mix(m.x, g.x, t)}px,${mix(m.y, g.y, t) + bounce}px,0) rotateX(${mix(57, 0, t)}deg) rotateZ(${mix(-45 + p * 14, 0, t)}deg) translateZ(${z}px) scale(${mix(1, g.s, t)})`;
      el.style.opacity = seg(p, start[i], start[i] + .02) * (m.wide ? 1 - seg(p, .87, .91) : 1);
    });
    steps.forEach((s, i) => {
      const next = i < 3 ? start[i + 1] + .02 : .53;
      s.classList.toggle('on', p >= start[i] + .02 && p < next);
      s.classList.toggle('done', p >= next);
    });
    if (m.wide) {
      const leave = seg(p, .62, .7);
      text.style.opacity = 1 - leave;
      text.style.transform = `translateX(${leave * 60}px)`;
      text.style.visibility = leave === 1 ? 'hidden' : 'visible';
      cards.forEach((c, i) => {
        const o = seg(p, .84, .88), w = inOut(seg(p, .85, .95));
        const side = Math.max(0, (1 - c.offsetHeight / c.offsetWidth) * 50) * (1 - w);
        c.style.visibility = o > 0 ? 'visible' : 'hidden';
        c.style.opacity = o;
        c.style.clipPath = w < 1 ? `inset(0 ${side}% round ${mix(c.offsetHeight * .15, 52, w)}px)` : 'none';
        [...c.children].slice(1).forEach((t, k) => { t.style.opacity = seg(p, .9 + k * .015, .95 + k * .015); });
      });
    } else {
      text.style.cssText = '';
    }
  }

  measure();
  const st = ScrollTrigger.create({
    trigger: root, start: 'top top', end: 'bottom bottom',
    onRefresh: s => { measure(); render(s.progress); },
    onUpdate: s => render(s.progress),
  });
  measure();
  render(st.progress);
}

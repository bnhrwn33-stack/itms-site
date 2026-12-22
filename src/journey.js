import { gsap } from 'gsap';

/* One red tile leaves the logo on the illustrated monitor, falls, shatters the
   headline, spreads a fault across a field of tiles, then turns into the portrait. */

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const mix = (a, b, t) => a + (b - a) * t;
const PALE = [196, 227, 250], RED = [224, 16, 27], BLUE = [8, 83, 150];

export function journey($, $$) {
  const root = $('.journey'), stage = $('.stage', root), hero = $('.hero', root);
  const iso = $('#iso'), tv = $('#tv'), layers = $$('.ly'), edges = $$('.tv-edge');
  const calls = $$('.call'), abt = $('.abt');
  const W = () => stage.clientWidth, H = () => stage.clientHeight;
  const wide = () => innerWidth > 820;

  /* where the tile works: left column on desktop, upper half on phones */
  const cx = () => (wide() ? -W() * .235 : 0);
  const cy = () => (wide() ? 37 : -H() * .5 + 76 + tv.offsetHeight / 2);

  /* the slab gets real thickness from stacked layers */
  gsap.set(tv, { transformPerspective: 1500 });
  const n = edges.length, step = 4;
  edges.forEach((e, i) => { e.style.transform = `translateZ(${(i - n / 2) * step}px)`; });
  $('.tv-photo').style.transform = `translateZ(${-(n / 2 + .5) * step}px) rotateY(180deg)`;

  const smash = $('#smash'), line = smash.textContent;
  smash.setAttribute('aria-label', line);
  smash.innerHTML = line.split(' ').map(w => `<span class="sw" aria-hidden="true">${w}</span>`).join(' ');
  const words = $$('.sw', smash);
  gsap.set(words, { opacity: 0, y: 60 });

  /* ---- intro: devices land on the network, then hover ---- */
  const floats = [];
  gsap.set(layers, { autoAlpha: 0 });
  const ready = Promise.all(layers.map(i => i.decode().catch(() => {})));
  Promise.race([ready, new Promise(r => setTimeout(r, 2500))]).then(() => layers.forEach((l, i) => {
    gsap.fromTo(l, { autoAlpha: 0, y: -130 }, {
      autoAlpha: 1, y: 0, duration: 1.1, delay: .15 + i * .09, ease: 'bounce.out',
      onComplete: () => floats.push(gsap.to(l, { y: -5 - 3 * l.dataset.d, duration: 2 + (i % 4) * .35, yoyo: true, repeat: -1, ease: 'sine.inOut' })),
    });
  }));
  if (matchMedia('(hover:hover) and (min-width:821px)').matches) {
    const to = layers.map(l => ({ d: +l.dataset.d, x: gsap.quickTo(l, 'x', { duration: .9, ease: 'power3' }) }));
    hero.addEventListener('pointermove', e => to.forEach(t => t.x((e.clientX / innerWidth - .5) * -16 * t.d)));
  }

  /* ---- scroll timeline, in units of 100 ---- */
  const f = { a: 0, infect: 0, heal: 0, amp: 0, mask: 0 };
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true,
      onUpdate: s => { const gone = s.progress > .15; if (gone !== hero.gone) { hero.gone = gone; floats.forEach(t => t.paused(gone)); hero.classList.toggle('idle', gone); } } },
  });

  // 1. the office lifts off, the red tile comes out of the monitor
  const monitor = () => {
    const w = iso.offsetWidth, h = iso.offsetHeight;
    const top = wide() ? H() * .53 - h / 2 : iso.offsetTop;
    return { x: iso.offsetLeft + w * .202 - W() / 2, y: top + h * .698 - H() / 2, s: w * .019 / tv.offsetWidth };
  };
  tl.to('.hero-copy', { y: () => -H() * .35, autoAlpha: 0, duration: 7, ease: 'power1.in' }, 1);
  layers.forEach((l, i) => tl.to(l, {
    yPercent: () => -(H() * 1.35) / l.offsetHeight * 100, rotation: (i % 2 ? 1 : -1) * (8 + i * 2),
    duration: 8, ease: 'power2.in',
  }, 1.5 + i * .45));
  tl.to('.iso-base,.wires', { autoAlpha: 0, duration: 4.5 }, 2.5);
  tl.to(iso, { scale: .86, duration: 11 }, 0);
  tl.set(hero, { visibility: 'hidden' }, 14.5);

  tl.set(tv, { visibility: 'visible' }, 2);
  tl.fromTo(tv,
    { x: () => monitor().x, y: () => monitor().y, scale: () => monitor().s, rotationX: 28, rotationY: 42, rotationZ: 0 },
    { x: 0, y: () => -H() * .27, scale: .27, rotationX: 52, rotationY: 0, rotationZ: 225, duration: 12, ease: 'power2.inOut', immediateRender: false }, 2);

  // 2. the sentence appears under it, and it drops through
  tl.set('.smash', { visibility: 'visible' }, 9);
  tl.fromTo(words, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 3, stagger: .3, ease: 'power2.out' }, 9.5);
  tl.to(tv, { y: () => -H() * .36, rotationZ: 215, duration: 4, ease: 'power1.out' }, 15);
  const hit = 21;
  tl.to(tv, { y: () => H() * .03, rotationZ: 360, rotationX: 0, duration: hit - 19, ease: 'power3.in' }, 19);
  words.forEach(w => {
    const dx = () => w.offsetLeft + w.offsetWidth / 2 - smash.offsetWidth / 2;
    const dy = () => w.offsetTop + w.offsetHeight / 2 - smash.offsetHeight / 2;
    const k = (Math.sin(w.textContent.length * 12.9 + words.indexOf(w) * 4.1) + 1) / 2;
    tl.to(w, {
      x: () => (Math.sign(dx()) || 1) * W() * (.35 + k * .45) + dx(), y: () => dy() * 3.2 + (k - .6) * H() * .7,
      rotation: () => (Math.sign(dx()) || 1) * (40 + k * 160), duration: 7 + k * 2, ease: 'power3.out',
    }, hit - .15);
    tl.to(w, { opacity: 0, duration: 3 }, hit + 3);
  });
  tl.set('.smash', { visibility: 'hidden' }, hit + 10);

  // 3. the impact starts a wave of faults through the field
  tl.to(f, { a: 1, duration: 4 }, hit - 1);
  tl.to(f, { amp: 1, duration: 1.5, ease: 'power2.out' }, hit);
  tl.to(tv, { x: cx, y: cy, scale: () => (wide() ? .3 : .34), duration: 7, ease: 'power2.inOut' }, hit + 2);
  tl.to(f, { mask: 1, duration: 6 }, hit + 3);
  tl.to(f, { infect: .34, duration: 12, ease: 'power1.out' }, hit);
  const at = [31, 42, 53];
  at.forEach((t, i) => {
    tl.fromTo(calls[i], { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 2.5, ease: 'power2.out' }, t);
    tl.to(calls[i], { autoAlpha: 0, y: -60, duration: 2.5, ease: 'power2.in' }, t + 8.5);
    tl.to(f, { infect: [.5, .76, 1.15][i], duration: 8, ease: 'power1.inOut' }, t);
    tl.to(tv, { rotationY: `+=${i % 2 ? -24 : 24}`, scale: () => (wide() ? .3 : .34) * (1 - .04 * (i + 1)), duration: 5, ease: 'sine.inOut' }, t);
  });

  // 4. "this is why I am here": a blue wave repairs everything, the tile turns over
  const fix = 62;
  tl.fromTo(calls[3], { autoAlpha: 0, scale: .8 }, { autoAlpha: 1, scale: 1, duration: 2.5, ease: 'back.out(1.6)' }, fix);
  tl.to(tv, { rotationY: 540, rotationX: 0, rotationZ: 360, scale: 1, duration: 9, ease: 'power3.inOut' }, fix - .5);
  tl.to(edges, { backgroundColor: 'rgba(6,56,106,0)', duration: 4 }, fix + 1);
  tl.fromTo(f, { heal: 0 }, { heal: 1.3, duration: 10, ease: 'power2.in', immediateRender: false }, fix + 1);
  tl.to(f, { amp: .25, duration: 8 }, fix + 5);
  tl.to(calls[3], { autoAlpha: 0, y: -60, duration: 2.5, ease: 'power2.in' }, fix + 11);

  // 5. the portrait introduces itself
  tl.to(f, { a: .3, duration: 6 }, fix + 10);
  tl.set(abt, { visibility: 'visible' }, fix + 13);
  tl.fromTo($$(':scope>:not(#about)', abt), { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 4, stagger: .8, ease: 'power2.out' }, fix + 13);
  tl.to({}, { duration: 1 }, 83);

  /* menu link lands on the finished portrait */
  const mark = $('#about');
  root.append(mark);
  const place = () => { mark.style.cssText = `position:absolute;top:${(root.offsetHeight - H()) * .99}px`; };
  place();
  addEventListener('resize', place);

  /* ---- the field of tiles ---- */
  const cv = $('#field'), g = cv.getContext('2d');
  let w = 0, h = 0, cells = [], far = 1, size = 46;
  function build() {
    const dpr = Math.min(devicePixelRatio || 1, 1.25);
    w = W(); h = H();
    cv.width = w * dpr; cv.height = h * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    size = wide() ? Math.max(44, w / 30) : 32;
    const ox = w / 2 + cx(), oy = h / 2 + cy();
    cells = [];
    for (let j = -Math.ceil(oy / size); oy + j * size < h + size; j++)
      for (let i = -Math.ceil(ox / size); ox + i * size < w + size; i++) {
        const x = ox + i * size, y = oy + j * size;
        const s = (Math.sin(i * 12.98 + j * 78.23) * 43758.5) % 1;
        /* quiet zone where the text sits */
        const m = wide() ? 1 - smooth((x / w - .38) / .13) : 1 - smooth((y / h - .4) / .09);
        cells.push({ x, y, n: s < 0 ? s + 1 : s, m });
      }
    far = wide() ? w * .5 : h * .52;
  }
  build();
  new ResizeObserver(() => { if (Math.abs(W() - w) > 1 || Math.abs(H() - h) > 120) build(); }).observe(stage);

  const shades = [];
  let clean = true, inView = true;
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; }).observe(stage);
  gsap.ticker.add(t => {
    if (!inView || (f.a < .01 && clean)) return;
    g.clearRect(0, 0, w, h);
    clean = f.a < .01;
    if (clean) return;
    const ox = w / 2 + gsap.getProperty(tv, 'x'), oy = h / 2 + gsap.getProperty(tv, 'y');
    const R = f.infect * far, B = f.heal * far;
    for (const c of cells) {
      const m = mix(1, c.m, f.mask);
      if (m < .01) continue;
      const d = Math.hypot(c.x - ox, c.y - oy);
      const ragged = (c.n - .5) * size * 3.2;
      const bad = smooth((R - d + ragged) / 60);
      const ok = f.heal > 0 ? smooth((B - d) / 70) : 0;
      const ripple = Math.sin(d * .021 - t * 2.6);
      const front = Math.exp(-(((f.heal > 0 ? B : R) - d) ** 2) / 5200);
      let k = .6 + .13 * ripple * f.amp + .24 * front * f.amp;
      k = mix(k, k * .82, bad * (1 - ok));
      const s = size * clamp(k, .15, .97);
      g.globalAlpha = f.a * m * mix(.9, 1, bad);
      const key = Math.round(bad * 16) * 17 + Math.round(ok * 16);
      g.fillStyle = shades[key] ||= `rgb(${[0, 1, 2].map(q => Math.round(mix(mix(PALE[q], RED[q], Math.round(bad * 16) / 16), BLUE[q], Math.round(ok * 16) / 16)))})`;
      g.beginPath();
      g.roundRect(c.x - s / 2, c.y - s / 2, s, s, s * .2);
      g.fill();
    }
    g.globalAlpha = 1;
  });
}

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { journey } from './journey.js';
import { stack } from './stack.js';
import { backup as backupDemo } from './backup.js';
import { contacts, guard, hasLink, mailLink, waLink } from './guard.js';
import phone from '@phosphor-icons/core/bold/phone-bold.svg?raw';
import cloud from '@phosphor-icons/core/bold/cloud-bold.svg?raw';
import shield from '@phosphor-icons/core/bold/shield-check-bold.svg?raw';
import chat from '@phosphor-icons/core/bold/chats-circle-bold.svg?raw';
import headset from '@phosphor-icons/core/bold/headset-bold.svg?raw';
import coins from '@phosphor-icons/core/bold/coins-bold.svg?raw';
import desktop from '@phosphor-icons/core/bold/desktop-tower-bold.svg?raw';
import linkedin from '@phosphor-icons/core/bold/linkedin-logo-bold.svg?raw';
import whatsapp from '@phosphor-icons/core/bold/whatsapp-logo-bold.svg?raw';
import mail from '@phosphor-icons/core/bold/envelope-simple-bold.svg?raw';
import share from '@phosphor-icons/core/bold/share-network-bold.svg?raw';
import backup from '@phosphor-icons/core/bold/cloud-arrow-up-bold.svg?raw';
import cpu from '@phosphor-icons/core/bold/cpu-bold.svg?raw';
import check from '@phosphor-icons/core/bold/check-bold.svg?raw';
import lock from '@phosphor-icons/core/bold/lock-simple-bold.svg?raw';
import trash from '@phosphor-icons/core/bold/trash-bold.svg?raw';
import sync from '@phosphor-icons/core/bold/arrows-left-right-bold.svg?raw';
import arrow from '@phosphor-icons/core/bold/arrow-left-bold.svg?raw';
import warn from '@phosphor-icons/core/bold/warning-bold.svg?raw';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
const icons = { phone, cloud, shield, chat, headset, coins, desktop, linkedin, whatsapp, mail, share, backup, cpu, check, lock, trash, sync, arrow, warn };
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
$$('[data-i]').forEach(e => { e.innerHTML = icons[e.dataset.i]; e.setAttribute('aria-hidden', 'true'); });

contacts($$);

/* studio credit: the phone button shows the number, the number opens WhatsApp */
const studioBtn = document.querySelector('#studioBtn'), studioTel = document.querySelector('#studioTel');
studioBtn.addEventListener('click', () => {
  studioTel.hidden = !studioTel.hidden;
  studioBtn.setAttribute('aria-expanded', String(!studioTel.hidden));
});

const anim = document.documentElement.classList.contains('anim');

/* nav background once the page leaves the very top */
const sentinel = document.createElement('div');
sentinel.style.cssText = 'position:absolute;top:0;height:40px;width:1px';
document.body.prepend(sentinel);
new IntersectionObserver(([e]) => $('#nav').classList.toggle('solid', !e.isIntersecting)).observe(sentinel);

/* ---------- services: the picture is the logo's four tiles, each flips to the next image ---------- */
const quad = $('#quad'), items = $$('.sv-item');
const pos = ['0% 0%', '100% 0%', '0% 100%', '100% 100%'];
quad.style.direction = 'ltr';
quad.innerHTML = pos.map(p => `<div class="q"><span style="background-position:${p}"></span><span style="background-position:${p}"></span></div>`).join('');
const qs = $$('.q', quad);
let turn = 0;
qs.forEach(q => { q.children[0].style.backgroundImage = `url(${items[0].dataset.img})`; });
function open(item) {
  if (item.classList.contains('on')) return;
  items.forEach(i => {
    const on = i === item;
    i.classList.toggle('on', on);
    $('button', i).setAttribute('aria-expanded', on);
  });
  turn++;
  qs.forEach((q, i) => {
    q.children[turn % 2].style.backgroundImage = `url(${item.dataset.img})`;
    gsap.to(q, { rotationY: turn * 180, duration: anim ? .8 : 0, delay: anim ? i * .06 : 0, ease: 'power3.inOut' });
  });
}
let pick = open;
items.forEach(i => $('button', i).addEventListener('click', () => pick(i)));
new IntersectionObserver((es, o) => {
  if (es[0].isIntersecting) { items.forEach(i => { new Image().src = i.dataset.img; }); o.disconnect(); }
}, { rootMargin: '900px' }).observe(quad.parentElement);

/* cloud backup: sync against backup, shown side by side */
backupDemo($, $$, anim);

/* ---------- form: opens a ready message, no server needed ---------- */
const form = $('#form'), person = guard(form, () => { $('#humanErr').textContent = ''; });
const valid = el => {
  const box = el.closest('.f'), link = el.matches('#name,#company,#msg') && hasLink(el.value);
  const bad = link || !el.validity.valid;
  box.classList.toggle('bad-f', bad);
  el.setAttribute('aria-invalid', bad);
  const s = $('small', box);
  s.textContent = !bad ? '' : link ? 'אי אפשר לשלוח קישורים בטופס' : el.type === 'checkbox' ? 'צריך לסמן כדי לשלוח' : el.validity.valueMissing ? 'צריך למלא את השדה הזה' : el.type === 'email' ? 'כתובת המייל לא נראית תקינה' : 'מספר הטלפון לא נראה תקין';
  return !bad;
};
const fields = $$('.f input, .f textarea', form);
fields.forEach(el => el.addEventListener('input', () => el.closest('.f').classList.contains('bad-f') && valid(el)));
form.addEventListener('submit', e => {
  e.preventDefault();
  const wrong = fields.filter(el => !valid(el));
  if (wrong.length) return wrong[0].focus();
  if (!person.held()) {
    $('#humanErr').textContent = 'צריך ללחוץ ולהחזיק שנייה כדי לשלוח';
    return $('#human').focus();
  }
  if (!person.clean()) {
    $('#note').textContent = 'השליחה נחסמה. נסו שוב בעוד כמה שניות, או התקשרו אלינו.';
    return;
  }
  const d = new FormData(form);
  const text = ['פונה דרך האתר', `שם: ${d.get('name')}`, d.get('company') && `חברה: ${d.get('company')}`, `מייל: ${d.get('email')}`, `טלפון: ${d.get('phone')}`, d.get('msg') && `\n${d.get('msg')}`].filter(Boolean).join('\n');
  if (e.submitter?.value === 'mail') location.href = mailLink('פנייה דרך האתר', text);
  else window.open(waLink(text), '_blank', 'noopener');
  $('#note').textContent = 'ההודעה מוכנה. נשאר רק ללחוץ על שליחה בחלון שנפתח.';
});

/* ---------- motion ---------- */
if (anim) {
  /* smooth, weighty scrolling that every scene is tied to */
  const lenis = new Lenis({ lerp: .1, anchors: { offset: 0 } });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  const h1 = $('h1'), title = h1.textContent;
  h1.setAttribute('aria-label', title);
  h1.innerHTML = title.split(' ').map(w => `<span class="w" aria-hidden="true"><span>${w}</span></span>`).join(' ');
  gsap.from('h1 .w>span', { yPercent: 110, duration: 1, stagger: .09, ease: 'expo.out' });
  gsap.from('.h-fade', { autoAlpha: 0, y: 24, duration: .9, stagger: .12, delay: .45, ease: 'expo.out' });

  journey($, $$);
  stack($, $$);

  /* services: the scroll walks through the six services */
  const sv = $('#services');
  gsap.matchMedia().add('(min-height:520px)', () => {
    const st = ScrollTrigger.create({
      trigger: sv, start: 'top top', end: 'bottom bottom',
      onUpdate: s => open(items[Math.min(items.length - 1, Math.floor(s.progress * items.length))]),
    });
    pick = i => lenis.scrollTo(st.start + (st.end - st.start) * (items.indexOf(i) + .5) / items.length);
    return () => { pick = open; };
  });
  gsap.from(quad, { scale: .72, rotation: -8, ease: 'power2.out', scrollTrigger: { trigger: sv, start: 'top 90%', end: 'top top', scrub: true } });

  $$('.rise').forEach(el => gsap.from(el, { autoAlpha: 0, y: 36, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));

  const b = $('#belief');
  b.innerHTML = b.textContent.split(' ').map(w => `<span class="bw">${w}</span>`).join(' ');
  gsap.fromTo('.bw', { opacity: .22 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: b, start: 'top 78%', end: 'bottom 45%', scrub: true } });

  gsap.fromTo('#magenPic', { clipPath: 'inset(12% 30% 12% 30% round 60px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '#magenPic', start: 'top 90%', end: 'top 12%', scrub: true } });
  gsap.fromTo('#magenPic img', { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '#magenPic', start: 'top 90%', end: 'bottom 60%', scrub: true } });

  /* the four tiles fly home and close the mark next to the form */
  const from = [[-260, -220, -160], [300, -260, 200], [-320, 160, 140], [240, 240, -220]];
  $$('#dock span').forEach((s, i) => gsap.from(s, {
    x: from[i][0], y: from[i][1], rotation: from[i][2], rotationY: 180, scale: .4, opacity: 0, ease: 'power2.out',
    scrollTrigger: { trigger: '#contact', start: 'top 85%', end: 'top 20%', scrub: true },
  }));

  document.fonts.ready.then(() => ScrollTrigger.refresh());
}

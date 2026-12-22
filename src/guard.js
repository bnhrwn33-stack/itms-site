/* Bot protection.
   Phone and email are decoded and put on the page only after a person presses and holds
   (mouse, finger, or Enter/Space) for a second. Page loads, scripts and plain clicks get nothing.
   One hold unlocks both the contact links and the form. The form also has a hidden trap field,
   a minimum time and a no-links rule. */
const HOLD = 1000;
const robot = navigator.webdriver === true;
const flip = s => [...atob(s)].reverse().join('');
const secret = {
  tel: () => flip('MDAwNjY3OTA1Mjc5'), // international format, reversed + base64
  studio: () => flip('NzY4MDgyMzg1Mjc5'),
  mail: () => flip('bGkub2Muc210aUBpcm8='),
};
const enc = encodeURIComponent;
export const waLink = text => `https://wa.me/${secret.tel()}?text=${enc(text)}`;
export const mailLink = (subject, body) => `mailto:${secret.mail()}?subject=${enc(subject)}&body=${enc(body)}`;

let human = false;
const waiting = [];
function unlock() {
  human = true;
  waiting.forEach(f => f());
}

/* press and hold on el; a short press only shows how it works */
function hold(el) {
  let timer = 0, swallow = false;
  const stop = () => { clearTimeout(timer); timer = 0; el.classList.remove('holding'); };
  const start = e => {
    if (human || robot || timer || !e.isTrusted) return;
    el.classList.remove('hint');
    el.classList.add('holding');
    timer = setTimeout(() => { stop(); swallow = true; unlock(); }, HOLD);
  };
  el.addEventListener('pointerdown', e => { swallow = false; if (e.button === 0) start(e); });
  el.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (!human || e.repeat) e.preventDefault();
    if (!e.repeat) { swallow = false; start(e); }
  });
  ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur'].forEach(t => el.addEventListener(t, stop));
  el.addEventListener('contextmenu', e => { if (!human || swallow) e.preventDefault(); });
  el.addEventListener('dragstart', e => { if (!human) e.preventDefault(); });
  el.addEventListener('click', e => {
    /* the release that ends the hold must not dial or open anything */
    if (swallow || !human) e.preventDefault();
    if (!human) el.classList.add('hint');
    swallow = false;
  });
}

/* fills every [data-c] link with its real address and visible text, once a person is here */
export function contacts($$) {
  const links = $$('[data-c]');
  links.forEach(hold);
  waiting.push(() => {
    const tel = secret.tel(), studio = secret.studio(), mail = secret.mail();
    const telText = `0${tel.slice(3, 5)}-${tel.slice(5)}`;
    const studioText = `0${studio.slice(3, 5)}-${studio.slice(5, 8)}-${studio.slice(8)}`;
    const kinds = {
      tel: [`tel:+${tel}`, telText, `חיוג ${telText}`],
      mail: [`mailto:${mail}`, mail],
      wa: [waLink('פונה דרך האתר')],
      studio: [`https://wa.me/${studio}`, studioText, `וואטסאפ ${studioText}`],
    };
    links.forEach(a => {
      const [href, text, label] = kinds[a.dataset.c];
      a.classList.remove('hint');
      a.removeAttribute('role');
      a.removeAttribute('tabindex');
      a.href = href;
      if (text) a.querySelector('[data-t]').textContent = text;
      if (label) a.setAttribute('aria-label', label); else a.removeAttribute('aria-label');
    });
  });
}

/* a plain domain name is fine (clients write about their own site), a link is not */
export const hasLink = s => /https?:|www\.|\[url|<\s*a\b|\b(?:bit\.ly|tinyurl\.com|t\.me|t\.co|goo\.gl|is\.gd|cutt\.ly|rb\.gy|wa\.me)\//i.test(s);

export function guard(form, onHuman) {
  const start = performance.now(), btn = form.querySelector('#human');
  hold(btn);
  waiting.push(() => {
    btn.classList.remove('hint');
    btn.classList.add('ok');
    btn.querySelector('span').textContent = 'אומת, אפשר לשלוח';
    onHuman();
  });
  return {
    held: () => human,
    clean: () => !form.elements.contact_ref.value && performance.now() - start > 3000,
  };
}

// Broken Hearts homepage preview (Chwispy Studio). anime.js v4.
import { animate, createTimeline, stagger, svg, utils, engine } from 'animejs';

const root = document.documentElement;
const stage = document.querySelector('[data-stage]');
const logo = stage.querySelector('.stage-logo');
const logoMarkup = logo.innerHTML;
const seal = document.querySelector('.seal');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

// ?slow=4 slows everything down for QA
const slow = parseFloat(new URLSearchParams(location.search).get('slow'));
if (slow > 0) { engine.speed = 1 / slow; }

let tl = null;
let loops = [];
let settled = true;

const revealTargets = () => document.querySelectorAll('[data-in], .tagline .ln > span, .seam');

/* ---------- Hero settle-in, run at the end of the intro ---------- */
function primeHero() {
  utils.set('[data-in="half-l"]', { translateX: '-6%', rotate: -3, opacity: 0 });
  utils.set('[data-in="half-r"]', { translateX: '6%', rotate: 3, opacity: 0 });
  utils.set('[data-in="word"]', { translateY: '112%' });
  utils.set('.tagline .ln > span', { translateY: '106%' });
  utils.set('[data-in="fade"]', { translateY: 12, opacity: 0 });
  utils.set('[data-in="cta"]', { scale: 0.92, opacity: 0 });
  utils.set('[data-in="idx"]', { translateY: 24, opacity: 0 });
  utils.set('.seam', { scaleY: 0 });
}

function settle() {
  if (settled) return;
  settled = true;
  tl?.cancel();
  loops.forEach(a => a.cancel());
  loops = [];
  revealTargets().forEach(el => el.removeAttribute('style'));
  logo.removeAttribute('style');
  stage.querySelectorAll('.stage-bg, .stage-flash, .stage-skip').forEach(el => el.removeAttribute('style'));
  root.classList.remove('intro');
  unbindSkip();
}

const onKey = e => { if (e.key === 'Escape') settle(); };
function bindSkip() {
  stage.addEventListener('click', settle);
  stage.addEventListener('wheel', settle, { passive: true });
  stage.addEventListener('touchmove', settle, { passive: true });
  addEventListener('keydown', onKey);
}
function unbindSkip() {
  stage.removeEventListener('click', settle);
  stage.removeEventListener('wheel', settle);
  stage.removeEventListener('touchmove', settle);
  removeEventListener('keydown', onKey);
}

const endPoint = (path, end) => { const p = path.getPointAtLength(end ? path.getTotalLength() : 0); return { x: p.x, y: p.y }; };
const angleOf = p => Math.atan2(p.y - 300, p.x - 300) * 180 / Math.PI;
const xy = ({ translateX, translateY }) => ({ translateX, translateY });

/* ---------- The tattoo machine intro ---------- */
function buildIntro() {
  logo.innerHTML = logoMarkup;
  const $ = s => logo.querySelector(s);
  const $$ = s => [...logo.querySelectorAll(s)];

  const machine = $('.mc');
  const lift = $('.mc-lift');
  const top = $('#mpTop'), bot = $('#mpBot'), heart = $('#mpHeart');
  const topA = endPoint(top, false), topB = endPoint(top, true);
  const botA = endPoint(bot, false), botB = endPoint(bot, true);
  const heartA = endPoint(heart, false);

  utils.set(machine, { translateX: topA.x, translateY: topA.y });
  utils.set(lift, { translateY: -460, opacity: 0 });
  utils.set($$('.lt-fill, .hf, .bolt-fill, .sep'), { opacity: 0 });
  utils.set($('.hf--l'), { translateX: 2.7 });
  utils.set($('.hf--r'), { translateX: -2.7 });

  const rings = svg.createDrawable($$('.ring'));
  const heartLine = svg.createDrawable($('.heart-line'));
  const crack = svg.createDrawable($('.crack'));
  const boltLines = svg.createDrawable($$('.bolt-line'));
  utils.set([...rings, ...heartLine, ...crack, ...boltLines], { draw: '0 0' });

  // the buzz: tiny high-frequency jitter plus a spinning rotor
  loops.push(
    animate($('.mc-buzz'), { translateX: [0, -1.1, 0.9, -0.6, 0], translateY: [0, 0.8, -0.9, 0.5, 0], duration: 70, ease: 'linear', loop: true }),
    animate($('.mc-rotor'), { rotate: 360, duration: 260, ease: 'linear', loop: true }),
  );

  tl = createTimeline({ autoplay: false, onComplete: settle });

  tl.add(lift, { translateY: 0, opacity: [{ to: 1, duration: 120 }], duration: 380, ease: 'outBack(1.4)' }, 0)
    .add(rings, { draw: ['0 0', '0 1'], duration: 1100, ease: 'inOutQuad', delay: stagger(90) }, 60);

  // top lettering
  const t1 = 380, t2 = 1180;
  tl.add(machine, { ...xy(svg.createMotionPath(top)), duration: t2 - t1, ease: 'linear' }, t1);
  inkLetters($$('.lt--top'), angleOf(topA), angleOf(topB), t1, t2);
  tl.add(lift, { translateY: [0, -26, 0], duration: 120, ease: 'inOutSine' }, t2)
    .add(machine, { translateX: botA.x, translateY: botA.y, duration: 120, ease: 'inOutSine' }, t2);

  // bottom lettering
  const b1 = 1300, b2 = 2040;
  tl.add(machine, { ...xy(svg.createMotionPath(bot)), duration: b2 - b1, ease: 'linear' }, b1);
  inkLetters($$('.lt--bot'), angleOf(botA), angleOf(botB), b1, b2);
  tl.add($$('.sep'), { opacity: 1, duration: 160, delay: stagger(700) }, 1000);
  tl.add(lift, { translateY: [0, -30, 0], duration: 120, ease: 'inOutSine' }, b2)
    .add(machine, { translateX: heartA.x, translateY: heartA.y, duration: 120, ease: 'inOutSine' }, b2);

  // the heart, then the bolts strike and it cracks
  const h1 = 2160, h2 = 2640;
  tl.add(machine, { ...xy(svg.createMotionPath(heart)), duration: h2 - h1, ease: 'inOutSine' }, h1)
    .add(heartLine, { draw: ['0 0', '0 1'], duration: h2 - h1, ease: 'inOutSine' }, h1)
    .add($$('.hf'), { opacity: 1, duration: 160, ease: 'linear' }, 2560)
    .add(heartLine, { opacity: 0, duration: 200 }, 2640)
    .add(boltLines, { draw: ['0 0', '0 1'], duration: 90, ease: 'linear', delay: stagger(60) }, 2640)
    .add($$('.bolt'), { scale: [1.32, 1], duration: 420, ease: 'outElastic(1, .5)', delay: stagger(60) }, 2640)
    .add($$('.bolt-fill'), { opacity: [0, 1], duration: 60, delay: stagger(60) }, 2700)
    .add(crack, { draw: ['0 0', '0 1'], duration: 110, ease: 'outQuad' }, 2760)
    .add($$('.hf'), { translateX: 0, duration: 520, ease: 'outElastic(1, .45)' }, 2800)
    .add(stage.querySelector('.stage-flash'), { opacity: [0, 0.55, 0], duration: 420, ease: 'outQuad' }, 2770)
    .add($('.crack'), { opacity: 0, duration: 420, ease: 'inQuad' }, 2950)
    .add($$('.bolt-line'), { opacity: 0, duration: 200 }, 2900);

  // machine lifts away
  tl.add(lift, { translateY: -560, rotate: -14, opacity: { to: 0, delay: 200, duration: 140 }, duration: 340, ease: 'inQuad' }, 2780)
    .call(() => loops.forEach(a => a.pause()), 3130)
    .add(stage.querySelector('.stage-skip'), { opacity: 0, duration: 200 }, 2800);

  // logo flies into the seal spot, hero settles in
  tl.call(primeHero, 3000);
  tl.call(() => {
    const a = logo.getBoundingClientRect(), b = seal.getBoundingClientRect();
    animate(logo, { translateX: b.left - a.left, translateY: b.top - a.top, scale: b.width / a.width, duration: 620, ease: 'inOutExpo' });
  }, 3050);
  tl.add(stage.querySelector('.stage-bg'), { opacity: 0, duration: 520, ease: 'inQuad' }, 3150);

  tl.add('[data-in="half-l"], [data-in="half-r"]', { translateX: 0, rotate: 0, opacity: 1, duration: 1000, ease: 'outExpo' }, 3150)
    .add('.seam', { scaleY: [0, 1], duration: 620, ease: 'inOutQuart' }, 3200)
    .add('[data-in="word"]', { translateY: 0, duration: 780, ease: 'outExpo', delay: stagger(90) }, 3240)
    .add('.tagline .ln > span', { translateY: 0, duration: 700, ease: 'outExpo', delay: stagger(80) }, 3300)
    .add('[data-in="fade"]', { translateY: 0, opacity: 1, duration: 600, ease: 'outQuart', delay: stagger(60) }, 3400)
    .add('[data-in="cta"]', { scale: 1, opacity: 1, duration: 520, ease: 'outBack(2)', delay: stagger(70) }, 3460)
    .add('[data-in="idx"]', { translateY: 0, opacity: 1, duration: 640, ease: 'outExpo', delay: stagger(70) }, 3500)
    .call(() => {}, 4000);

  // each letter inks in when the machine passes its angle on the ring
  function inkLetters(groups, fromDeg, toDeg, start, end) {
    groups.forEach(g => {
      const deg = +g.dataset.deg;
      const p = Math.min(1, Math.max(0, (deg - fromDeg) / (toDeg - fromDeg)));
      const at = start + p * (end - start);
      const line = svg.createDrawable(g.querySelector('.lt-line'));
      utils.set(line, { draw: '0 0' });
      tl.add(line, { draw: ['0 0', '0 1'], duration: 260, ease: 'linear' }, Math.max(0, at - 130))
        .add(g.querySelector('.lt-fill'), { opacity: 1, duration: 200, ease: 'outQuad' }, at + 60)
        .add(g.querySelector('.lt-line'), { opacity: 0, duration: 260 }, at + 160);
    });
  }
}

function playIntro() {
  settled = false;
  root.classList.add('intro');
  buildIntro();
  bindSkip();
  tl.play();
}

if (root.classList.contains('intro')) {
  const go = () => requestAnimationFrame(playIntro);
  document.fonts?.ready ? document.fonts.ready.then(go) : go();
}

document.querySelector('[data-replay]').addEventListener('click', () => {
  if (reduced.matches) return;
  settle();
  scrollTo({ top: 0, behavior: 'instant' });
  playIntro();
});

/* ---------- Marquee: steady loop that leans into scroll speed ---------- */
const track = document.querySelector('[data-mq]');
if (track && !reduced.matches) {
  const mq = animate(track, { translateX: ['0%', '-50%'], duration: 32000, ease: 'linear', loop: true });
  let lastY = scrollY, boost = 0, raf = 0;
  const tick = () => {
    boost *= 0.92;
    mq.speed = 1 + boost;
    raf = Math.abs(boost) > 0.01 ? requestAnimationFrame(tick) : 0;
  };
  addEventListener('scroll', () => {
    const dy = scrollY - lastY; lastY = scrollY;
    boost = Math.max(-0.9, Math.min(5, boost + dy * 0.02));
    if (!raf) raf = requestAnimationFrame(tick);
  }, { passive: true });
}

/* ---------- Style index peek: a placeholder frame trails the cursor ---------- */
const peek = document.querySelector('.peek');
const peekLabel = peek.querySelector('[data-peek-label]');
if (finePointer.matches && !reduced.matches) {
  const h = () => peek.offsetHeight;
  utils.set(peek, { scale: 0.85 });
  document.querySelectorAll('[data-peek]').forEach(item => {
    item.addEventListener('pointerenter', e => {
      peekLabel.textContent = item.dataset.peek;
      utils.set(peek, { translateX: e.clientX + 24, translateY: e.clientY - h() - 24 });
      animate(peek, { opacity: 1, scale: 1, rotate: utils.random(-4, 4), duration: 380, ease: 'outBack(1.6)' });
    });
    item.addEventListener('pointermove', e => {
      animate(peek, { translateX: e.clientX + 24, translateY: Math.max(12, e.clientY - h() - 24), duration: 450, ease: 'outQuart', composition: 'replace' });
    });
    item.addEventListener('pointerleave', () => {
      animate(peek, { opacity: 0, scale: 0.85, duration: 220, ease: 'inQuad' });
    });
  });
}

/* ---------- Ink splat on click (desktop) ---------- */
const splatShape = () => {
  const r = (a, b) => a + Math.random() * (b - a);
  let out = `<circle cx="23" cy="23" r="${r(5.5, 7.5).toFixed(1)}"/>`;
  const n = Math.round(r(6, 10));
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + r(-0.3, 0.3), d = r(8, 20);
    out += `<circle cx="${(23 + Math.cos(a) * d).toFixed(1)}" cy="${(23 + Math.sin(a) * d).toFixed(1)}" r="${r(0.8, 2.8).toFixed(1)}"/>`;
  }
  return out;
};
document.addEventListener('pointerdown', e => {
  if (!finePointer.matches || e.pointerType !== 'mouse') return;
  const hit = e.target.closest('.btn, .choice, .media, .needle');
  if (!hit) return;
  const onBone = !!hit.closest('.book');
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('class', 'splat');
  s.setAttribute('viewBox', '0 0 46 46');
  s.setAttribute('aria-hidden', 'true');
  s.setAttribute('fill', onBone ? '#0B0A0A' : '#E9E3D6');
  s.innerHTML = splatShape();
  s.style.left = `${e.clientX}px`;
  s.style.top = `${e.clientY}px`;
  document.body.append(s);
  if (reduced.matches) { setTimeout(() => s.remove(), 500); return; }
  animate(s, {
    scale: [{ from: 0.3, to: 1, duration: 140, ease: 'outQuad' }],
    rotate: utils.random(-40, 40),
    opacity: [{ to: 1, duration: 60 }, { to: 0, delay: 420, duration: 480, ease: 'inQuad' }],
    onComplete: () => s.remove(),
  });
});

/* ---------- Booking form (preview only, sends nothing) ---------- */
const form = document.querySelector('[data-form]');
const sent = document.querySelector('[data-sent]');
const count = document.querySelector('[data-count]');
const bar = document.querySelector('[data-bar]');
function progress() {
  const d = new FormData(form);
  const n = ['name', 'contact', 'shop', 'kind', 'message'].filter(k => String(d.get(k) || '').trim()).length;
  count.textContent = `${n} of 5 filled`;
  bar.style.width = `${n / 5 * 100}%`;
}
form.addEventListener('input', progress);
form.addEventListener('change', progress);
form.addEventListener('submit', e => {
  e.preventDefault();
  form.hidden = true;
  sent.hidden = false;
  sent.focus({ preventScroll: true });
  if (!reduced.matches) animate(sent.children, { translateY: [14, 0], opacity: [0, 1], duration: 520, ease: 'outQuart', delay: stagger(70) });
});
sent.querySelector('[data-again]').addEventListener('click', () => {
  form.reset();
  progress();
  sent.hidden = true;
  form.hidden = false;
  form.querySelector('input').focus();
});

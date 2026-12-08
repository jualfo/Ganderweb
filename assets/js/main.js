import { spotlightCard } from './spotlight-card.js?v=3';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HAIRLINE = 'https://cdn.jsdelivr.net/npm/@lucasmarkes/hairline@0.5.1/+esm';

/* ---------- Menú móvil ---------- */
const menuBtn = document.querySelector('.menu-btn');
const mobileNav = document.getElementById('menu-movil');
if (menuBtn && mobileNav) {
  const setOpen = open => {
    menuBtn.setAttribute('aria-expanded', String(open));
    mobileNav.hidden = !open;
  };
  menuBtn.addEventListener('click', () => setOpen(menuBtn.getAttribute('aria-expanded') !== 'true'));
  mobileNav.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') { setOpen(false); menuBtn.focus(); }
  });
  matchMedia('(min-width: 900px)').addEventListener('change', e => { if (e.matches) setOpen(false); });
}

/* ---------- Sombra de la cabecera al bajar ---------- */
const header = document.querySelector('.site-header');
const onScroll = () => header?.classList.toggle('is-scrolled', scrollY > 8);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- Título del hero palabra por palabra (estilo BlurText de React Bits) ----------
   Solo se envuelve cada palabra en un <span>: el texto sigue en el HTML para Google. */
const split = document.querySelector('[data-split]');
if (split && !reduceMotion) {
  let n = 0;
  const wrap = node => {
    [...node.childNodes].forEach(child => {
      if (child.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(part); return; }
          const w = document.createElement('span');
          w.className = 'w';
          w.style.setProperty('--w', n++);
          w.textContent = part;
          frag.append(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        wrap(child);
      }
    });
  };
  wrap(split);
  split.classList.add('split');
}

/* ---------- Aparición al hacer scroll ---------- */
const reveals = document.querySelectorAll('[data-reveal], .draw');
if ('IntersectionObserver' in window && !reduceMotion) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      io.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  reveals.forEach(el => io.observe(el));
} else {
  reveals.forEach(el => el.classList.add('is-in'));
}

/* ---------- Enlace activo del menú según la sección visible ---------- */
const navLinks = [...document.querySelectorAll('.nav a[href^="#"]:not(.btn)')];
if (navLinks.length && 'IntersectionObserver' in window) {
  const byId = new Map(navLinks.map(a => [a.getAttribute('href').slice(1), a]));
  const spy = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(a => a.classList.remove('is-active'));
      byId.get(entry.target.id)?.classList.add('is-active');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  byId.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
}

/* ---------- Tarjetas: SpotlightCard de React Bits (solo con ratón) ---------- */
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.querySelectorAll('[data-spotlight]').forEach(card => {
    spotlightCard(card, {
      theme: 'light',
      spotlightColor: '#21AADB',
      intensity: 0.6,
      spotlightSize: 320,
      borderGlow: 0.9,
      proximity: 64,
      flare: false,
      border: 'rgba(11, 26, 51, 0.09)',
      surface: '#ffffff'
    });
  });
}

/* ---------- Figuras de Hairline (Lucas Marques, MIT) ----------
   Se cargan del CDN cuando el navegador está libre; cada figura se monta
   cuando entra en pantalla y se anima sola (play), además de seguir al puntero. */
const saveData = navigator.connection?.saveData === true;
let hairline;
const loadHairline = () => (hairline ??= import(HAIRLINE));

async function mountHero() {
  const box = document.querySelector('[data-hero-figure]');
  if (!box) return;
  const floorOut = document.querySelector('[data-floor]');
  try {
    const { elevator } = await loadHairline();
    const live = document.createElement('div');
    live.style.cssText = 'position:absolute;inset:0';
    box.append(live);
    elevator(live, {
      theme: 'dark',
      intensity: 0.6,
      play: true,
      label: 'Edificio de cuatro pisos con ascensor. El ascensor sigue la altura del puntero.',
      onRead: text => {
        if (!floorOut) return;
        const n = parseInt(String(text).replace(/\D+/g, ''), 10);
        floorOut.textContent = Number.isFinite(n) && n > 1 ? `Piso ${n}` : 'Planta baja';
      }
    });
    box.querySelector('img')?.remove();
    box.classList.add('is-live');
  } catch { /* sin CDN: se queda la imagen estática */ }
}

async function mountFigure(el) {
  try {
    const mod = await loadHairline();
    const make = mod[el.dataset.figure];
    if (typeof make !== 'function') return;
    make(el, {
      theme: el.classList.contains('hl--dark') ? 'dark' : 'light',
      intensity: 0.6,
      play: true,
      label: el.dataset.label
    });
    el.classList.add('is-live');
  } catch {
    el.style.display = 'none'; /* sin CDN: la figura no se muestra */
    el.closest('.more')?.classList.add('no-figure');
    const holder = el.closest('.about-figure');
    if (holder) holder.style.display = 'none';
  }
}

/* Figuras propias de Gander (motor de Hairline): se cargan aparte */
async function mountOwn(el) {
  try {
    const { mountCustom } = await import('./figuras-gander.js?v=3');
    await mountCustom(el, el.dataset.custom, { play: true });
    el.classList.add('is-live');
  } catch {
    el.style.display = 'none';
  }
}

if (!saveData) {
  const start = () => {
    mountHero();
    const figs = document.querySelectorAll('[data-figure], [data-custom]');
    const go = el => (el.dataset.custom ? mountOwn(el) : mountFigure(el));
    if ('IntersectionObserver' in window) {
      const fo = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          fo.unobserve(entry.target);
          go(entry.target);
        });
      }, { rootMargin: '200px 0px' });
      figs.forEach(f => fo.observe(f));
    } else {
      figs.forEach(go);
    }
  };
  if (document.readyState === 'complete') start();
  else addEventListener('load', () => ('requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 1500 }) : setTimeout(start, 300)), { once: true });
}

/* ---------- Resultado del formulario ---------- */
const params = new URLSearchParams(location.search);
const ok = document.querySelector('[data-notice="ok"]');
const err = document.querySelector('[data-notice="error"]');
if (params.has('enviado') && ok) { ok.hidden = false; ok.focus(); }
if (params.has('error') && err) { err.hidden = false; err.focus(); }

/* ---------- Año del pie ---------- */
const year = document.querySelector('[data-year]');
if (year) year.textContent = String(new Date().getFullYear());

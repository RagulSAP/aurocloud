/* ============================================
   AuroCloud Technologies — Main JS
   ============================================ */

/* --- Topbar dismiss --- */
const topbar = document.getElementById('topbar');
document.getElementById('topbarClose')?.addEventListener('click', () => {
  if (!topbar) return;
  topbar.style.display = 'none';
  document.documentElement.style.setProperty('--topbar-h', '0px');
});

/* --- Navbar scroll effect --- */
const nav = document.querySelector('.nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 40);
});

/* --- Mobile nav --- */
const mobileNav   = document.getElementById('mobileNav');
const navToggle   = document.getElementById('navToggle');
const mobileClose = document.getElementById('mobileClose');

navToggle?.addEventListener('click', () => mobileNav?.classList.add('open'));
mobileClose?.addEventListener('click', () => mobileNav?.classList.remove('open'));
mobileNav?.querySelectorAll('a').forEach(a =>
  a.addEventListener('click', () => mobileNav.classList.remove('open'))
);

/* --- Scroll-reveal --- */
const observer = new IntersectionObserver(
  entries => entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      observer.unobserve(e.target);
    }
  }),
  { threshold: 0.1 }
);
document.querySelectorAll('[data-animate]').forEach(el => observer.observe(el));

/* --- Counter animation --- */
function animateCounter(el) {
  const target = parseFloat(el.dataset.target);
  const suffix = el.dataset.suffix || '';
  const duration = 1800;
  const start = performance.now();

  const step = now => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = target * eased;
    el.textContent = (Number.isInteger(target) ? Math.floor(value) : value.toFixed(1)) + suffix;
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const counterObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      animateCounter(e.target);
      counterObs.unobserve(e.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('[data-target]').forEach(el => counterObs.observe(el));

/* --- Active nav link on scroll --- */
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');

const sectionObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
    }
  });
}, { threshold: 0.4 });

sections.forEach(s => sectionObs.observe(s));

/* --- Hero stage parallax (pointer-driven, fine pointer devices only) --- */
(function () {
  const stage = document.getElementById('heroStage');
  if (!stage) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  let raf = 0;
  let nx = 0, ny = 0;
  const apply = () => { raf = 0; stage.style.setProperty('--hp-x', nx.toFixed(3)); stage.style.setProperty('--hp-y', ny.toFixed(3)); };
  const host = stage.closest('.hero') || stage;
  host.addEventListener('pointermove', e => {
    const r = stage.getBoundingClientRect();
    nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width  - 0.5) * 2));
    ny = Math.max(-1, Math.min(1, ((e.clientY - r.top)  / r.height - 0.5) * 2));
    if (!raf) raf = requestAnimationFrame(apply);
  }, { passive: true });
  host.addEventListener('pointerleave', () => { nx = 0; ny = 0; if (!raf) raf = requestAnimationFrame(apply); });
})();

/* --- Hero node network (floating nodes + links + cursor links) --- */
(function () {
  const canvas = document.getElementById('heroParticles');
  if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d');
  const hero = canvas.closest('.hero') || document.body;
  const themeRGB = () => document.documentElement.getAttribute('data-theme') === 'light' ? '5,115,74' : '63,227,155';
  let RGB = themeRGB();
  document.addEventListener('aurocloud-theme', () => { RGB = themeRGB(); });
  const LINK = 150, MOUSE_LINK = 210;
  let W = 0, H = 0, dpr = 1, nodes = [], raf = 0, running = true;
  const mouse = { x: -9999, y: -9999 };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.offsetWidth; H = canvas.offsetHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(90, Math.max(24, Math.floor(W * H / 16000)));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.45, vy: (Math.random() - 0.5) * 0.45,
      r: 1 + Math.random() * 1.2,
    }));
  }

  function frame() {
    ctx.clearRect(0, 0, W, H);
    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${RGB},0.6)`;
      ctx.fill();
    }
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(${RGB},${(0.22 * (1 - d / LINK)).toFixed(3)})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
      const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (md < MOUSE_LINK) {
        ctx.beginPath();
        ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = `rgba(${RGB},${(0.5 * (1 - md / MOUSE_LINK)).toFixed(3)})`;
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }
    }
    if (running) raf = requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener('resize', resize);
  hero.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });

  // Pause when the hero is off-screen
  new IntersectionObserver(([e]) => {
    running = e.isIntersecting;
    if (running && !raf) raf = requestAnimationFrame(frame);
    if (!running) { cancelAnimationFrame(raf); raf = 0; }
  }).observe(hero);

  raf = requestAnimationFrame(frame);
})();

/* --- Contact form submission --- */
document.getElementById('contactForm')?.addEventListener('submit', e => {
  e.preventDefault();
  const btn = e.target.querySelector('[type=submit]');
  btn.textContent = 'Sending…';
  btn.disabled = true;
  setTimeout(() => {
    btn.textContent = '✓ Message Sent!';
    btn.style.background = 'var(--clr-secondary)';
    e.target.reset();
  }, 1500);
});

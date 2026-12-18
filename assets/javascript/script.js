// Language: a click on FR or EN is remembered for the next visits
document.querySelectorAll('.lang a').forEach(a => a.addEventListener('click', () => {
  try { localStorage.setItem('lang', a.lang); } catch (e) { /* storage blocked: the browser language applies */ }
}));

// Reveal on scroll: plays on entry, resets once the tile is well outside the screen
const tiles = [...document.querySelectorAll('.tile')];
document.querySelectorAll('.bento').forEach(b => b.querySelectorAll('.tile').forEach((t, i) => t.style.setProperty('--d', (i % 3) * .09 + 's')));
function reveal() {
  tiles.forEach(t => {
    const r = t.getBoundingClientRect(), shown = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
    if (shown > Math.min(r.height * .12, 80)) t.classList.add('visible');
    else if (r.top > innerHeight + 50 || r.bottom < -50) t.classList.remove('visible');
  });
}
['scroll', 'resize', 'load'].forEach(n => addEventListener(n, reveal, { passive: true }));
reveal();

// Mobile menu
const burger = document.querySelector('.burger'), menu = document.getElementById('menu');
const toggle = open => { burger.setAttribute('aria-expanded', open); menu.classList.toggle('open', open); };
burger.onclick = () => toggle(burger.getAttribute('aria-expanded') !== 'true');
addEventListener('click', e => { if (e.target.closest('.menu a') || !e.target.closest('header')) toggle(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { toggle(false); burger.focus(); } });

// Videos play only while visible, never with reduced motion
document.querySelectorAll('video').forEach(video => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) video.controls = true;
  else new IntersectionObserver(([e]) => e.isIntersecting ? video.play().catch(() => {}) : video.pause(), { threshold: .3 }).observe(video);
});

// Contact form: the browser sends it to Google Forms in the hidden iframe
const form = document.getElementById('gform');
if (form) {
  const CODE = 'f38ce69rx', captcha = document.getElementById('captcha'), sent = document.getElementById('sent');
  const valid = () => captcha.value.trim() === CODE;
  captcha.oninput = () => { captcha.classList.toggle('ok', valid()); captcha.classList.toggle('ko', !valid()); };
  form.addEventListener('submit', e => {
    const ok = valid();
    sent.classList.toggle('ko', !ok);
    sent.textContent = ok ? form.dataset.sent : form.dataset.captchaError;
    if (!ok) { e.preventDefault(); captcha.focus(); return; }
    captcha.value = CODE;
    setTimeout(() => { form.reset(); captcha.classList.remove('ok'); });
  });
}

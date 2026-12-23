// Behaviour for every page. The header and footer markup is in tools/ (see tools/stamp.py).
const header = document.querySelector('.nav');
const burger = header.querySelector('.burger');
const menu = header.querySelector('.menu');
const setOpen = (open) => {
  header.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
  if (!open) menu.open = false;
};
burger.addEventListener('click', () => setOpen(!header.classList.contains('open')));
header.querySelectorAll('nav a').forEach((a) => {
  if (a.pathname === location.pathname && !a.hash) a.setAttribute('aria-current', 'page');
  a.addEventListener('click', () => setOpen(false));
});
document.addEventListener('click', (e) => { if (!menu.contains(e.target)) menu.open = false; });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

if ('IntersectionObserver' in window) {
  // Content is visible without JavaScript; the rise effect is only added once we can reveal it.
  document.documentElement.classList.add('js');
  const rise = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); rise.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rise').forEach((el) => rise.observe(el));

  if (!calm) {
    const play = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return e.target.pause();
      e.target.play().catch((err) => console.warn('Video did not autoplay', err));
    }), { threshold: 0.35 });
    document.querySelectorAll('video').forEach((v) => play.observe(v));
  }
}

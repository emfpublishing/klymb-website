// Shared header, footer and behaviour for every page. Load with <script src="/assets/js/site.js" defer></script>
const services = `<a href="/affiliate-management.html">Affiliates</a><a href="/shop-optimisation.html">Shop management</a><a href="/tiktok-content.html">Content</a><a href="/paid-media.html">Paid ads</a><a href="/live-management.html">Live</a>`;

document.body.insertAdjacentHTML('afterbegin', `
<header class="nav">
  <a href="/" class="logo"><img src="/assets/img/logo.svg" alt="Tockit" width="85" height="28"></a>
  <nav aria-label="Main" id="mainNav">
    <a href="/results.html">Work</a>
    <details class="menu"><summary>Services</summary><div>${services}</div></details>
    <a href="/#how">How it works</a>
    <a href="/contact.html">Contact</a>
  </nav>
  <button class="burger" type="button" aria-expanded="false" aria-controls="mainNav">Menu</button>
  <a class="btn" href="/contact.html">Book a free audit</a>
</header>`);

document.body.insertAdjacentHTML('beforeend', `
<footer>
  <div class="cols">
    <p class="say">TikTok Shop growth.<br>No nonsense.</p>
    <p>${services}</p>
    <p><a href="/results.html">Case studies</a><a href="/contact.html">Contact</a><a href="/privacy-policy.html">Privacy</a><a href="/terms.html">Terms</a></p>
  </div>
  <p class="legal"><span>© 2026 Tockit Limited. All rights reserved.</span><span>Registered in England &amp; Wales</span><span>UK TikTok Shop Growth Agency</span><a href="https://www.instagram.com/tockit" target="_blank" rel="noopener">Instagram</a><a href="https://www.tiktok.com/@tockit" target="_blank" rel="noopener">TikTok</a></p>
  <p class="giant" aria-hidden="true"><img src="/assets/img/logo.svg" alt="" width="1285" height="425" loading="lazy"></p>
</footer>`);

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

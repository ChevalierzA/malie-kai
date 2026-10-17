const header = document.querySelector('.site-header');
const toggle = header?.querySelector('.menu-toggle');
const nav = document.querySelector('#primary-nav');
if (header && toggle && nav) {
  header.classList.add('has-menu');
  const setOpen = open => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('span').textContent = open ? 'Close' : 'Menu';
    header.classList.toggle('menu-open', open);
  };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', event => { if (event.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!header.contains(event.target)) setOpen(false);
  });
  matchMedia('(min-width: 701px)').addEventListener('change', () => setOpen(false));
}

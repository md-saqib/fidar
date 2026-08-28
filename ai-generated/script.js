// Scroll reveal
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
} else {
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
}

// Close mobile nav on link click (leaf links only)
document.querySelectorAll('.nav-links a:not(.navlink.has-caret)').forEach(a => {
  a.addEventListener('click', () => {
    const t = document.getElementById('nav-toggle');
    if (t) t.checked = false;
  });
});

// Mobile dropdown accordion (tap to expand submenu instead of navigating)
document.querySelectorAll('.has-dropdown > .navlink').forEach(link => {
  link.addEventListener('click', (e) => {
    if (window.innerWidth <= 980) {
      e.preventDefault();
      link.closest('.has-dropdown').classList.toggle('open');
    }
  });
});

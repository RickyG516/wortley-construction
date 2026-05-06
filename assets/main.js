// Mobile menu close on link click
document.querySelectorAll('.nav-links a').forEach(a => {
  a.addEventListener('click', () => {
    document.getElementById('nav').classList.remove('menu-open');
  });
});

// Reveal on scroll
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// Nav shrink on scroll
let lastScroll = 0;
window.addEventListener('scroll', () => {
  const nav = document.getElementById('nav');
  const y = window.scrollY;
  if (y > 80) nav.style.padding = '10px 0';
  else nav.style.padding = '16px 0';
  lastScroll = y;
});

// Form submission handled by Netlify Forms natively
// Submissions appear in Netlify dashboard → Forms tab
// Set up email notifications: Netlify dashboard → Forms → Form notifications → add ricky@urbannicheco.com

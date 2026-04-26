let currentLang = localStorage.getItem('leadforge_lang') || 'en';

function updateLanguage() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[currentLang][key]) {
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                el.placeholder = translations[currentLang][key];
            } else {
                el.innerHTML = translations[currentLang][key];
            }
        }
    });
    document.documentElement.lang = currentLang;
    const langBtn = document.getElementById('lang-btn');
    if (langBtn) langBtn.textContent = currentLang.toUpperCase();
}

function toggleLanguage() {
    currentLang = currentLang === 'en' ? 'fr' : 'en';
    localStorage.setItem('leadforge_lang', currentLang);
    updateLanguage();
}

document.addEventListener('DOMContentLoaded', () => {
    updateLanguage();
    const langBtn = document.getElementById('lang-btn');
    if (langBtn) langBtn.addEventListener('click', toggleLanguage);
});

/* ─── Original Logic ─── */
const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobile-menu');
const b1 = document.getElementById('b1');
const b2 = document.getElementById('b2');
const b3 = document.getElementById('b3');
let menuOpen = false;

burger.addEventListener('click', () => {
  menuOpen = !menuOpen;
  mobileMenu.classList.toggle('open', menuOpen);
  b1.style.transform = menuOpen ? 'translateY(8px) rotate(45deg)' : '';
  b2.style.opacity = menuOpen ? '0' : '1';
  b3.style.transform = menuOpen ? 'translateY(-8px) rotate(-45deg)' : '';
  b3.style.width = menuOpen ? '20px' : '';
});

document.querySelectorAll('.mobile-link').forEach(link => {
  link.addEventListener('click', () => {
    menuOpen = false;
    mobileMenu.classList.remove('open');
    b1.style.transform = b2.style.opacity = b3.style.transform = '';
    b3.style.width = '';
  });
});


/* ─── Scroll reveal ─── */
const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
revealEls.forEach(el => revealObserver.observe(el));


/* ─── Service card mouse glow ─── */
document.querySelectorAll('.service-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width * 100).toFixed(1);
    const y = ((e.clientY - rect.top) / rect.height * 100).toFixed(1);
    card.style.setProperty('--mx', x + '%');
    card.style.setProperty('--my', y + '%');
  });
});


/* ─── ROI Calculator ─── */
const slider = document.getElementById('budget-slider');
const budgetDisplay = document.getElementById('budget-display');
const leadsCount = document.getElementById('leads-count');
const revenueCount = document.getElementById('revenue-count');
const roiValue = document.getElementById('roi-value');
const roiBar = document.getElementById('roi-bar');

// Sector multipliers
let sectorMultiplier = 1.0;
document.querySelectorAll('.sector-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.sector-btn').forEach(b => {
      b.style.background = '#1E2330';
      b.style.border = '1px solid #1E2330';
      b.style.color = '#8892A4';
    });
    btn.style.background = 'rgba(201,168,76,0.15)';
    btn.style.border = '1px solid rgba(201,168,76,0.35)';
    btn.style.color = '#E8C97A';
    sectorMultiplier = parseFloat(btn.dataset.multiplier);
    updateCalc();
  });
});

function formatNum(n) {
  return n.toLocaleString('fr-FR');
}

function updateSliderTrack() {
  const min = parseInt(slider.min);
  const max = parseInt(slider.max);
  const val = parseInt(slider.value);
  const pct = ((val - min) / (max - min) * 100).toFixed(1) + '%';
  // Use inline style hack for webkit gradient track
  slider.style.background = `linear-gradient(to right, #C9A84C ${pct}, #1E2330 ${pct})`;
}

function updateCalc() {
  const budget = parseInt(slider.value);
  budgetDisplay.textContent = formatNum(budget) + ' €';

  // Calc: ~25 leads per 1000€ base, sector adjusted, with slight non-linear
  const baseLeads = Math.round((budget / 1000) * 25 * sectorMultiplier);
  // Revenue: avg ticket €500 per lead
  const revenue = baseLeads * 500;
  // ROI
  const roi = ((revenue / budget)).toFixed(1);
  const roiBarWidth = Math.min(roi / 10 * 100, 100);

  // Animate numbers
  animateValue(leadsCount, parseInt(leadsCount.textContent.replace(/\s/g,'')||0), baseLeads, 500);
  animateValue(revenueCount, parseInt(revenueCount.textContent.replace(/[^\d]/g,'')||0), revenue, 500);
  roiValue.textContent = '×' + roi;
  roiBar.style.width = roiBarWidth + '%';

  updateSliderTrack();
}

function animateValue(el, from, to, duration) {
  const start = performance.now();
  const update = (time) => {
    const progress = Math.min((time - start) / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(from + (to - from) * ease);
    el.textContent = formatNum(current);
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

slider.addEventListener('input', updateCalc);
updateCalc();


/* ─── Counter animation on scroll ─── */
const counters = document.querySelectorAll('[data-count]');
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !entry.target.dataset.animated) {
      entry.target.dataset.animated = 'true';
      const target = parseInt(entry.target.dataset.count);
      const prefix = entry.target.dataset.prefix || '';
      const suffix = entry.target.dataset.suffix || '';
      const isDecimal = entry.target.dataset.decimal === 'true';
      const ticker = entry.target.querySelector('.ticker');
      let start = 0;
      const duration = 1400;
      const startTime = performance.now();

      const tick = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        const val = isDecimal
          ? (target / 10 * ease).toFixed(1)
          : Math.round(target * ease);
        ticker.textContent = prefix + val + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  });
}, { threshold: 0.5 });

counters.forEach(el => counterObserver.observe(el));


/* ─── Form submit ─── */
const form = document.getElementById('lead-form');
const btnText = document.getElementById('btn-text');
const btnIcon = document.getElementById('btn-icon');
const btnSpinner = document.getElementById('btn-spinner');
const formSuccess = document.getElementById('form-success');

form.addEventListener('submit', (e) => {
  e.preventDefault();
  btnText.textContent = 'Envoi en cours...';
  btnIcon.classList.add('hidden');
  btnSpinner.classList.remove('hidden');

  setTimeout(() => {
    formSuccess.classList.add('show');
  }, 1600);
});


/* ─── Navbar scroll effect ─── */
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  if (window.scrollY > 20) {
    nav.style.boxShadow = '0 8px 40px rgba(0,0,0,0.4)';
  } else {
    nav.style.boxShadow = 'none';
  }
});

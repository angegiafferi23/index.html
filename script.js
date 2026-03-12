/* ============================================
   Anne Augrand — Psychologue à Viroflay
   script.js — JavaScript principal
   ============================================ */

/* --- Navigation --- */
(function () {
  'use strict';

  const navbar   = document.querySelector('.navbar');
  const toggle   = document.querySelector('.nav-toggle');
  const navMenu  = document.querySelector('.nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  /* Scroll → navbar shadow */
  function onScroll() {
    if (window.scrollY > 40) {
      navbar && navbar.classList.add('scrolled');
    } else {
      navbar && navbar.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Hamburger toggle */
  if (toggle && navMenu) {
    toggle.addEventListener('click', function () {
      const isOpen = navMenu.classList.toggle('open');
      toggle.classList.toggle('open', isOpen);
      toggle.setAttribute('aria-expanded', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    /* Close on nav-link click */
    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        navMenu.classList.remove('open');
        toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    /* Close on outside click */
    document.addEventListener('click', function (e) {
      if (navMenu.classList.contains('open') &&
          !navMenu.contains(e.target) &&
          !toggle.contains(e.target)) {
        navMenu.classList.remove('open');
        toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }

  /* Active nav link */
  (function setActiveLink() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    navLinks.forEach(function (link) {
      const href = link.getAttribute('href');
      if (href === currentPage ||
          (currentPage === '' && href === 'index.html')) {
        link.classList.add('active');
      }
    });
  })();

})();

/* --- FAQ Accordion --- */
(function () {
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(function (item) {
    const btn = item.querySelector('.faq-question');
    if (!btn) return;
    btn.addEventListener('click', function () {
      const isOpen = item.classList.contains('open');
      /* Close all */
      faqItems.forEach(function (i) { i.classList.remove('open'); });
      /* Open clicked if it was closed */
      if (!isOpen) item.classList.add('open');
    });
  });
})();

/* --- Contact Form (Netlify-compatible) --- */
(function () {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    /* Netlify handles the POST; we only intercept to show a custom message */
    const submitBtn = form.querySelector('button[type="submit"]');
    const successMsg = document.getElementById('form-success');

    /* If Netlify Forms is not available (local dev), simulate success */
    if (window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1' ||
        window.location.protocol === 'file:') {
      e.preventDefault();
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Message envoyé ✓';
      }
      if (successMsg) successMsg.style.display = 'flex';
      form.reset();
      return;
    }

    /* On Netlify: let the native form submit happen, just show visual feedback */
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Envoi en cours…';
    }
  });
})();

/* --- Smooth scroll for anchor links --- */
(function () {
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 80; /* navbar height */
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  });
})();

/* --- Reveal on scroll (subtle fade-in) --- */
(function () {
  if (!('IntersectionObserver' in window)) return;

  const revealEls = document.querySelectorAll(
    '.card, .feature-block, .tarif-card, .step-item, .highlight-box, .quote-block'
  );

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.style.opacity    = '1';
        entry.target.style.transform  = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach(function (el) {
    el.style.opacity   = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = 'opacity .5s ease, transform .5s ease';
    observer.observe(el);
  });
})();

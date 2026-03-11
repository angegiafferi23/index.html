/**
 * ANNE AUGRAND — PSYCHOLOGUE À LYON
 * script.js — JavaScript principal du site
 *
 * Fonctionnalités :
 * 1. Menu mobile (hamburger)
 * 2. Navigation active automatique selon la page courante
 * 3. Animations d'apparition au scroll (Intersection Observer)
 * 4. Validation et soumission du formulaire de contact
 * 5. Fermeture du menu au clic extérieur / touche Escape
 * 6. Placeholder interactif de la carte
 */

'use strict';

/* ────────────────────────────────────────────────────────────
   1. MENU MOBILE
──────────────────────────────────────────────────────────── */
(function initMobileNav() {
  const toggle = document.getElementById('navToggle');
  const nav    = document.getElementById('mainNav');

  if (!toggle || !nav) return;

  /** Ouvre ou ferme le menu */
  function toggleMenu(open) {
    const isOpen = (typeof open === 'boolean') ? open : !nav.classList.contains('open');
    nav.classList.toggle('open', isOpen);
    toggle.classList.toggle('open', isOpen);
    toggle.setAttribute('aria-expanded', isOpen.toString());
    toggle.setAttribute('aria-label', isOpen ? 'Fermer le menu' : 'Ouvrir le menu');
    // Empêche le scroll du body quand le menu est ouvert sur mobile
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  toggle.addEventListener('click', function () {
    toggleMenu();
  });

  // Fermeture au clic sur un lien de navigation
  nav.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      if (nav.classList.contains('open')) {
        toggleMenu(false);
      }
    });
  });

  // Fermeture au clic en dehors du menu
  document.addEventListener('click', function (e) {
    if (
      nav.classList.contains('open') &&
      !nav.contains(e.target) &&
      !toggle.contains(e.target)
    ) {
      toggleMenu(false);
    }
  });

  // Fermeture avec la touche Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      toggleMenu(false);
      toggle.focus(); // retour du focus sur le bouton
    }
  });
})();

/* ────────────────────────────────────────────────────────────
   2. NAVIGATION ACTIVE SELON LA PAGE
──────────────────────────────────────────────────────────── */
(function setActiveNav() {
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks    = document.querySelectorAll('.site-nav a:not(.btn--primary)');

  navLinks.forEach(function (link) {
    const linkPath = link.getAttribute('href').split('/').pop();
    if (linkPath === currentPath) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
})();

/* ────────────────────────────────────────────────────────────
   3. ANIMATIONS AU SCROLL (Intersection Observer)
──────────────────────────────────────────────────────────── */
(function initScrollAnimations() {
  // Vérifie que l'API est disponible
  if (!('IntersectionObserver' in window)) {
    // Fallback : rend tous les éléments visibles immédiatement
    document.querySelectorAll('.fade-in').forEach(function (el) {
      el.classList.add('visible');
    });
    return;
  }

  const options = {
    root:       null,         // viewport
    rootMargin: '0px 0px -60px 0px', // déclenche 60px avant le bas du viewport
    threshold:  0.1           // 10% de l'élément visible
  };

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // n'observe qu'une fois
      }
    });
  }, options);

  // Ajoute un délai en cascade pour les grilles d'éléments
  document.querySelectorAll('.fade-in').forEach(function (el, index) {
    // Délai progressif pour les éléments consécutifs (max 5)
    const parentChildren = Array.from(el.parentElement.children);
    const positionInParent = parentChildren.indexOf(el);
    const delay = Math.min(positionInParent * 80, 400);
    el.style.transitionDelay = delay + 'ms';
    observer.observe(el);
  });
})();

/* ────────────────────────────────────────────────────────────
   4. FORMULAIRE DE CONTACT — VALIDATION & SOUMISSION
──────────────────────────────────────────────────────────── */
(function initContactForm() {
  const form    = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');

  if (!form) return;

  /* ── Helpers ── */

  /** Affiche ou masque un message d'erreur */
  function setError(fieldId, errorId, show) {
    const field = document.getElementById(fieldId);
    const error = document.getElementById(errorId);
    if (!field || !error) return;

    if (show) {
      field.classList.add('error');
      error.classList.add('visible');
      field.setAttribute('aria-invalid', 'true');
    } else {
      field.classList.remove('error');
      error.classList.remove('visible');
      field.removeAttribute('aria-invalid');
    }
  }

  /** Valide un e-mail avec une regex simple */
  function isValidEmail(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
  }

  /* ── Validation en temps réel (blur) ── */
  var fields = [
    { id: 'prenom',  errorId: 'prenom-error',  validate: function(v) { return v.trim().length >= 2; } },
    { id: 'nom',     errorId: 'nom-error',     validate: function(v) { return v.trim().length >= 2; } },
    { id: 'email',   errorId: 'email-error',   validate: function(v) { return isValidEmail(v); } },
    { id: 'motif',   errorId: 'motif-error',   validate: function(v) { return v !== ''; } },
    { id: 'message', errorId: 'message-error', validate: function(v) { return v.trim().length >= 20; } },
  ];

  fields.forEach(function (f) {
    var el = document.getElementById(f.id);
    if (!el) return;

    el.addEventListener('blur', function () {
      setError(f.id, f.errorId, !f.validate(el.value));
    });

    el.addEventListener('input', function () {
      if (el.classList.contains('error')) {
        setError(f.id, f.errorId, !f.validate(el.value));
      }
    });
  });

  /* ── Soumission ── */
  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var hasError = false;

    // Valide tous les champs
    fields.forEach(function (f) {
      var el = document.getElementById(f.id);
      if (!el) return;
      var ok = f.validate(el.value);
      setError(f.id, f.errorId, !ok);
      if (!ok) hasError = true;
    });

    // Valide la case RGPD
    var rgpd = document.getElementById('rgpd');
    if (rgpd && !rgpd.checked) {
      setError('rgpd', 'rgpd-error', true);
      hasError = true;
    } else if (rgpd) {
      setError('rgpd', 'rgpd-error', false);
    }

    if (hasError) {
      // Focus sur le premier champ en erreur
      var firstError = form.querySelector('.error');
      if (firstError) firstError.focus();
      return;
    }

    // ── Simulation d'envoi (site statique, pas de backend) ──
    var submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Envoi en cours…';

    // Délai simulé de 1,2 secondes
    setTimeout(function () {
      form.style.display = 'none';
      if (success) {
        success.classList.add('visible');
        success.focus();
      }
    }, 1200);
  });
})();

/* ────────────────────────────────────────────────────────────
   5. CARTE SIMULÉE — INTERACTION
──────────────────────────────────────────────────────────── */
(function initMapPlaceholder() {
  var mapEl = document.querySelector('.map-placeholder');
  if (!mapEl) return;

  mapEl.setAttribute('role', 'button');
  mapEl.setAttribute('tabindex', '0');

  function openMap() {
    // Ouvre Google Maps avec l'adresse (sans exposer de clé API)
    var address = encodeURIComponent('12 rue de la Paix, 69002 Lyon');
    window.open('https://maps.google.com/maps?q=' + address, '_blank', 'noopener,noreferrer');
  }

  mapEl.addEventListener('click', openMap);
  mapEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openMap();
    }
  });
})();

/* ────────────────────────────────────────────────────────────
   6. SMOOTH SCROLL pour les ancres internes
──────────────────────────────────────────────────────────── */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var targetId = anchor.getAttribute('href').slice(1);
      if (!targetId) return;
      var target = document.getElementById(targetId);
      if (!target) return;

      e.preventDefault();
      var headerHeight = document.querySelector('.site-header')
        ? document.querySelector('.site-header').offsetHeight
        : 0;
      var top = target.getBoundingClientRect().top + window.pageYOffset - headerHeight - 16;

      window.scrollTo({ top: top, behavior: 'smooth' });
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  });
})();

/* ────────────────────────────────────────────────────────────
   7. HEADER : ombre renforcée au scroll
──────────────────────────────────────────────────────────── */
(function initHeaderScroll() {
  var header = document.querySelector('.site-header');
  if (!header) return;

  window.addEventListener('scroll', function () {
    if (window.scrollY > 20) {
      header.style.boxShadow = '0 4px 20px rgba(74, 124, 142, 0.18)';
    } else {
      header.style.boxShadow = '';
    }
  }, { passive: true });
})();

/* steel.js — Swiss Precision Industrial atmosphere */
(function () {
  'use strict';

  /* ── Utilities ─────────────────────────────────────────────── */
  var page = document.body.className || '';

  /* ── Canvas Particle System (home hero only) ──────────────── */
  function initHeroCanvas() {
    var canvas = document.getElementById('heroCanvas');
    if (!canvas) return;
    var ctx    = canvas.getContext('2d');
    var pts    = [];
    var COUNT  = 50;

    function resize() {
      canvas.width  = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    }

    function makeParticle(scatter) {
      var p = {
        x:      Math.random() * (canvas.width  || window.innerWidth),
        y:      scatter
          ? Math.random() * (canvas.height || window.innerHeight)
          : (canvas.height || window.innerHeight) + 20 + Math.random() * 120,
        vx:     (Math.random() - 0.5) * 0.35,
        vy:     -(0.28 + Math.random() * 0.48),
        size:   0.5 + Math.random() * 1.4,
        alpha:  0.08 + Math.random() * 0.22,
        life:   0,
        maxLife: 280 + Math.random() * 220
      };
      if (scatter) p.life = Math.random() * p.maxLife;
      return p;
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (var i = 0; i < pts.length; i++) {
        var p  = pts[i];
        p.life++; p.x += p.vx; p.y += p.vy;
        var ratio = p.life / p.maxLife;
        var a = p.alpha;
        if (ratio < 0.12) a *= ratio / 0.12;
        if (ratio > 0.75) a *= (1 - ratio) / 0.25;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, 6.2832);
        ctx.fillStyle = 'rgba(184,197,208,' + a.toFixed(3) + ')';
        ctx.fill();
        if (p.life >= p.maxLife || p.y < -10) pts[i] = makeParticle(false);
      }
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    for (var i = 0; i < COUNT; i++) pts.push(makeParticle(true));
    draw();
  }

  /* ── Section Glints (IntersectionObserver) ─────────────────── */
  function initGlints() {
    var lines = document.querySelectorAll('.glint-line');
    if (!lines.length || !window.IntersectionObserver) return;
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          el.classList.remove('animate');
          void el.offsetWidth;
          el.classList.add('animate');
        }
      });
    }, { threshold: 0.15 });
    lines.forEach(function (l) { obs.observe(l); });
  }

  /* ── Scroll Reveal ─────────────────────────────────────────── */
  function initReveal() {
    /* JS auto-applies .reveal to cards and section headers */
    var selectors = [
      '.why-card', '.category-card', '.product-card',
      '.section-title', '.section-label', '.section-subtitle',
      '.stat-item', '.director-card',
      '.contact-form-card', '.contact-info-card', '.company-details',
      '.benefit-item', '.distributor-badge', '.about-side > div',
      '.page-hero-title', '.page-hero-subtitle', '.page-hero .section-label'
    ].join(', ');

    var elements = document.querySelectorAll(selectors);
    if (!elements.length || !window.IntersectionObserver) return;

    /* Stagger siblings in the same grid parent */
    var parentMap = {};
    elements.forEach(function (el) {
      var key = el.parentNode;
      if (!parentMap[key]) parentMap[key] = [];
      parentMap[key].push(el);
    });
    Object.keys(parentMap).forEach(function (key) {
      parentMap[key].forEach(function (el, i) {
        el.classList.add('reveal');
        if (i === 1) el.classList.add('reveal-d1');
        if (i === 2) el.classList.add('reveal-d2');
        if (i === 3) el.classList.add('reveal-d3');
        if (i >= 4)  el.classList.add('reveal-d4');
      });
    });

    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

    document.querySelectorAll('.reveal').forEach(function (el) { obs.observe(el); });
  }

  /* ── Heading Shine on Hover ─────────────────────────────────── */
  function initHeadingShine() {
    document.querySelectorAll('.section-title, .page-hero-title').forEach(function (h) {
      h.addEventListener('mouseenter', function () { h.style.backgroundPosition = '100% center'; });
      h.addEventListener('mouseleave', function () { h.style.backgroundPosition = '0% center'; });
    });
  }

  /* ── Navbar Scroll ──────────────────────────────────────────── */
  function initScrollBeam() {
    var beam = document.querySelector('.light-beam');
    if (!beam) return;
    var ticking = false;
    function update() {
      var p = window.pageYOffset / Math.max(1, document.body.scrollHeight - window.innerHeight);
      beam.style.setProperty('--beam-shift', ((p - 0.5) * 36) + 'vw');
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
  }

  /* ── Init ──────────────────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', function () {
    initHeroCanvas();
    initGlints();
    initReveal();
    initHeadingShine();
    initScrollBeam();
  });
}());

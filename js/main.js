(function () {
  document.addEventListener('DOMContentLoaded', function () {
    initNavbar();
    initMobileNav();
    initActiveLink();
    initScrollReveal();
    initCatalogFilter();
    initContactForm();
  });

  function initNavbar() {
    var navbar = document.getElementById('navbar');
    if (!navbar) return;
    function onScroll() { navbar.classList.toggle('scrolled', window.scrollY > 20); }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function initMobileNav() {
    var hamburger = document.getElementById('hamburger');
    var mobileNav = document.getElementById('mobileNav');
    if (!hamburger || !mobileNav) return;
    hamburger.addEventListener('click', function () {
      hamburger.classList.toggle('open');
      mobileNav.classList.toggle('open');
    });
    mobileNav.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        hamburger.classList.remove('open');
        mobileNav.classList.remove('open');
      });
    });
  }

  function initActiveLink() {
    var path = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link').forEach(function (link) {
      var href = link.getAttribute('href');
      if (href && href.split('/').pop() === path) link.classList.add('active');
    });
  }

  function initScrollReveal() {
    var selectors = [
      '.why-card', '.category-card', '.product-card',
      '.section-title', '.section-label', '.section-subtitle',
      '.stat-item', '.director-card', '.about-text',
      '.contact-form-card', '.contact-info-card', '.company-details',
      '.benefit-item', '.sico-badge', '.distributor-badge'
    ];
    var elements = document.querySelectorAll(selectors.join(','));
    elements.forEach(function (el) { el.classList.add('reveal'); });
    if (!window.IntersectionObserver) {
      elements.forEach(function (el) { el.classList.add('in-view'); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    elements.forEach(function (el) { observer.observe(el); });
  }

  function initCatalogFilter() {
    var filterBtns = document.querySelectorAll('.filter-btn');
    var cards = document.querySelectorAll('.product-card');
    if (!filterBtns.length) return;
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var category = btn.getAttribute('data-filter');
        cards.forEach(function (card) {
          var cat = card.getAttribute('data-category');
          card.style.display = (category === 'all' || cat === category) ? '' : 'none';
        });
      });
    });
    var param = new URLSearchParams(window.location.search).get('filter');
    if (param) {
      var matchBtn = document.querySelector('.filter-btn[data-filter="' + param + '"]');
      if (matchBtn) matchBtn.click();
    }
  }

  function initContactForm() {
    var form = document.getElementById('contactForm');
    var formContainer = document.getElementById('formContainer');
    var formSuccess = document.getElementById('formSuccess');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (formContainer) formContainer.style.display = 'none';
      if (formSuccess) formSuccess.classList.add('visible');
    });
  }
}());

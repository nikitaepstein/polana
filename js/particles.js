(function () {
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function initFooterParticles() {
    var footer = document.querySelector('.footer');
    if (!footer) return;

    var existing = Array.prototype.slice.call(footer.children);

    var canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;z-index:0;pointer-events:none;';
    footer.style.position = 'relative';
    footer.style.overflow  = 'hidden';
    footer.insertBefore(canvas, footer.firstChild);

    existing.forEach(function (child) {
      if (window.getComputedStyle(child).position === 'static') {
        child.style.position = 'relative';
      }
      child.style.zIndex = '1';
    });

    var ctx = canvas.getContext('2d');
    var W = 0, H = 0;
    var COUNT = 60;
    var particles = [];

    function resize() {
      W = canvas.width  = footer.offsetWidth;
      H = canvas.height = footer.offsetHeight;
    }

    function makeParticle(randomPos) {
      var pulse = Math.random() < 0.2;
      var base  = rnd(0.18, 0.35);
      return {
        x:  randomPos ? rnd(0, W) : (Math.random() < 0.5 ? -2 : W + 2),
        y:  randomPos ? rnd(0, H) : rnd(0, H),
        r:  rnd(0.8, 2.4),
        dx: Math.random() < 0.5 ? rnd(0.08, 0.28) : rnd(-0.28, -0.08),
        dy: Math.random() < 0.5 ? rnd(0.06, 0.22) : rnd(-0.22, -0.06),
        op:    base,
        pulse: pulse,
        pDir:  Math.random() < 0.5 ? 1 : -1,
        pSpeed: pulse ? rnd(0.002, 0.007) : 0,
        pMin:  rnd(0.10, 0.18),
        pMax:  rnd(0.30, 0.42)
      };
    }

    function build() {
      resize();
      particles = [];
      for (var i = 0; i < COUNT; i++) particles.push(makeParticle(true));
    }

    function frame() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.x += p.dx;
        p.y += p.dy;

        if (p.x < -p.r)    p.x = W + p.r;
        if (p.x > W + p.r) p.x = -p.r;
        if (p.y < -p.r)    p.y = H + p.r;
        if (p.y > H + p.r) p.y = -p.r;

        if (p.pulse) {
          p.op += p.pSpeed * p.pDir;
          if (p.op >= p.pMax) { p.op = p.pMax; p.pDir = -1; }
          if (p.op <= p.pMin) { p.op = p.pMin; p.pDir =  1; }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        ctx.fillStyle = 'rgba(255,255,255,' + p.op.toFixed(3) + ')';
        ctx.fill();
      }
      requestAnimationFrame(frame);
    }

    build();
    frame();

    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        resize();
        particles.forEach(function (p) {
          if (p.x > W) p.x = rnd(0, W);
          if (p.y > H) p.y = rnd(0, H);
        });
      }, 120);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFooterParticles);
  } else {
    initFooterParticles();
  }
}());

/* ============================================================
   POLANA — Fire & Steel forge atmosphere
   Ember particle system for hero section
   ============================================================ */

(function () {
  var EMBER_COUNT = 26;

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function createEmbers(container) {
    for (var i = 0; i < EMBER_COUNT; i++) {
      var el = document.createElement('span');
      el.className = 'ember';

      var size     = rand(1.2, 3.6);
      var duration = rand(4.5, 11);
      var delay    = rand(0, 9);
      var left     = rand(4, 96);
      var drift    = rand(-70, 70);

      /* Vary brightness: hotter embers near center-bottom */
      var distFromCenter = Math.abs(left - 50) / 50;
      var opacity = rand(0.55, 1) * (1 - distFromCenter * 0.4);

      el.style.cssText = [
        'width:'                + size + 'px',
        'height:'               + size + 'px',
        'left:'                 + left + '%',
        'animation-duration:'   + duration + 's',
        'animation-delay:-'     + delay + 's',
        '--drift:'              + drift + 'px',
        'opacity:'              + opacity,
      ].join(';');

      container.appendChild(el);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    var sparks = document.getElementById('heroSparks');
    if (sparks) createEmbers(sparks);
  });
}());

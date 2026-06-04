(function () {
  var canvas = document.createElement('canvas');
  canvas.id = 'knife-canvas';
  document.body.insertBefore(canvas, document.body.firstChild);

  var ctx = canvas.getContext('2d');
  var W, H;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  var knives = [
    { x: 0.15, y: 0.28, len: 480, angle: 0.30,  rotSpeed:  0.00030, dx:  0.08, dy:  0.05, opacity: 0.055 },
    { x: 0.82, y: 0.18, len: 380, angle: -0.50, rotSpeed: -0.00022, dx: -0.06, dy:  0.07, opacity: 0.040 },
    { x: 0.58, y: 0.72, len: 520, angle: 1.20,  rotSpeed:  0.00018, dx:  0.05, dy: -0.06, opacity: 0.050 },
    { x: 0.12, y: 0.68, len: 350, angle: -1.00, rotSpeed: -0.00028, dx:  0.07, dy: -0.04, opacity: 0.065 },
    { x: 0.88, y: 0.58, len: 420, angle: 2.10,  rotSpeed:  0.00014, dx: -0.05, dy: -0.05, opacity: 0.045 },
    { x: 0.44, y: 0.12, len: 460, angle: 0.80,  rotSpeed: -0.00024, dx: -0.04, dy:  0.06, opacity: 0.050 }
  ];

  function drawKnife(k) {
    var L = k.len;
    var bH = L * 0.038;
    var hL = L * 0.22;
    ctx.save();
    ctx.translate(k.x * W, k.y * H);
    ctx.rotate(k.angle);
    ctx.strokeStyle = 'rgba(44,44,44,' + k.opacity + ')';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-L / 2, 0);
    ctx.lineTo(L / 2 - hL, -bH);
    ctx.lineTo(L / 2 - hL,  bH);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(L / 2 - hL, -bH * 1.2);
    ctx.lineTo(L / 2 - hL + 10, -bH * 1.4);
    ctx.lineTo(L / 2 - hL + 10,  bH * 1.4);
    ctx.lineTo(L / 2 - hL,  bH * 1.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.rect(L / 2 - hL, -bH * 0.85, hL - 4, bH * 1.7);
    ctx.stroke();
    ctx.restore();
  }

  function animate() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < knives.length; i++) {
      var k = knives[i];
      k.angle += k.rotSpeed;
      k.x += k.dx / W;
      k.y += k.dy / H;
      if (k.x < -0.15) k.x = 1.15;
      if (k.x >  1.15) k.x = -0.15;
      if (k.y < -0.15) k.y = 1.15;
      if (k.y >  1.15) k.y = -0.15;
      drawKnife(k);
    }
    requestAnimationFrame(animate);
  }
  animate();
}());

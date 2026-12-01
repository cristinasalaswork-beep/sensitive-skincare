/* Paso 6: círculos y gotas que suben lentamente con un leve vaivén. */
(() => {
  "use strict";

  const canvas = document.getElementById("particles");
  const ctx = canvas.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = window.matchMedia("(max-width: 767px)");

  let width = 0;
  let height = 0;
  let particles = [];
  let frame = null;
  let lastTime = 0;
  let visible = true;
  let boost = 0; // impulso breve al cambiar de producto

  const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

  let color = toRgb("#A8B79B");
  let targetColor = color.slice();

  const random = (min, max) => min + Math.random() * (max - min);

  function createParticle(anywhere) {
    return {
      x: random(0, width),
      y: anywhere ? random(0, height) : height + random(10, 80),
      radius: random(2.5, 8),
      speed: random(12, 38),          // px por segundo
      sway: random(8, 28),            // amplitud lateral
      swaySpeed: random(0.3, 1.1),
      phase: random(0, Math.PI * 2),
      alpha: random(0.35, 0.8),
      drop: Math.random() < 0.4
    };
  }

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    const count = mobile.matches ? 18 : 55; // menos partículas en móvil
    particles = Array.from({ length: count }, () => createParticle(true));
    draw(0);
  }

  function draw(time) {
    ctx.clearRect(0, 0, width, height);
    const rgb = color.map(Math.round).join(",");

    for (const p of particles) {
      const x = p.x + Math.sin(time * p.swaySpeed + p.phase) * p.sway;
      ctx.fillStyle = `rgba(${rgb},${p.alpha})`;
      ctx.beginPath();
      if (p.drop) {
        const r = p.radius;
        ctx.moveTo(x, p.y - r * 1.9);
        ctx.quadraticCurveTo(x + r * 0.5, p.y - r * 0.9, x + r * 0.87, p.y - r * 0.5);
        ctx.arc(x, p.y, r, -Math.PI / 6, Math.PI * 7 / 6);
        ctx.quadraticCurveTo(x - r * 0.5, p.y - r * 0.9, x, p.y - r * 1.9);
      } else {
        ctx.arc(x, p.y, p.radius * 0.75, 0, Math.PI * 2);
      }
      ctx.fill();
    }
  }

  function tick(now) {
    const delta = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    boost *= Math.exp(-delta * 2.6);
    color = color.map((c, i) => c + (targetColor[i] - c) * Math.min(delta * 8, 1));

    particles.forEach((p, i) => {
      p.y -= p.speed * delta * (1 + boost * 7);
      if (p.y < -20) particles[i] = createParticle(false);
    });

    draw(now / 1000);
    frame = requestAnimationFrame(tick);
  }

  // Anima solo si el hero está a la vista y no se pidió reducir el movimiento
  function update() {
    const shouldRun = visible && !reducedMotion.matches;
    if (shouldRun && frame === null) {
      lastTime = performance.now();
      frame = requestAnimationFrame(tick);
    } else if (!shouldRun && frame !== null) {
      cancelAnimationFrame(frame);
      frame = null;
    }
  }

  window.Particles = {
    burst() {
      boost = 1;
    },
    setColor(hex) {
      targetColor = toRgb(hex);
      if (reducedMotion.matches) {
        color = targetColor.slice();
        draw(0); // fotograma fijo con el color nuevo
      }
    }
  };

  // Se reconstruye solo cuando cambia el tamaño real del hero
  new ResizeObserver(() => {
    if (canvas.clientWidth !== width || canvas.clientHeight !== height) resize();
  }).observe(canvas);

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(canvas);

  reducedMotion.addEventListener("change", () => {
    update();
    draw(0);
  });

  resize();
  update();
})();

/* Coreografía de movimiento con GSAP.
   Si GSAP no carga o se pidió reducir el movimiento, todo cambia al instante. */
(() => {
  "use strict";

  const gsap = window.gsap;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const mobile = window.matchMedia("(max-width: 767px)");
  // desenfoque máximo del velo; menor en móvil para cuidar el rendimiento
  const peakBlur = () => (mobile.matches ? "18px" : "28px");
  const one = (selector) => document.querySelector(selector);
  const all = (selector) => Array.from(document.querySelectorAll(selector));

  if (!gsap) {
    window.Motion = {
      transition(swap) { swap(); },
      intro() {}
    };
    return;
  }

  const hero = one("#inicio");
  const stage = one(".hero__stage");
  const tilt = one(".stage__tilt");
  const float = one(".stage__float");
  const product = one(".stage__product");
  const lens = one(".lens");
  const sheen = one(".lens__sheen");
  const textItems = all(".hero__info .reveal");
  const letters = () => all("#giant-text .letter");
  const enabled = () => !reducedMotion.matches;

  let current = null; // línea de tiempo en curso
  let floating = null;

  /* ---------- Flotación suave del producto ---------- */
  function startFloat() {
    if (floating || !enabled()) return;
    floating = gsap.to(float, { y: -12, duration: 3.4, ease: "sine.inOut", yoyo: true, repeat: -1 });
  }

  function stopFloat() {
    floating?.kill();
    floating = null;
    gsap.set(float, { y: 0 });
  }

  /* ---------- Entrada inicial ---------- */
  function intro() {
    if (!enabled()) return;

    current = gsap.timeline({ defaults: { ease: "power3.out" } })
      .from(".site-header > *", { y: -18, autoAlpha: 0, duration: 0.7, stagger: 0.1 }, 0)
      .from(letters(), { yPercent: 35, autoAlpha: 0, duration: 1.1, stagger: 0.05 }, 0.1)
      .from(product, { y: 60, scale: 0.92, autoAlpha: 0, filter: "blur(18px)", duration: 1.2, clearProps: "filter" }, 0.2)
      .fromTo(lens,
        { autoAlpha: 1, "--lens-blur": peakBlur() },
        { autoAlpha: 0, "--lens-blur": "0px", duration: 1.1, ease: "power2.inOut" }, 0.45)
      .fromTo(sheen, { xPercent: -160, skewX: -14 }, { xPercent: 260, skewX: -14, duration: 1.2, ease: "power2.inOut" }, 0.4)
      .from(".hero__info .eyebrow", { x: -24, autoAlpha: 0, duration: 0.8 }, 0.35)
      .from(textItems, { y: 28, autoAlpha: 0, filter: "blur(8px)", duration: 0.8, stagger: 0.09, clearProps: "filter" }, 0.45)
      .from(".hero__picker", { x: 36, autoAlpha: 0, duration: 0.9, clearProps: "opacity,visibility,transform" }, 0.5)
      .from(".thumb", { autoAlpha: 0, duration: 0.5, stagger: 0.09, clearProps: "opacity,visibility" }, 0.75)
      .add(startFloat);
  }

  /* ---------- Cambio de producto a través del vidrio ----------
     direction: 1 si se avanza en la lista, -1 si se retrocede */
  function transition(swap, direction) {
    if (!enabled()) {
      current?.progress(1).kill();
      swap();
      return;
    }

    // Un clic rápido interrumpe la anterior y continúa desde donde estaba
    current?.kill();
    gsap.set([".site-header > *", ".hero__info .eyebrow"], { autoAlpha: 1, x: 0, y: 0 });
    gsap.set([".hero__picker", ".thumb"], { clearProps: "opacity,visibility,transform" });
    startFloat();
    window.Particles?.burst();

    const d = direction;
    const tl = gsap.timeline();
    current = tl;

    // 1. Toda la pantalla se difumina detrás del vidrio.
    //    "to" parte del estado actual: un clic rápido no provoca parpadeos.
    // si el clic interrumpe la entrada, quita el desenfoque que haya quedado
    gsap.set([product, ...textItems], { clearProps: "filter" });

    tl.to(lens, { autoAlpha: 1, "--lens-blur": peakBlur(), duration: 0.45, ease: "power2.out" }, 0)
      .fromTo(sheen,
        { xPercent: -160, skewX: -14 },
        { xPercent: 260, skewX: -14, duration: 1.15, ease: "power2.inOut", immediateRender: false }, 0.08)
      .to(textItems, { y: -18, autoAlpha: 0, duration: 0.3, stagger: 0.025, ease: "power2.in" }, 0.12)
      .to(letters(), { yPercent: -22 * d, autoAlpha: 0, duration: 0.32, stagger: 0.014, ease: "power2.in" }, 0.1)
      .to(product, { x: -70 * d, scale: 0.92, autoAlpha: 0, duration: 0.38, ease: "power2.in" }, 0.12)

      // 2. Se cambia el contenido en el punto de máximo desenfoque
      .add(() => {
        swap();
        tl.add(reveal(d), tl.time());
      }, 0.52);
  }

  // 3. El producto nuevo entra y el vidrio se despeja
  function reveal(d) {
    return gsap.timeline()
      .fromTo(product,
        { x: 80 * d, scale: 0.92, autoAlpha: 0 },
        { x: 0, scale: 1, autoAlpha: 1, duration: 0.8, ease: "expo.out" }, 0)
      .to(lens, { autoAlpha: 0, "--lens-blur": "0px", duration: 0.75, ease: "power2.inOut" }, 0.18)
      .fromTo(letters(),
        { yPercent: 28 * d, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, duration: 0.85, stagger: 0.03, ease: "expo.out" }, 0.08)
      .fromTo(textItems,
        { y: 24, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.65, stagger: 0.06, ease: "power3.out" }, 0.12);
  }

  /* ---------- Profundidad al mover el cursor (solo con mouse) ---------- */
  const follow = {
    turn: gsap.quickTo(tilt, "rotationY", { duration: 0.9, ease: "power3.out" }),
    lift: gsap.quickTo(tilt, "rotationX", { duration: 0.9, ease: "power3.out" }),
    move: gsap.quickTo(tilt, "x", { duration: 0.9, ease: "power3.out" }),
    back: gsap.quickTo(".hero__giant", "x", { duration: 1.2, ease: "power3.out" })
  };

  function look(x, y) {
    follow.turn(x * 12);
    follow.lift(y * -7);
    follow.move(x * 16);
    follow.back(x * -34);
  }

  hero.addEventListener("pointermove", (event) => {
    if (!finePointer.matches || !enabled()) return;
    const box = stage.getBoundingClientRect();
    const clamp = gsap.utils.clamp(-0.5, 0.5);
    look(
      clamp((event.clientX - box.left - box.width / 2) / window.innerWidth),
      clamp((event.clientY - box.top - box.height / 2) / window.innerHeight)
    );
  });
  hero.addEventListener("pointerleave", () => look(0, 0));

  /* ---------- Aparición al hacer scroll ---------- */
  const revealTargets = all(".about > *:not(.values), .values li, .site-footer > *");
  if (enabled() && "IntersectionObserver" in window) {
    gsap.set(revealTargets, { autoAlpha: 0, y: 28 });
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target);
      if (!visible.length) return;
      visible.forEach((element) => observer.unobserve(element));
      gsap.to(visible, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.09, ease: "power3.out" });
    }, { threshold: 0.2 });
    revealTargets.forEach((element) => observer.observe(element));
  }

  reducedMotion.addEventListener("change", () => {
    if (enabled()) {
      startFloat();
      return;
    }
    current?.progress(1);
    stopFloat();
    gsap.set([tilt, ".hero__giant"], { x: 0, rotationX: 0, rotationY: 0 });
    gsap.set(revealTargets, { autoAlpha: 1, y: 0 });
  });

  window.Motion = { transition, intro };
})();

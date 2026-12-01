(() => {
  "use strict";

  /* ---------- Datos de contacto ----------
     whatsapp: solo números con código de país. Si cambia, actualiza
     también el número visible y los enlaces en index.html.
     instagram: URL completa del perfil. Mientras esté vacío, el icono no se muestra. */
  const CONTACT = {
    whatsapp: "50765532747",
    instagram: ""
  };

  /* ---------- Paso 3: productos ---------- */
  const PRODUCTS = [
    {
      id: "limpiador",
      name: "Espuma limpiadora hidratante",
      short: "Limpiador",
      size: "150 mL",
      price: "B/.9.50",
      benefit: "Limpieza suave, sin jalar ni resecar",
      role: "Uso frecuente · Primer paso de la rutina diaria",
      image: "Assets/img/web/limpiador.png",
      alt: "Frasco transparente con dosificador de la espuma limpiadora hidratante Sensitive, 150 mL"
    },
    {
      id: "exfoliante",
      name: "Exfoliante facial en gel",
      short: "Exfoliante",
      size: "75 mL",
      price: "B/.7.95",
      benefit: "Textura en gel con partículas suaves",
      role: "Uso ocasional",
      image: "Assets/img/web/exfoliante.png",
      alt: "Tubo blanco y beige del exfoliante facial Sensitive, 75 mL"
    },
    {
      id: "gel",
      name: "Gel hidratante de aloe",
      short: "Aloe",
      size: "150 mL",
      price: "B/.9.95",
      benefit: "Hidratación ligera para el día a día",
      role: "Uso frecuente · Hidratación ligera",
      image: "Assets/img/web/gel-aloe.png",
      alt: "Mano sosteniendo el tubo verde del gel hidratante de aloe vera Sensitive, 150 mL"
    },
    {
      id: "aceite",
      name: "Aceite facial",
      short: "Aceite",
      size: "20 mL",
      price: "B/.11.50",
      benefit: "Complemento concentrado para tu rutina",
      role: "Complemento concentrado",
      image: "Assets/img/web/aceite.png",
      alt: "Frasco con gotero del aceite facial Sensitive, 20 mL"
    }
  ];

  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const hero = $("inicio");
  const thumbs = $("thumbs");

  let activeId = null;

  // anillo de vidrio que se desliza hasta la miniatura activa
  const ring = document.createElement("span");
  ring.className = "thumbs__ring";
  ring.setAttribute("aria-hidden", "true");

  function moveRing() {
    const active = thumbs.querySelector('.thumb[aria-pressed="true"]');
    if (!active) return;
    ring.style.width = `${active.offsetWidth}px`;
    ring.style.height = `${active.offsetHeight}px`;
    ring.style.transform = `translate(${active.offsetLeft}px, ${active.offsetTop}px)`;
  }

  // una letra por elemento para poder animarlas en cascada
  function setGiantText(word) {
    $("giant-text").replaceChildren(...Array.from(word, (character) => {
      const letter = document.createElement("span");
      letter.className = "letter";
      letter.textContent = character;
      return letter;
    }));
  }

  const whatsappUrl = (text) =>
    `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;

  function setExternal(link, url) {
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener";
  }

  function render(product) {
    $("product-name").textContent = product.name;
    $("product-benefit").textContent = product.benefit;
    $("product-role").textContent = product.role;
    $("product-price").textContent = product.price;
    $("product-size").textContent = product.size;
    setGiantText(product.short);

    const image = $("product-image");
    image.src = product.image;
    image.alt = product.alt;
    image.dataset.product = product.id;

    if (CONTACT.whatsapp) {
      setExternal($("buy-button"), whatsappUrl(`Hola, quiero comprar: ${product.name} (${product.size})`));
    }
  }

  /* ---------- Paso 4: selector ---------- */
  function select(product) {
    if (product.id === activeId) return;
    const firstRender = activeId === null;
    const index = PRODUCTS.indexOf(product);
    const previousIndex = PRODUCTS.findIndex((item) => item.id === activeId);
    activeId = product.id;

    thumbs.querySelectorAll(".thumb").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.product === product.id));
    });

    // (b) color de acento de toda la página y de las partículas
    const accentVar = `--accent-${product.id}`;
    root.style.setProperty("--accent-color", `var(${accentVar})`);
    window.Particles?.setColor(getComputedStyle(root).getPropertyValue(accentVar).trim());

    moveRing();

    // (a) la transición decide en qué momento se cambia el contenido
    if (firstRender) {
      render(product);
    } else {
      window.Motion.transition(() => render(product), index > previousIndex ? 1 : -1);
    }
  }

  PRODUCTS.forEach((product) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "thumb";
    button.dataset.product = product.id;

    const image = document.createElement("img");
    image.src = product.image;
    image.alt = ""; // el nombre visible ya describe el botón

    const label = document.createElement("span");
    label.textContent = product.short;

    button.append(image, label);
    button.setAttribute("aria-label", `Ver ${product.name}`);
    button.addEventListener("click", () => select(product));
    thumbs.append(button);
  });

  if (CONTACT.instagram) {
    setExternal($("link-instagram"), CONTACT.instagram);
    $("link-instagram").parentElement.hidden = false;
  }
  if (CONTACT.whatsapp) setExternal($("link-whatsapp"), whatsappUrl("Hola, Sensitive Skincare"));

  thumbs.append(ring);
  select(PRODUCTS[0]);
  new ResizeObserver(moveRing).observe(thumbs);
  // el anillo se desliza solo después de colocarse la primera vez
  requestAnimationFrame(() => requestAnimationFrame(() => ring.classList.add("is-ready")));

  // espera las fuentes (máx. 800 ms) para que la entrada no salte
  Promise.race([document.fonts.ready, new Promise((done) => setTimeout(done, 800))])
    .then(() => { if (activeId === PRODUCTS[0].id) window.Motion.intro(); });
})();

// Os links, os documentos e o catálogo completo são acessíveis sem JavaScript.
(() => {
  const one = (query, context = document) => context.querySelector(query);
  const all = (query, context = document) => Array.from(context.querySelectorAll(query));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const ease = "cubic-bezier(.2,.74,.23,1)";
  const running = new Map();

  function animate(element, frames, duration, delay = 0) {
    if (!element.animate || reduced.matches) return;
    running.get(element)?.cancel();
    const animation = element.animate(frames, { duration, delay, easing: ease, fill: "backwards" });
    running.set(element, animation);
    const clear = () => {
      if (running.get(element) === animation) running.delete(element);
    };
    animation.onfinish = animation.oncancel = clear;
  }
  reduced.addEventListener("change", () => {
    if (reduced.matches) running.forEach(animation => animation.cancel());
  });

  function disclosure(toggle, region, outside) {
    toggle.hidden = false;
    const open = () => toggle.getAttribute("aria-expanded") === "true";
    const close = () => toggle.setAttribute("aria-expanded", "false");
    toggle.addEventListener("click", () => toggle.setAttribute("aria-expanded", String(!open())));
    document.addEventListener("click", (event) => {
      if ((outside && !region.contains(event.target)) ||
          (region.contains(event.target) && event.target.closest("a"))) close();
    });
    document.addEventListener("focusin", (event) => {
      if (outside && !region.contains(event.target)) close();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && open() && region.contains(document.activeElement)) {
        close();
        toggle.focus();
      }
    });
    matchMedia("(max-width: 860px)").addEventListener("change", close);
  }
  disclosure(one(".nav-toggle"), one(".nav-shell"), true);
  if (one(".toc")) disclosure(one(".toc button"), one(".toc"), false);

  const bar = one(".site-header");
  const progress = one(".reading-progress");
  const links = all(".home .nav-links a[href^='/#'], .toc nav a");
  const targets = links.map(link => document.getElementById(link.hash.slice(1)));
  let active = -1;
  let queued = false;
  function updatePage() {
    queued = false;
    const y = window.scrollY;
    const length = document.documentElement.scrollHeight - innerHeight;
    const fraction = length > 0 ? Math.min(1, Math.max(0, y / length)) : 0;
    const atEnd = length > 0 && length - y < 2;
    let next = -1;
    targets.forEach((target, i) => {
      if (target && (target.getBoundingClientRect().top < 145 || atEnd)) next = i;
    });
    bar.classList.toggle("scrolled", y > 8);
    progress.style.transform = "scaleX(" + fraction + ")";
    if (active === next) return;
    links[active]?.removeAttribute("aria-current");
    active = next;
    const current = links[active];
    if (!current) return;
    current.setAttribute("aria-current", "location");
    const toc = current.closest(".toc");
    if (toc && toc.scrollHeight > toc.clientHeight) {
      const item = current.getBoundingClientRect();
      const box = toc.getBoundingClientRect();
      if (item.bottom > box.bottom || item.top < box.top) {
        toc.scrollTop += item.top - box.top - box.height / 2;
      }
    }
  }
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(updatePage);
  }
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  window.addEventListener("pageshow", schedule);
  if ("ResizeObserver" in window) new ResizeObserver(schedule).observe(document.body);
  updatePage();

  // Somente a área visível consome tempo de animação.
  const hero = one(".hero");
  if (hero) {
    hero.classList.add("animate");
    const button = one(".motion-toggle", hero);
    const assembly = one(".assembly", hero);
    const art = one(".hero-art", hero);
    const pointer = matchMedia("(hover: hover) and (pointer: fine)");
    const reset = () => {
      assembly.style.removeProperty("--sx");
      assembly.style.removeProperty("--sy");
    };
    const motion = () => {
      button.hidden = reduced.matches;
      if (reduced.matches) reset();
    };
    reduced.addEventListener("change", motion);
    motion();
    button.addEventListener("click", () => {
      const paused = hero.classList.toggle("paused");
      button.title = paused ? "Reproduzir animação" : "Pausar animação";
      button.setAttribute("aria-label", button.title);
      reset();
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        hero.classList.toggle("out-of-view", !entry.isIntersecting);
      }).observe(hero);
    }
    art.addEventListener("pointermove", (event) => {
      if (!pointer.matches || reduced.matches || hero.classList.contains("paused")) return;
      const rect = art.getBoundingClientRect();
      assembly.style.setProperty("--sx", (event.clientX - rect.left - rect.width / 2) * .045 + "px");
      assembly.style.setProperty("--sy", (event.clientY - rect.top - rect.height / 2) * .032 + "px");
    }, {passive: true});
    art.addEventListener("pointerleave", reset);
  }

  if ("IntersectionObserver" in window && !reduced.matches) {
    const observer = new IntersectionObserver(entries => {
      let count = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (entry.target.contains(document.activeElement)) continue;
        animate(entry.target, [
          { opacity: .18, translate: "0 22px" },
          { opacity: 1, translate: "0 0" }
        ], 620, Math.min(count++, 3) * 65);
      }
    }, { rootMargin: "0px 0px 34px" });
    all(".catalog-grid > article, .resource-grid > div, .screen-gallery > a, " +
        ".organization > *, .contact-methods article, .app-links, .next-product, .convite")
      .forEach(item => {
        if (item.getBoundingClientRect().top >= innerHeight - 16) observer.observe(item);
      });
  }

  const filters = one(".catalog-filters");
  if (filters) {
    const grid = one(".catalog-grid");
    const products = all("[data-category]");
    const buttons = all("button", filters);
    let selected = "todos";
    function select(category) {
      if (selected === category) return;
      selected = category;
      buttons.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.filter === category)));
      const old = new Map();
      for (const item of products) {
        if (!item.hidden) old.set(item, item.getBoundingClientRect());
        running.get(item)?.cancel();
      }
      const visible = products.filter(item => category === "todos" || item.dataset.category === category);
      products.forEach(item => item.hidden = !visible.includes(item));
      // O destaque ocupa a linha toda; o resto se divide conforme a quantidade.
      const cards = visible.filter(item => item.classList.contains("catalog-card")).length;
      grid.classList.toggle("single", cards === 1);
      if (category === "todos") delete grid.dataset.n; else grid.dataset.n = cards;
      one("#product-count").textContent = visible.length === 1 ? "1 projeto" : visible.length + " projetos";
      const bounds = visible.map(item => item.getBoundingClientRect());
      visible.forEach((item, i) => {
        const before = old.get(item);
        const after = bounds[i];
        if (after.top > innerHeight + 40) return;
        const y = before ? Math.max(-50, Math.min(50, before.top - after.top)) : 24;
        const x = before ? Math.max(-35, Math.min(35, before.left - after.left)) : 0;
        animate(item, [
          { opacity: .42, translate: x + "px " + y + "px" },
          { opacity: 1, translate: "0 0" }
        ], 440, i * 42);
      });
      schedule();
    }
    buttons.forEach(button => button.addEventListener("click", () => select(button.dataset.filter)));
    all('a[href="/#produtos"], a[href="#produtos"]').forEach(link => {
      link.addEventListener("click", () => select("todos"));
    });
    filters.hidden = false;
  }

  const viewer = one("#viewer");
  if (viewer && typeof viewer.showModal === "function") {
    const items = all("[data-preview]");
    const image = one("img", viewer);
    const caption = one("p", viewer);
    let current = 0;
    function display(index) {
      current = (index + items.length) % items.length;
      const link = items[current];
      image.src = link.href;
      image.alt = one("img", link).alt;
      const position = items.length > 1 ? "  ·  " + (current + 1) + " de " + items.length : "";
      caption.textContent = link.dataset.preview + position;
      if (viewer.open) animate(image, [{opacity: .3}, {opacity: 1}], 260);
    }
    items.forEach((link, i) => {
      link.addEventListener("click", event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        display(i);
        viewer.showModal();
      });
    });
    one(".viewer-close", viewer).addEventListener("click", () => viewer.close());
    viewer.addEventListener("click", event => {
      if (event.target === viewer) viewer.close();
    });
    if (items.length > 1) {
      one(".viewer-prev", viewer).addEventListener("click", () => display(current - 1));
      one(".viewer-next", viewer).addEventListener("click", () => display(current + 1));
      viewer.addEventListener("keydown", event => {
        if (event.key === "ArrowLeft") display(current - 1);
        if (event.key === "ArrowRight") display(current + 1);
      });
      let touch;
      image.addEventListener("touchstart", e => touch = e.touches.length === 1 ? e.touches[0] : null,
        {passive: true});
      image.addEventListener("touchend", e => {
        if (!touch || e.touches.length) return;
        const dx = e.changedTouches[0].clientX - touch.clientX;
        const dy = e.changedTouches[0].clientY - touch.clientY;
        if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) display(current + (dx < 0 ? 1 : -1));
        touch = null;
      }, {passive: true});
    }
  }

  const copy = one(".copy-email");
  if (copy && navigator.clipboard?.writeText) {
    copy.hidden = false;
    let timer;
    copy.addEventListener("click", async () => {
      const label = one("span", copy);
      try {
        await navigator.clipboard.writeText(one(".mail-panel a").textContent.trim());
        label.textContent = "E-mail copiado";
      } catch {
        label.textContent = "Selecione o endereço para copiar";
      }
      clearTimeout(timer);
      timer = setTimeout(() => label.textContent = "Copiar e-mail", 3200);
    });
  }
})();

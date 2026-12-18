// O conteúdo e os links do catálogo também funcionam sem JavaScript.
const navigation = document.querySelector(".nav-shell");
const toggle = navigation?.querySelector(".nav-toggle");
if (toggle) {
  toggle.hidden = false;
  const isOpen = () => toggle.getAttribute("aria-expanded") === "true";
  const close = () => toggle.setAttribute("aria-expanded", "false");
  toggle.addEventListener("click", () => {
    toggle.setAttribute("aria-expanded", String(!isOpen()));
  });
  document.addEventListener("click", (event) => {
    if (!navigation.contains(event.target) || event.target.closest("a")) close();
  });
  document.addEventListener("focusin", (event) => {
    if (!navigation.contains(event.target)) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) {
      close();
      toggle.focus();
    }
  });
  window.matchMedia("(max-width: 860px)").addEventListener("change", close);
}

const filters = document.querySelector(".catalog-filters");
if (filters) {
  const products = document.querySelectorAll("[data-category]");
  const buttons = filters.querySelectorAll("button");
  const counter = document.querySelector("#product-count");
  function selectCategory(category) {
    let total = 0;
    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(button.dataset.filter === category));
    }
    for (const product of products) {
      product.hidden = category !== "todos" && product.dataset.category !== category;
      if (!product.hidden) total++;
    }
    counter.textContent = total === 1 ? "1 produto" : total + " produtos";
    document.querySelector(".catalog-grid").classList.toggle("single", total === 1);
  }
  for (const button of buttons) {
    button.addEventListener("click", () => selectCategory(button.dataset.filter));
  }
  for (const link of document.querySelectorAll('a[href="/#produtos"], a[href="#produtos"]')) {
    link.addEventListener("click", () => selectCategory("todos"));
  }
  filters.hidden = false;
}

const viewer = document.querySelector("#viewer");
if (viewer && typeof viewer.showModal === "function") {
  const image = viewer.querySelector("img");
  const caption = viewer.querySelector("p");
  document.querySelectorAll("[data-preview]").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      image.src = link.href;
      image.alt = link.querySelector("img").alt;
      caption.textContent = link.dataset.preview;
      viewer.showModal();
    });
  });
  viewer.querySelector("button").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer) viewer.close();
  });
}

// Palco dos projetos: o ícone aparece, "abre" como um aplicativo e o vídeo do projeto rodando entra no aparelho. No fim volta ao ícone e recomeça.
// Sem JavaScript, com movimento reduzido ou economia de dados, fica a tela parada (a imagem .es-quadro).
(() => {
  const calmo = matchMedia("(prefers-reduced-motion: reduce)"), estreito = matchMedia("(max-width: 650px)");
  if (calmo.matches || navigator.connection?.saveData || !("IntersectionObserver" in window)) return;
  const palcos = new Map();

  function monta(palco, ordem) {
    const tem = palco.dataset.video, tela = palco.querySelector(".es-tela");
    let video = null, vez = 0, prazo = 0, visivel = false, parado = false, primeira = true;
    const espera = ms => new Promise(r => { prazo = setTimeout(r, ms); });
    const classe = (c, v) => palco.classList.toggle(c, v);
    const desiste = () => { parado = true; vez++; clearTimeout(prazo); palco.classList.remove("es-viva", "es-toque", "es-aberta", "es-rodando"); video?.remove(); };

    if (tem) {
      video = document.createElement("video");
      video.muted = video.defaultMuted = video.playsInline = true;
      video.setAttribute("muted", ""); video.setAttribute("playsinline", ""); video.disablePictureInPicture = true; video.preload = "none"; video.tabIndex = -1;
      video.addEventListener("error", desiste);
      video.addEventListener("ended", async () => {
        const eu = ++vez; classe("es-rodando", false); await espera(430); if (eu !== vez) return;
        classe("es-aberta", false); await espera(650); if (eu === vez && visivel) roda();
      });
      tela.append(video);
    }
    classe("es-viva", true);

    const pronto = () => new Promise(r => { if (!video || video.readyState >= 3) r(); else video.addEventListener("canplay", r, { once: true }); });
    function carrega() {
      if (!video) return; const src = estreito.matches && palco.dataset.videoCelular || tem;
      if (video.getAttribute("src") === src) return; video.preload = "auto"; video.src = src;
    }
    async function roda() {
      const eu = ++vez, segue = () => eu === vez && !parado; clearTimeout(prazo); carrega();
      await espera(primeira ? 700 + ordem % 2 * 420 : 900); if (!segue()) return; primeira = false;
      classe("es-toque", true); await espera(190); if (!segue()) return;
      classe("es-toque", false); classe("es-aberta", true);
      if (video && video.currentTime) video.currentTime = 0;
      await Promise.all([espera(880), pronto()]); if (!segue()) return;
      if (video) { try { await video.play(); } catch { if (segue()) desiste(); return; } if (!segue()) { video.pause(); return; } }
      classe("es-rodando", true);
    }
    function olha(v) {
      if (parado || v === visivel) return; visivel = v; const tocando = palco.classList.contains("es-rodando");
      if (v) { if (!tocando) roda(); else video?.play().catch(() => {}); return; }
      if (tocando) { video?.pause(); return; }
      vez++; clearTimeout(prazo); palco.classList.remove("es-toque", "es-aberta");
    }
    function troca() { if (parado || !palco.dataset.videoCelular || !video.src) return; vez++; clearTimeout(prazo); palco.classList.remove("es-toque", "es-aberta", "es-rodando"); video.pause(); if (visivel) roda(); else { video.removeAttribute("src"); video.load(); } }
    palcos.set(palco, { carrega, olha, troca, desiste, volta: () => { if (visivel && palco.classList.contains("es-rodando") && video?.paused && !video.ended) video.play().catch(() => {}); } });
  }

  document.querySelectorAll(".estreia").forEach(monta);
  const perto = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { palcos.get(e.target).carrega(); perto.unobserve(e.target); } }), { rootMargin: "350px 0px" });
  const vendo = new IntersectionObserver(es => es.forEach(e => palcos.get(e.target).olha(e.intersectionRatio >= .3)), { threshold: [0, .3, .31] });
  palcos.forEach((_, p) => { perto.observe(p); vendo.observe(p); });
  estreito.addEventListener("change", () => palcos.forEach(p => p.troca()));
  calmo.addEventListener("change", () => { if (calmo.matches) palcos.forEach(p => p.desiste()); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) palcos.forEach(p => p.volta()); });
})();

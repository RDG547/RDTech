// Abertura: o código é digitado e o resultado aparece ao lado, linha por linha. O nome e a cor que a pessoa escolhe entram nos dois.
(() => {
  const heroi = document.querySelector(".hero"), oficina = document.querySelector(".oficina"); if (!oficina) return;
  const calmo = matchMedia("(prefers-reduced-motion: reduce)");
  const um = (s, c = oficina) => c.querySelector(s), todos = (s, c = oficina) => [...c.querySelectorAll(s)];
  const ic = n => `<svg aria-hidden="true"><use href="/assets/icones.svg#${n}"/></svg>`;
  const cores = { menta: "#1fc9a4", laranja: "#ff8a2b", azul: "#4b83ff", rosa: "#f0588f" };
  let nome = "", cor = "menta";
  const padrao = "Seu negócio", mostra = () => nome || padrao, endereco = () => (mostra().normalize("NFD").replace(/[^a-zA-Z0-9]/g, "").toLowerCase().slice(0, 20) || "seunegocio") + ".com.br";

  // Marcação do código: c chave, t tipo, s texto, n nome do negócio, k cor, f função, r comentário, o resto.
  const L = (...p) => p, arquivos = {
    app: { fim: () => "Publicado na Play Store", linhas: [
      L("c", "class ", "t", "Inicio ", "c", "extends ", "t", "StatelessWidget", "o", " {"), L("t", "  Widget ", "f", "build", "o", "(context) => ", "t", "Tela", "o", "("), L("o", "    marca: ", "s", "'", "n", "", "s", "'", "o", ","), L("o", "    cor: ", "t", "Cores", "o", ".", "k", "", "o", ","), L("o", "    itens: ["),
      L("t", "      Busca", "o", "(dica: ", "s", "'O que você procura?'", "o", "),"), L("t", "      Destaque", "o", "(", "s", "'Novidade da semana'", "o", "),"), L("t", "      Lista", "o", "(produtos, aoTocar: sacola.", "f", "poe", "o", "),"), L("t", "      Botao", "o", "(", "s", "'Fazer pedido'", "o", "),"), L("o", "    ],"), L("o", "  );"), L("o", "}")],
      previa: () => `<div class="pv-app"><div class="pv-barra"><i>9:41</i>${ic("signal")}${ic("wifi")}${ic("battery-full")}</div><header data-l="2"><span>${ic("store")}</span><strong data-nome></strong>${ic("bell")}</header><p class="pv-busca" data-l="5">${ic("search")}O que você procura?</p><div class="pv-destaque" data-l="6"><strong>Novidade da semana</strong><em>${ic("arrow-right")}</em>${ic("gift")}</div><ul data-l="7"><li>${ic("shopping-bag")}<i></i><b>R$ 49</b>${ic("plus")}</li><li>${ic("package")}<i></i><b>R$ 72</b>${ic("plus")}</li><li>${ic("tag")}<i></i><b>R$ 35</b>${ic("plus")}</li></ul><p class="pv-botao" data-l="8">${ic("shopping-cart")}Fazer pedido</p></div>` },
    site: { fim: () => "Publicado em " + endereco(), linhas: [
      L("c", "export default function ", "f", "Site", "o", "() {"), L("c", "  return ", "o", "("), L("o", "    <", "t", "Pagina ", "o", "cor=", "s", '"', "k", "", "s", '"', "o", ">"), L("o", "      <", "t", "Topo ", "o", "marca=", "s", '"', "n", "", "s", '"', "o", " />"), L("o", "      <", "t", "Abertura"), L("o", "        titulo=", "s", '"Feito perto de você"'), L("o", "        botao=", "s", '"Pedir agora"', "o", " />"), L("o", "      <", "t", "Vitrine ", "o", "itens={produtos} />"), L("o", "      <", "t", "WhatsApp ", "o", "numero={loja.zap} />"), L("o", "    </", "t", "Pagina", "o", ">"), L("o", "  );"), L("o", "}")],
      previa: () => `<div class="pv-site"><p class="pv-url">${ic("lock")}<span data-endereco></span></p><header data-l="3"><span>${ic("store")}</span><strong data-nome></strong><i></i><i></i><i></i></header><div class="pv-abre"><h4 data-l="5">Feito perto de você</h4><p class="pv-botao" data-l="6">Pedir agora${ic("arrow-right")}</p>${ic("shopping-bag")}</div><ul data-l="7"><li>${ic("gift")}<i></i></li><li>${ic("package")}<i></i></li><li>${ic("tag")}<i></i></li></ul><span class="pv-zap" data-l="8">${ic("message-circle")}</span></div>` },
    bot: { fim: () => "Atendendo no WhatsApp", linhas: [
      L("r", "// responde sozinho, a qualquer hora"), L("o", "bot.", "f", "quando", "o", "(", "s", "'pedido.novo'", "o", ", (p) => {"), L("o", "  p.", "f", "responde", "o", "(", "s", "'", "n", "", "s", ": pedido recebido!'", "o", ");"), L("o", "  p.", "f", "avisa", "o", "(", "s", "'Chega em 28 minutos.'", "o", ");"), L("o", "});"), L("o", ""), L("o", "bot.", "f", "quando", "o", "(", "s", "'cadê meu pedido'", "o", ", (p) => {"), L("o", "  p.", "f", "mapa", "o", "(entrega.", "f", "onde", "o", "(p));"), L("o", "  p.", "f", "responde", "o", "(", "s", "'Está a 2 ruas daí.'", "o", ");"), L("o", "});")],
      previa: () => `<div class="pv-bot"><header><span>${ic("store")}</span><strong data-nome></strong><small>${ic("bot")}Automático</small></header><p class="eu" data-l="1">Quero 2 marmitas, por favor</p><p data-l="2"><span data-nome></span>: pedido recebido!</p><p data-l="3">Chega em 28 minutos.</p><p class="eu" data-l="6">Cadê meu pedido?</p><div class="pv-mapa" data-l="7"><svg viewBox="0 0 160 74" aria-hidden="true"><path class="rua" d="M-6 58h70V20h52v34h54M64 -6v26M116 54v30M-6 24h70"/><path class="rota" pathLength="1" d="M14 58h50V20h52v34h26"/></svg><b>${ic("bike")}</b></div><p data-l="8">Está a 2 ruas daí.</p></div>` },
    painel: { fim: () => "Atualizando em tempo real", linhas: [
      L("c", "create view ", "t", "vendas_da_semana ", "c", "as"), L("c", "select"), L("f", "  date", "o", "(criado_em) ", "c", "as ", "o", "dia,"), L("f", "  sum", "o", "(total) ", "c", "as ", "o", "vendas,"), L("f", "  count", "o", "(*) ", "c", "as ", "o", "pedidos"), L("c", "from ", "t", "pedidos"), L("c", "where ", "o", "loja = ", "s", "'", "n", "", "s", "'"), L("c", "group by ", "o", "dia"), L("c", "order by ", "o", "dia;")],
      previa: () => `<div class="pv-painel"><header data-l="6"><span>${ic("store")}</span><strong data-nome></strong></header><div class="pv-num"><p data-l="3">${ic("circle-dollar-sign")}<small>Vendas</small><b data-ate="8420">R$ 8.420</b></p><p data-l="4">${ic("receipt")}<small>Pedidos</small><b data-ate="196">196</b></p></div><div class="pv-barras" data-l="7">${[38, 46, 41, 62, 78, 100, 87].map((h, i) => `<i style="--h:${h / 100};--i:${i}"></i>`).join("")}</div><p class="pv-dias" data-l="7">${"STQQSSD".split("").map(d => `<span>${d}</span>`).join("")}</p></div>` }
  };
  const ordem = Object.keys(arquivos), abas = todos("[role=tab]"), codigo = um(".codigo"), previa = um(".previa"), term = um(".terminal-fala"), campo = um("#nome-negocio"), letras = { app: 1, site: 1, bot: 1, painel: 1 };
  Object.entries(arquivos).forEach(([k, a]) => letras[k] = a.linhas.reduce((s, l) => s + l.reduce((q, p, i) => q + (i % 2 ? p.length || 9 : 0), 0) + 4, 0));

  let atual = "", n = 0, feito = 0, fase = "digita", espera = 0, id = 0, ult = 0, visto = false, linhasProntas = -1;
  const texto = t => t === "n" ? mostra() : cor;
  function veste() { todos("[data-nome]").forEach(e => e.textContent = mostra()); todos("[data-endereco]").forEach(e => e.textContent = endereco()); todos(".codigo .n").forEach(e => { if (e.dataset.inteiro) e.textContent = mostra(); }); todos(".codigo .k").forEach(e => { if (e.dataset.inteiro) { e.textContent = cor; } }); oficina.style.setProperty("--cor", cores[cor]); }
  // Monta o código até o caractere n. Só mexe na linha que está sendo escrita.
  function escreve() {
    let resta = n; const linhas = arquivos[atual].linhas;
    for (let i = 0; i < linhas.length; i++) {
      const l = linhas[i]; let custo = 4; for (let j = 1; j < l.length; j += 2) custo += l[j].length || 9;
      if (i <= linhasProntas) { resta -= custo; continue; }
      const li = codigo.children[i]; if (resta <= 0) break; li.classList.add("escrita"); let q = resta, h = "";
      for (let j = 0; j < l.length; j += 2) { const t = l[j], v = t === "n" || t === "k" ? texto(t) : l[j + 1], c = l[j + 1].length || 9; if (q <= 0) break; const parte = q >= c ? v : v.slice(0, Math.max(1, Math.round(v.length * q / c))); h += `<span class="${t}"${q >= c && (t === "n" || t === "k") ? " data-inteiro=1" : ""}>${parte.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</span>`; q -= c; }
      li.innerHTML = h; todos("li.agora", codigo).forEach(x => x !== li && x.classList.remove("agora")); li.classList.add("agora");
      if (resta >= custo) { linhasProntas = i; revela(i); }
      const cx = codigo.parentElement, y = li.offsetTop - codigo.offsetTop + li.offsetHeight + (matchMedia("(max-width: 760px)").matches ? 134 : 14) - cx.clientHeight; if (y > cx.scrollTop) cx.scrollTop = y;
      resta -= custo; if (resta <= 0) break;
    }
  }
  function revela(i) { todos(`[data-l="${i}"]`, previa).forEach(e => { if (e.classList.contains("dentro")) return; e.classList.add("dentro"); todos("[data-ate]", e).forEach(conta); }); }
  function conta(e) { if (calmo.matches) return; const ate = +e.dataset.ate, rs = e.textContent.startsWith("R$"), t0 = performance.now(), anda = t => { const q = Math.min(1, (t - t0) / 900), v = Math.round(ate * (1 - (1 - q) ** 3)).toLocaleString("pt-BR"); e.textContent = rs ? "R$ " + v : v; if (q < 1) requestAnimationFrame(anda); }; requestAnimationFrame(anda); }
  function diz(icone, t, ok) { term.innerHTML = ic(icone) + "<span></span>"; term.lastElementChild.textContent = t; term.classList.toggle("ok", !!ok); term.classList.toggle("roda", icone === "loader-circle"); }
  function abre(k, inteiro) {
    atual = k; n = 0; linhasProntas = -1; fase = "digita"; espera = 0; oficina.dataset.aba = k; oficina.classList.remove("no-ar");
    abas.forEach(a => { const s = a.dataset.k === k; a.setAttribute("aria-selected", String(s)); a.tabIndex = s ? 0 : -1; }); um(".editor-codigo").setAttribute("aria-labelledby", "arq-" + k);
    codigo.innerHTML = arquivos[k].linhas.map(() => "<li></li>").join(""); codigo.parentElement.scrollTop = 0; previa.innerHTML = arquivos[k].previa(); veste(); diz("pencil-line", "Escrevendo " + { app: "o app", site: "o site", bot: "o atendimento", painel: "o painel" }[k]);
    if (inteiro || calmo.matches) tudo(); else acorda();
  }
  function tudo() { n = letras[atual] + 1; escreve(); codigo.parentElement.scrollTop = 0; veste(); fase = "pronto"; espera = 7; publica(); }
  function publica() { codigo.parentElement.scrollTo({ top: 0, behavior: calmo.matches ? "auto" : "smooth" }); oficina.classList.add("no-ar"); diz("circle-check", arquivos[atual].fim(), true); }
  function bate(t) {
    id = 0; const dt = Math.min(.05, Math.max(0, (t - ult) / 1000)); ult = t;
    if (fase === "digita") { n += dt * Math.max(58, letras[atual] / 6.2); escreve(); if (n >= letras[atual]) { fase = "testa"; espera = .9; diz("loader-circle", "Rodando os testes"); } }
    else { espera -= dt; if (espera <= 0) { if (fase === "testa") { fase = "envia"; espera = .9; diz("loader-circle", "Publicando"); } else if (fase === "envia") { fase = "pronto"; espera = 4.2; publica(); } else if (document.activeElement !== campo) abre(ordem[(ordem.indexOf(atual) + 1) % 4]); else espera = 2; } }
    if (visto) id = requestAnimationFrame(bate);
  }
  function acorda() { if (!id && visto && !calmo.matches) { ult = performance.now(); id = requestAnimationFrame(bate); } }

  abas.forEach((a, i) => { a.addEventListener("click", () => abre(a.dataset.k)); a.addEventListener("keydown", e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const p = abas[(i + d + 4) % 4]; p.focus(); abre(p.dataset.k); } }); });
  campo.addEventListener("input", () => { nome = campo.value.trim().slice(0, 24); if (fase === "digita") tudo(); else { espera = Math.max(espera, 6); if (fase === "pronto") publica(); } veste(); dispatchEvent(new CustomEvent("marca", { detail: nome })); });
  todos("[data-cor]").forEach(b => b.addEventListener("click", () => { cor = b.dataset.cor; todos("[data-cor]").forEach(o => o.setAttribute("aria-pressed", String(o === b))); if (fase === "digita") tudo(); espera = Math.max(espera, 6); veste(); }));
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) heroi.addEventListener("pointermove", e => { if (calmo.matches) return; oficina.style.setProperty("--sx", ((e.clientX / innerWidth - .5) * -14).toFixed(1) + "px"); oficina.style.setProperty("--sy", ((e.clientY / innerHeight - .5) * -10).toFixed(1) + "px"); }, { passive: true });
  heroi.classList.add("animate");
  new IntersectionObserver(([e]) => { visto = e.isIntersecting; heroi.classList.toggle("out-of-view", !visto); acorda(); }).observe(heroi);
  // A página já chega com o app pronto no HTML. Depois de um instante o próximo arquivo começa a ser escrito.
  abre("app", true); espera = 3.4;
})();

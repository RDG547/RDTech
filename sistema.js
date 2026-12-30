// Demonstração da página inicial: o app do cliente e o painel do dono dividem o mesmo estado.
// Tudo acontece na memória da página. Nada é enviado nem guardado.
(() => {
  const bancada = document.querySelector(".bancada"); if (!bancada || !window.RDCenas) return;
  const R = window.RDCenas, { calmo } = R;
  const um = (s, c = bancada) => c.querySelector(s), todos = (s, c = bancada) => [...c.querySelectorAll(s)];
  const ic = n => `<svg aria-hidden="true"><use href="/assets/icones.svg#${n}"/></svg>`;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const reais = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const foto = (n, a = "") => `<img src="/assets/demos/${n}.webp" alt="${esc(a)}" loading="lazy" draggable="false">`;
  const hora = (d = new Date()) => d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const espera = ms => new Promise(ok => setTimeout(ok, calmo.matches ? Math.min(ms, 60) : ms));
  const soma = (l, f) => l.reduce((s, x) => s + f(x), 0);

  /* Troca o conteúdo sem perder o foco de quem está usando o teclado. */
  function poe(el, html) {
    const a = document.activeElement, k = a && el.contains(a) ? a.dataset.k : null; el.innerHTML = html;
    if (k) (el.querySelector(`[data-k="${CSS.escape(k)}"]`) || el.querySelector("button"))?.focus({ preventScroll: true });
  }

  /* ───── Desenho dos cílios em miniatura, o mesmo traço da cena grande ───── */
  const cilios = tipo => {
    const w = 60, h = 34, palp = u => { const v = 1 - u; return [w * (.1 * v * v + .88 * u * v + .84 * u * u), h * (.9 * v * v + .84 * u * v + .8 * u * u)]; }; let d = "";
    const fio = (u, abre, l) => { const [x, y] = palp(u), a = -.72 + 1.62 * u + abre, r = h * .92 * (.3 + .34 * Math.sin(u ** .82 * Math.PI * .88)) * l, dx = Math.sin(a), dy = -Math.cos(a), nx = Math.cos(a), ny = Math.sin(a), f = n => n.toFixed(1); d += `M${f(x)} ${f(y)}Q${f(x + dx * r * .58 - nx * r * .03)} ${f(y + dy * r * .58 - ny * r * .03)} ${f(x + dx * r + nx * r * .16)} ${f(y + dy * r + ny * r * .16)}`; };
    const n = { fio: 11, volume: 7, molhado: 6, manutencao: 9 }[tipo]; for (let i = 0; i < n; i++) { const u = .05 + .9 * i / (n - 1); if (tipo === "volume") [-.3, 0, .3].forEach(q => fio(u, q, 1)); else if (tipo === "manutencao") fio(u, 0, i % 3 ? 1 : .45); else fio(u, 0, 1); if (tipo === "molhado" && i < n - 1) fio(u + .075, 0, .5); }
    const p = [0, .25, .5, .75, 1].map(palp); return `<svg class="mini-cilios" aria-hidden="true" viewBox="0 0 60 34"><path stroke-width="${tipo === "molhado" ? 2.4 : 1.4}" d="${d}"/><path stroke-width="1.6" d="M${p[0]}Q${w * .44} ${h * .42} ${p[4]}"/></svg>`;
  };

  /* ───── Os quatro negócios ───── */
  const P = (id, cat, nome, preco, foto, desc) => ({ id, cat, nome, preco, foto, desc, ativo: true });
  const ingr = [["carne", "Carne"], ["queijo", "Queijo"], ["bacon", "Bacon"], ["ovo", "Ovo"], ["cheddar", "Cheddar"], ["calabresa", "Calabresa"], ["catupiry", "Catupiry"], ["salada", "Salada"]];
  const comida = [{ n: "Lúcia M.", i: "1x Montanha, 1x Refrigerante", v: 49, s: "caminho", m: "entrega", p: "pix", t: 24 }, { n: "Rogério", i: "3x X-Burguer", v: 72, s: "caminho", m: "entrega", p: "dinheiro", t: 19 }, { n: "Marina S.", i: "2x X-Tudo", v: 64, s: "preparo", m: "entrega", p: "pix", t: 11 }, { n: "Caio R.", i: "1x Batata com cheddar", v: 26, s: "novo", m: "retirada", p: "cartao", t: 2 }];
  const etapasComida = (ico, nome) => [["receipt", "Recebido"], [ico, nome], ["bike", "A caminho"], ["house", "Entregue"]];
  const negocios = {
    lanche: {
      marca: "Brasa Lanches", base: 1049, nota10: "4,8", ritmo: "31 min", icone: "flame", sub: "Aberto até 23h30", montar: ["sandwich", "Montar"], acao: "Monte o seu lanche", acaoSub: "Camada por camada", capa: "c-x-montanha", cenaMontar: R.lanche, cenaPedido: R.chapaRua,
      cats: [["lanches", "Lanches", "sandwich"], ["porcoes", "Porções", "popcorn"], ["bebidas", "Bebidas", "cup-soda"], ["doces", "Doces", "ice-cream-bowl"]],
      itens: [P("xb", "lanches", "X-Burguer", 22, "c-x-burguer", "Carne, queijo, presunto e batata palha"), P("xt", "lanches", "X-Tudo", 29, "c-x-tudo", "Carne, ovo, bacon, queijo e presunto"), P("xm", "lanches", "Montanha", 36, "c-x-montanha", "3 carnes, ovo, cheddar e calabresa"), P("bc", "porcoes", "Batata com cheddar", 26, "c-batata-cheddar", "Cheddar cremoso e bacon"), P("an", "porcoes", "Anéis de cebola", 16, "c-anel", "10 unidades"), P("ng", "porcoes", "Nuggets", 17, "c-nugget", "12 unidades"), P("lt", "bebidas", "Refrigerante lata", 7, "c-lata", "350 ml, gelado"), P("ag", "bebidas", "Água mineral", 4, "c-agua", "500 ml"), P("ac", "doces", "Açaí com banana", 19, "c-acai", "Copo de 500 ml"), P("br", "doces", "Brownie recheado", 12, "c-brownie", "Doce de leite"), P("bp", "doces", "Bolo de pote", 13, "c-pote", "Chocolate e creme")],
      junto: ["lt", "bc", "br"], etapas: etapasComida("flame", "Na chapa"), semana: [612, 548, 701, 934, 1480, 1622], hoje: 1106, feitos: 27, pag: { pix: 684, cartao: 318, dinheiro: 104 }, top: [["xt", 14], ["bc", 9], ["xb", 8]], outros: comida
    },
    pizza: {
      marca: "Forno da Vila", base: 2317, nota10: "4,9", ritmo: "38 min", icone: "pizza", sub: "Aberto até 0h", montar: ["pizza", "Montar"], acao: "Monte meio a meio", acaoSub: "Um sabor em cada metade", capa: "c-pizza-meia", cenaMontar: R.pizza, cenaPedido: R.fornoCidade,
      cats: [["pizzas", "Pizzas", "pizza"], ["salgados", "Salgados", "utensils"], ["bebidas", "Bebidas", "cup-soda"], ["doces", "Doces", "ice-cream-bowl"]],
      itens: [P("pc", "pizzas", "Calabresa", 52, "c-pizza-calabresa", "Calabresa, cebola e azeitona"), P("pm", "pizzas", "Margherita", 50, "c-pizza-margherita", "Tomate e manjericão"), P("pf", "pizzas", "Frango com catupiry", 56, "c-pizza-frango", "Frango, milho e catupiry"), P("pp", "pizzas", "Portuguesa", 58, "c-pizza-portuguesa", "Presunto, ovo, cebola e azeitona"), P("pt", "salgados", "Pastel com tudo", 15, "c-pastel-tudo", "Carne, queijo, milho e azeitona"), P("pg", "salgados", "Pastel de feira", 10, "c-pastel-grande", "Carne ou queijo"), P("ks", "salgados", "Kit de salgados", 9, "c-kit-salgado", "3 salgados e uma bebida"), P("rf", "bebidas", "Refrigerante 2 litros", 14, "c-refri", "Três sabores"), P("lt", "bebidas", "Refrigerante lata", 7, "c-lata", "350 ml, gelado"), P("mo", "doces", "Morango com leite", 17, "c-morango", "Copo de 500 ml"), P("bp", "doces", "Bolo de pote", 13, "c-pote", "Chocolate e creme")],
      junto: ["rf", "bp", "pt"], etapas: etapasComida("flame", "No forno"), semana: [720, 655, 810, 1190, 2140, 2385], hoje: 1448, feitos: 24, pag: { pix: 902, cartao: 466, dinheiro: 80 }, top: [["pc", 12], ["pf", 8], ["rf", 7]], outros: [{ n: "Priscila", i: "1x Margherita, 1x Calabresa", v: 108, s: "caminho", m: "entrega", p: "pix", t: 27 }, { n: "Seu Jorge", i: "2x Pastel de feira", v: 20, s: "preparo", m: "retirada", p: "dinheiro", t: 14 }, { n: "Rafael P.", i: "1x Portuguesa", v: 64, s: "preparo", m: "entrega", p: "cartao", t: 9 }, { n: "Bia N.", i: "1x Calabresa, 1x Refrigerante", v: 72, s: "novo", m: "entrega", p: "pix", t: 1 }]
    },
    roupa: {
      marca: "Cabide 21", base: 508, nota10: "4,7", ritmo: "2h10", icone: "shirt", sub: "Entrega no mesmo dia", montar: ["shirt", "Arara"], acao: "Monte o look", acaoSub: "Boné, camisa, short e tênis", capa: "v-polo-verde", cenaMontar: R.roupa, cenaPedido: R.pacoteCidade, vitrine: true,
      cats: [["cima", "Camisas", "shirt"], ["baixo", "Shorts", "ruler"], ["pes", "Tênis", "footprints"], ["extra", "Bonés", "tag"]],
      itens: [P("lisa", "cima", "Camiseta lisa", 59.9, "v-lisa-branco"), P("polo", "cima", "Polo de algodão", 89.9, "v-polo-verde"), P("botao", "cima", "Camisa de botão", 119.9, "v-botao-offwhite"), P("tranca", "cima", "Malha trançada", 129.9, "v-tranca-vinho"), P("dry", "baixo", "Short esportivo", 69.9, "v-dry-marinho"), P("bermuda", "baixo", "Bermuda de sarja", 99.9, "v-bermuda-bege"), P("couro", "pes", "Tênis de couro", 199.9, "v-t-couro"), P("corrida", "pes", "Tênis de corrida", 229.9, "v-t-corrida"), P("bone", "extra", "Boné de aba curva", 49.9, "v-bone-aba-preto"), P("bucket", "extra", "Bucket", 59.9, "v-bucket-bege")],
      junto: ["bone", "dry", "couro"], etapas: [["receipt", "Recebido"], ["package", "Separando"], ["bike", "A caminho"], ["house", "Entregue"]], semana: [890, 1240, 765, 1530, 2280, 2910], hoje: 1637.7, feitos: 13, pag: { pix: 899.6, cartao: 738.1, dinheiro: 0 }, top: [["polo", 6], ["lisa", 5], ["dry", 4]], outros: [{ n: "Carol A.", i: "1x Tênis de couro", v: 205.9, s: "caminho", m: "entrega", p: "cartao", t: 31 }, { n: "Diego F.", i: "2x Camiseta lisa", v: 119.8, s: "preparo", m: "retirada", p: "pix", t: 18 }, { n: "Igor M.", i: "1x Polo, 1x Bermuda", v: 195.8, s: "preparo", m: "entrega", p: "pix", t: 12 }, { n: "Thaís L.", i: "1x Malha trançada", v: 135.9, s: "novo", m: "entrega", p: "cartao", t: 4 }]
    },
    estudio: {
      marca: "Estúdio Lume", base: 0, nota10: "5,0", ritmo: "", icone: "sparkles", sub: "Atende com hora marcada", agenda: true, cenaMontar: R.estudio, cats: [],
      itens: [P("fio", "", "Fio a fio", 130, "", "1h30"), P("volume", "", "Volume", 160, "", "2h"), P("molhado", "", "Efeito molhado", 150, "", "1h45"), P("manutencao", "", "Manutenção", 90, "", "1h")],
      semana: [390, 520, 410, 610, 840, 930], hoje: 580, feitos: 4, pag: { pix: 420, cartao: 160, dinheiro: 0 }, top: [["volume", 9], ["fio", 7], ["manutencao", 6]], outros: []
    }
  };
  const nomesPag = { pix: ["qr-code", "Pix"], cartao: ["credit-card", "Cartão"], dinheiro: ["banknote", "Dinheiro"] };
  const dias = []; { const d = new Date(), f = o => new Intl.DateTimeFormat("pt-BR", o).format(d); while (dias.length < 4) { d.setDate(d.getDate() + 1); if (d.getDay() === 0 || (d.getDate() === 1 && d.getMonth() === 0) || (d.getDate() === 25 && d.getMonth() === 11)) continue; dias.push({ dia: d.getDate(), sem: f({ weekday: "short" }).replace(".", ""), longo: f({ weekday: "long", day: "numeric", month: "long" }) }); } }
  const horas = ["9:00", "10:30", "13:00", "14:30", "16:00"];
  const semanaNomes = (() => { const r = [], d = new Date(); for (let i = 6; i >= 0; i--) { const q = new Date(d); q.setDate(d.getDate() - i); r.push([new Intl.DateTimeFormat("pt-BR", { weekday: "short" }).format(q).replace(".", ""), new Intl.DateTimeFormat("pt-BR", { weekday: "long" }).format(q)]); } return r; })();

  const nasce = (id, b) => Object.assign(b, {
    id, aberta: true, vista: "inicio", painel: "pedidos", cat: b.cats[0]?.[0] || "", busca: "", sacola: [], modo: "entrega", paga: "pix", cupom: false, atual: null, nota: 0, conversa: [], registro: [], novos: 0, naoLidas: 0, tam: "M", numero: b.base, media: b.nota10,
    pedidos: b.outros.map((o, i) => ({ num: b.base - b.outros.length + 1 + i, cliente: o.n, resumo: o.i, total: o.v, status: o.s, modo: o.m, pag: o.p, min: o.t })),
    grade: b.agenda ? { "0 9:00": { quem: "Aline", s: "volume" }, "0 14:30": { quem: "Joana", s: "fio" }, "1 10:30": { quem: "Patrícia", s: "manutencao" }, "1 13:00": { quem: "Renata", s: "fio" }, "2 9:00": { quem: "Camila", s: "molhado" }, "2 16:00": { quem: "Vivi", s: "volume" }, "3 13:00": { quem: "Duda", s: "manutencao" }, "3 14:30": { fechado: true } } : null, meus: [], servico: "fio", dia: 0, hora: "13:00", selos: 5, remarca: null
  });
  Object.entries(negocios).forEach(([id, b]) => nasce(id, b));

  /* ───── Peças da página ───── */
  const aparelho = um(".aparelho"), telaApp = um(".tela"), folha = um(".folha"), vivo = um(".vivo"), controles = um(".controles"), rastreio = um(".rastreio"), rastreioInfo = um(".rastreio-info"), navApp = um(".nav-app"), cesta = um(".cesta"), pixFolha = um(".pix-folha"), aviso = um(".aviso-topo"), painel = um(".painel"), corpo = um(".painel-corpo"), menu = um(".painel-menu"), anuncio = um(".aviso-demo"), abas = todos(".negocios [role=tab]"), lados = todos("[data-lado]");
  const palcoMontar = new R.Palco(um(".tela-viva")), palcoPedido = new R.Palco(um(".tela-rastreio"));
  R.ondeCesta(() => { const a = cesta.getBoundingClientRect(), b = palcoMontar.tela.getBoundingClientRect(); return { x: a.left + a.width / 2 - b.left, y: a.top + a.height / 2 - b.top }; });
  let b = null, nomeDado = "", ocupado = false;
  const marca = (n = b) => nomeDado || n.marca;
  const produto = (id, n = b) => n.itens.find(p => p.id === id);
  const estreito = () => getComputedStyle(um(".lados")).display !== "none";

  /* ───── App do cliente ───── */
  const vistas = () => b.agenda ? [["inicio", "house", "Início"], ["montar", "calendar-plus", "Agendar"], ["horarios", "calendar-check", "Horários"], ["cartao", "gift", "Fidelidade"]]
    : [["inicio", b.vitrine ? "store" : "house", b.vitrine ? "Loja" : "Início"], ["montar", ...b.montar], ...(b.vitrine ? [["provador", "person-standing", "Provador"]] : []), ["sacola", "shopping-bag", "Sacola"], ["pedido", b.vitrine ? "package" : "bike", "Pedido"]];
  const qtdSacola = () => soma(b.sacola, i => i.qtd);
  function pintaNav() {
    poe(navApp, vistas().map(([v, i, n]) => { const s = v === "sacola" ? qtdSacola() : v === "horarios" ? b.meus.filter(m => !m.feito).length : v === "pedido" && b.atual && b.atual.status !== "entregue" ? "•" : 0; return `<button type="button" data-k="nav-${v}" data-vai="${v}"${b.vista === v ? ' aria-current="page"' : ""}>${ic(i)}<span>${n}</span>${s ? `<b>${s}</b>` : ""}</button>`; }).join(""));
    um("b", cesta).textContent = qtdSacola(); cesta.hidden = !!b.agenda;
  }
  const cabeca = () => `<header class="app-topo"><span class="app-marca">${ic(b.icone)}</span><div><strong>${esc(marca())}</strong><small>${b.aberta ? ic("clock") + b.sub : ic("lock") + "Fechado agora"}</small></div>${b.agenda ? "" : `<button type="button" class="redondo" data-k="topo-sacola" data-vai="sacola" aria-label="Abrir a sacola">${ic("shopping-bag")}</button>`}</header>`;
  const botaoMais = p => p.ativo ? `<button type="button" class="mais" data-k="mais-${p.id}" data-mais="${p.id}" aria-label="Colocar ${esc(p.nome)} na sacola">${ic("plus")}</button>` : `<span class="esgotado">Esgotado</span>`;
  const telas = {
    inicio() {
      if (b.agenda) {
        const p = b.meus[0];
        return cabeca() + (p ? `<button type="button" class="proximo" data-k="proximo" data-vai="horarios">${ic("calendar-check")}<span><small>Seu próximo horário</small><strong>${dias[p.dia].longo}, ${p.hora}</strong></span>${ic("chevron-right")}</button>` : `<button type="button" class="proximo vazio" data-k="proximo" data-vai="montar">${ic("calendar-plus")}<span><small>Você ainda não tem horário</small><strong>Marcar o primeiro</strong></span>${ic("chevron-right")}</button>`)
          + `<h4>Serviços</h4><ul class="servicos-app">${b.itens.map(s => `<li${s.ativo ? "" : ' class="fora"'}>${cilios(s.id)}<div><strong>${s.nome}</strong><small>${ic("clock")}${s.desc}</small></div><b>${reais(s.preco)}</b>${s.ativo ? `<button type="button" class="mais" data-k="ag-${s.id}" data-agenda="${s.id}" aria-label="Agendar ${s.nome}">${ic("calendar-plus")}</button>` : `<span class="esgotado">Pausado</span>`}</li>`).join("")}</ul>
          <h4>Para durar mais</h4><ul class="cuidados"><li>${ic("droplets")}Lave todo dia com shampoo próprio</li><li>${ic("sparkles")}Penteie de manhã com a escovinha</li><li>${ic("ban")}Evite rímel e demaquilante oleoso</li></ul>`;
      }
      const q = b.busca.trim().toLowerCase(), l = b.itens.filter(p => q ? (p.nome + " " + (p.desc || "")).toLowerCase().includes(q) : p.cat === b.cat);
      return cabeca() + `<label class="busca">${ic("search")}<span class="visually-hidden">Buscar no app</span><input type="search" data-k="busca" data-busca placeholder="${b.vitrine ? "Buscar uma peça" : "Buscar no cardápio"}" value="${esc(b.busca)}" autocomplete="off"></label>
        <button type="button" class="capa" data-k="capa" data-vai="${b.vitrine ? "provador" : "montar"}"><span><strong>${b.acao}</strong><small>${b.acaoSub}</small><em>${ic(b.vitrine ? "person-standing" : b.montar[0])}${b.vitrine ? "Abrir o provador" : "Começar"}</em></span>${foto(b.capa)}</button>
        <div class="cats" role="group" aria-label="Categorias">${b.cats.map(([c, n, i]) => `<button type="button" data-k="cat-${c}" data-cat="${c}" aria-pressed="${!q && c === b.cat}">${ic(i)}<span>${n}</span></button>`).join("")}</div>
        <ul class="${b.vitrine ? "vitrine" : "cardapio"}">${l.map(p => `<li${p.ativo ? "" : ' class="fora"'}>${foto(p.foto)}<div><strong>${p.nome}</strong>${p.desc ? `<small>${p.desc}</small>` : ""}<b>${reais(p.preco)}</b></div>${botaoMais(p)}</li>`).join("") || `<li class="nada">${ic("search")}Nada encontrado com “${esc(b.busca)}”.</li>`}</ul>`;
    },
    sacola() {
      if (!b.sacola.length) return `<div class="vazia">${ic("shopping-bag")}<strong>Sua sacola está vazia</strong><p>Escolha algo e volte aqui para fechar o pedido.</p><button type="button" class="forte" data-k="ver" data-vai="inicio">${ic(b.vitrine ? "store" : "utensils")}${b.vitrine ? "Ver a loja" : "Ver o cardápio"}</button></div>`;
      const c = conta(), junto = b.junto.map(i => produto(i)).filter(p => p.ativo && !b.sacola.some(i => i.id === p.id)).slice(0, 2);
      return `<h3 class="titulo-app">${ic("shopping-bag")}Sua sacola</h3><ul class="itens">${b.sacola.map((i, n) => `<li>${foto(i.foto)}<div><strong>${esc(i.nome)}</strong><small>${esc(i.detalhe || "")}</small><b>${reais(i.preco * i.qtd)}</b>${i.tam ? `<span class="tams" role="group" aria-label="Tamanho de ${esc(i.nome)}">${["P", "M", "G", "GG"].map(t => `<button type="button" data-k="tam-${n}-${t}" data-tam="${n} ${t}" aria-pressed="${t === i.tam}">${t}</button>`).join("")}</span>` : ""}</div><span class="passos"><button type="button" data-k="menos-${n}" data-qtd="${n} -1" aria-label="Tirar um ${esc(i.nome)}">${ic(i.qtd > 1 ? "minus" : "trash-2")}</button><b>${i.qtd}</b><button type="button" data-k="mais-${n}" data-qtd="${n} 1" aria-label="Mais um ${esc(i.nome)}">${ic("plus")}</button></span></li>`).join("")}</ul>
        ${junto.length ? `<div class="junto"><strong>${ic("gift")}Leve junto</strong>${junto.map(p => `<button type="button" data-k="junto-${p.id}" data-mais="${p.id}">${foto(p.foto)}<span>${p.nome}<b>${reais(p.preco)}</b></span>${ic("plus")}</button>`).join("")}</div>` : ""}
        <div class="escolha" role="group" aria-label="Como receber">${[["entrega", "bike", "Entrega"], ["retirada", "store", "Retirar"]].map(([v, i, n]) => `<button type="button" data-k="modo-${v}" data-modo="${v}" aria-pressed="${b.modo === v}">${ic(i)}${n}</button>`).join("")}</div>
        <div class="escolha tres" role="group" aria-label="Forma de pagamento">${Object.entries(nomesPag).map(([v, [i, n]]) => `<button type="button" data-k="pag-${v}" data-pag="${v}" aria-pressed="${b.paga === v}">${ic(i)}${n}</button>`).join("")}</div>
        <button type="button" class="cupom" data-k="cupom" data-cupom aria-pressed="${b.cupom}">${ic("ticket-percent")}<span>${b.cupom ? "Cupom PRIMEIRA10 aplicado" : "Usar o cupom PRIMEIRA10"}</span>${ic(b.cupom ? "check" : "plus")}</button>
        <dl class="contas"><div><dt>Itens</dt><dd>${reais(c.itens)}</dd></div>${c.taxa ? `<div><dt>Entrega</dt><dd>${reais(c.taxa)}</dd></div>` : ""}${c.desc ? `<div><dt>Desconto</dt><dd>−${reais(c.desc)}</dd></div>` : ""}</dl>
        <div class="fecha-pedido"><p><span>Total</span><b>${reais(c.total)}</b></p><button type="button" class="forte" data-k="fechar" data-fechar${b.aberta ? "" : " disabled"}>${b.aberta ? ic(nomesPag[b.paga][0]) + (b.paga === "pix" ? "Pagar com Pix" : b.paga === "cartao" ? "Pagar com cartão" : "Fazer o pedido") : ic("lock") + "Loja fechada agora"}</button></div>`;
    },
    horarios() {
      return `<h3 class="titulo-app">${ic("calendar-check")}Seus horários</h3>` + (b.meus.length ? b.meus.map((m, i) => { const s = produto(m.s), d = dias[m.dia]; return `<article class="cartao-hora${m.feito ? " feito" : ""}"><strong>${s.nome}</strong><div class="cartao-data"><b>${d.dia}</b><span>${d.longo.split(",")[0]}<br>às ${m.hora}</span></div><small>${ic("map-pin")}Rua das Acácias, 48</small><span class="cartao-selo">${ic(m.feito ? "star" : "check")}</span>${m.feito ? "" : `<div class="acoes-hora"><button type="button" data-k="rem-${i}" data-remarca="${i}">${ic("calendar-clock")}Remarcar</button><button type="button" data-k="can-${i}" data-cancela="${i}">${ic("calendar-x")}Cancelar</button></div>`}</article>`; }).join("") + `<p class="nota-app">${ic("sparkles")}Venha sem maquiagem nos olhos e chegue uns 5 minutos antes.</p>` : `<div class="vazia">${ic("calendar-plus")}<strong>Nenhum horário marcado</strong><p>Escolha o serviço, o dia e a hora em três toques.</p><button type="button" class="forte" data-k="marcar" data-vai="montar">${ic("calendar-plus")}Marcar horário</button></div>`);
    },
    cartao() {
      const f = 8 - b.selos;
      return `<h3 class="titulo-app">${ic("gift")}Cartão fidelidade</h3><div class="fidelidade"><strong>${esc(marca())}</strong><p>${f > 0 ? `Faltam ${f} ${f > 1 ? "visitas" : "visita"} para ganhar uma manutenção.` : "Você ganhou uma manutenção!"}</p><ol>${Array.from({ length: 8 }, (_, i) => `<li class="${i < b.selos ? "tem" : ""}">${ic(i < b.selos ? "sparkles" : i === 7 ? "gift" : "circle")}</li>`).join("")}</ol></div><p class="nota-app">${ic("circle-check")}O selo entra sozinho quando o estúdio conclui o atendimento no painel.</p>`;
    }
  };
  const comandos = {
    lanche: () => `<p class="cabeca-cena"><strong>Seu lanche</strong><b>${reais(R.lanche.preco())}</b></p><div class="ingredientes" role="group" aria-label="Ingredientes">${ingr.map(([k, n]) => { const q = R.lanche.n[k]; return `<span class="ingr${q ? " tem" : ""}"><button type="button" data-k="ing-${k}" data-ingr="${k} 1" aria-label="Mais ${n}, ${reais(R.lanche.precos[k])}">${foto("l-" + k)}<small>${n}</small></button>${q ? `<button type="button" class="tira" data-k="tira-${k}" data-ingr="${k} -1" aria-label="Tirar ${n}">${ic("minus")}</button><b>${q}</b>` : ""}</span>`; }).join("")}</div><div class="linha-acao"><button type="button" class="leve" data-k="sorteia" data-sorteia aria-label="Sortear um lanche">${ic("shuffle")}</button><button type="button" class="leve" data-k="camadas" data-camadas aria-label="Ver as camadas">${ic("layers")}</button><button type="button" class="forte" data-k="pede" data-pede>${ic("shopping-bag")}Pôr na sacola</button></div>`,
    pizza: () => `<p class="cabeca-cena"><span class="metades" role="group" aria-label="Metade da pizza">${["1ª metade", "2ª metade"].map((n, i) => `<button type="button" data-k="meia-${i}" data-meia="${i}" aria-pressed="${R.pizza.meia === i}">${ic("pizza")}${n}</button>`).join("")}</span><b>${reais(R.pizza.preco())}</b></p><div class="ingredientes seis" role="group" aria-label="Sabor da metade">${[["calabresa", "Calabresa", "calabresa"], ["margherita", "Margherita", "manjericao"], ["frango", "Frango", "frango"], ["portuguesa", "Portuguesa", "ovo"], ["champignon", "Champignon", "champignon"], ["toscana", "Toscana", "tomate"]].map(([k, n, f]) => `<span class="ingr${R.pizza.escolha[R.pizza.meia] === k ? " tem" : ""}"><button type="button" data-k="sab-${k}" data-sabor="${k}" aria-pressed="${R.pizza.escolha[R.pizza.meia] === k}">${foto("p-" + f)}<small>${n}</small></button></span>`).join("")}</div><div class="linha-acao"><button type="button" class="leve" data-k="gira" data-gira aria-label="Girar a pizza">${ic("rotate-ccw")}</button><button type="button" class="forte" data-k="pede" data-pede>${ic("shopping-bag")}Pôr na sacola</button></div>`,
    roupa: () => { const { p, cor } = R.roupa.atual(), v = produto(p.id), tem = v?.ativo !== false; return `<p class="cabeca-cena"><strong>${p.nome}</strong><b>${reais(v?.preco ?? p.preco)}</b></p><div class="arara-linha"><button type="button" class="leve" data-k="ant" data-anda="-1" aria-label="Peça anterior">${ic("chevron-left")}</button><div class="amostras" role="group" aria-label="Cor">${p.cores.map((c, i) => `<button type="button" style="--cor:${c[1]}" data-k="cor-${i}" data-cor="${i}" aria-label="Cor ${c[2]}" aria-pressed="${i === cor}"></button>`).join("")}</div><button type="button" class="leve" data-k="prox" data-anda="1" aria-label="Próxima peça">${ic("chevron-right")}</button></div><div class="linha-acao"><span class="tams" role="group" aria-label="Tamanho">${["P", "M", "G", "GG"].map(t => `<button type="button" data-k="t-${t}" data-tamanho="${t}" aria-pressed="${t === b.tam}">${t}</button>`).join("")}</span><button type="button" class="forte" data-k="pede" data-pede${tem ? "" : " disabled"}>${tem ? ic("shopping-bag") + "Levar" : "Esgotado"}</button></div>`; },
    provador: () => { const l = R.provador.look(); return `<p class="cabeca-cena"><strong>Look com 4 peças</strong><b>${reais(soma(l, i => i.preco))}</b></p><p class="look-lista">${l.map(i => i.nome).join(", ")}</p><div class="linha-acao"><button type="button" class="leve largo" data-k="look" data-look>${ic("shuffle")}Sortear</button><button type="button" class="forte" data-k="pede" data-pede>${ic("shopping-bag")}Levar o look</button></div>`; },
    estudio: () => `<div class="ingredientes quatro" role="group" aria-label="Serviço">${b.itens.map(s => `<span class="ingr${b.servico === s.id ? " tem" : ""}"><button type="button" data-k="srv-${s.id}" data-servico="${s.id}" aria-pressed="${b.servico === s.id}"${s.ativo ? "" : " disabled"}>${cilios(s.id)}<small>${s.nome}</small></button></span>`).join("")}</div>
      <div class="dias" role="group" aria-label="Dia">${dias.map((d, i) => `<button type="button" data-k="dia-${i}" data-dia="${i}" aria-pressed="${b.dia === i}" aria-label="${d.longo}"><small>${d.sem}</small>${d.dia}</button>`).join("")}</div>
      <div class="horas" role="group" aria-label="Horário">${horas.map(h => { const o = b.grade[b.dia + " " + h]; return `<button type="button" data-k="hora-${h}" data-hora="${h}" aria-pressed="${b.hora === h && !o}"${o ? ` disabled aria-label="${h}, ocupado"` : ""}>${h}</button>`; }).join("")}</div>
      <button type="button" class="forte" data-k="pede" data-marca${b.hora && b.aberta ? "" : " disabled"}>${ic(b.remarca !== null ? "calendar-clock" : "calendar-check")}${!b.aberta ? "Agenda fechada" : !b.hora ? "Escolha um horário" : b.remarca !== null ? "Remarcar" : "Marcar por " + reais(produto(b.servico).preco)}</button>`
  };
  const naCena = () => b.vista === "montar" || b.vista === "provador";
  const pintaControles = () => poe(controles, comandos[b.vista === "provador" ? "provador" : b.id]());
  const conta = () => { const itens = soma(b.sacola, i => i.preco * i.qtd), desc = b.cupom ? Math.round(itens * 10) / 100 : 0, taxa = b.modo === "entrega" ? 6 : 0; return { itens, desc, taxa, total: itens - desc + taxa }; };
  function pintaRastreio() {
    const p = b.atual, tem = !!p; um(".rastreio-vazio").hidden = tem; um(".tela-rastreio").hidden = rastreioInfo.hidden = !tem; if (!tem) return;
    const e = ["novo", "preparo", "caminho", "entregue"].indexOf(p.status), ret = p.modo === "retirada", et = b.etapas.map((x, i) => ret && i === 2 ? ["store", "Pronto"] : ret && i === 3 ? ["circle-check", "Retirado"] : x);
    const frase = [["Pedido recebido", "A loja já viu e vai confirmar."], [et[1][1], b.vitrine ? "Separando as peças do seu pedido." : "Seu pedido está sendo feito agora."], ret ? ["Pode vir buscar", "Está pronto no balcão."] : ["Saiu para entrega", "Acompanhe até a sua porta."], [ret ? "Retirado" : "Entregue", b.nota ? "Obrigado pela avaliação." : "Como foi o pedido?"]][e];
    poe(rastreioInfo, `<p class="rastreio-num">Pedido nº ${p.num} <span>${ic("clock")}${e === 3 ? hora() : "chega em " + [28, 22, 9][e] + " min"}</span></p><h3>${frase[0]}</h3><p>${frase[1]}</p><ol class="etapas" style="--feito:${e / 3}">${et.map(([i, n], j) => `<li class="${j < e || e === 3 ? "ok" : j === e ? "agora" : ""}"><i>${ic(j < e || e === 3 ? "check" : i)}</i><span>${n}</span></li>`).join("")}</ol>${e === 3 ? `<div class="estrelas" role="group" aria-label="Sua avaliação">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-k="nota-${n}" data-nota="${n}" aria-label="${n} ${n > 1 ? "estrelas" : "estrela"}" aria-pressed="${n <= b.nota}">${ic("star")}</button>`).join("")}</div>` : `<button type="button" class="leve largo" data-k="cade" data-pergunta="cade">${ic("message-circle")}Perguntar no WhatsApp</button>`}`);
  }
  function pintaApp() {
    const canvas = naCena(), ras = b.vista === "pedido"; folha.hidden = canvas || ras; vivo.hidden = !canvas; rastreio.hidden = !ras; telaApp.dataset.vista = b.vista;
    if (canvas) { pintaControles(); const c = b.vista === "provador" ? R.provador : b.cenaMontar; if (palcoMontar.cena !== c || !c.pronta) palcoMontar.abre(c).then(ok => { if (!ok) anuncio.textContent = "Não deu para carregar esta parte. Tente de novo."; else if (naCena()) pintaControles(); }); else palcoMontar.mede(); }
    else if (ras) { pintaRastreio(); if (b.atual) palcoPedido.abre(b.cenaPedido); }
    else poe(folha, telas[b.vista]());
    pintaNav();
  }
  function vai(v) { if (b.vista === v) { folha.scrollTo({ top: 0, behavior: "smooth" }); return; } b.vista = v; pixFolha.hidden = true; folha.scrollTop = 0; pintaApp(); if (!calmo.matches) (v === "montar" || v === "provador" ? controles : v === "pedido" ? rastreioInfo : folha).animate([{ opacity: 0, translate: "0 12px" }, { opacity: 1, translate: "0 0" }], { duration: 280, easing: "cubic-bezier(.2,.74,.23,1)" }); }
  function poeNaSacola(i) { const j = b.sacola.find(x => x.nome === i.nome && x.detalhe === i.detalhe && x.tam === i.tam); if (j) j.qtd += i.qtd || 1; else b.sacola.push({ qtd: 1, ...i }); pintaNav(); const alvo = um('[data-vai="sacola"]', navApp), c = naCena() ? cesta : um("svg", alvo); if (!calmo.matches && c) c.animate([{ scale: 1 }, { scale: 1.35 }, { scale: 1 }], { duration: 340, easing: "ease-out" }); anuncio.textContent = i.nome + " na sacola."; }

  /* ───── Pedido: do app para o banco, o WhatsApp e o painel ───── */
  const nos = [["smartphone", "App"], ["server", "Servidor"], ["database", "Banco"], ["message-circle", "WhatsApp"], ["layout-dashboard", "Painel"]];
  function registra(n, no, tecnico, texto) { n.registro.push({ no, tecnico, texto, h: new Date().toLocaleTimeString("pt-BR") }); if (n.registro.length > 40) n.registro.shift(); n.no = no; if (n === b && b.painel === "bastidores") pintaPainel(); }
  function fala(n, de, texto) { n.conversa.push({ de, texto, h: hora() }); if (de === "loja") registra(n, 3, "whatsapp.enviar()", "Mensagem enviada ao cliente"); if (n === b) { if (b.painel === "whatsapp" && (!estreito() || bancada.dataset.lado === "painel")) pintaPainel(); else { b.naoLidas++; pintaMenu(); } } }
  const resumo = l => l.map(i => `${i.qtd}x ${i.nome}`).join(", ");
  async function fechar() {
    if (ocupado || !b.sacola.length || !b.aberta) return; ocupado = true; const n = b, c = conta();
    try {
      if (n.paga !== "dinheiro") {
        const pix = n.paga === "pix"; pixFolha.hidden = false; pixFolha.className = "pix-folha";
        poe(pixFolha, `<h3>${ic(pix ? "qr-code" : "credit-card")}${pix ? "Pague com Pix" : "Aprovando o cartão"}</h3>${pix ? `<svg class="qr" viewBox="-1 -1 27 27" role="img" aria-label="Código de exemplo">${um("#qr-exemplo", document).innerHTML}</svg><p>Código de exemplo, não é uma cobrança.</p>` : `<div class="cartao-credito">${ic("credit-card")}<b>•••• 4417</b></div>`}<strong>${reais(c.total)}</strong><p class="aguarda">${ic("loader-circle")}<span>Aguardando o banco</span></p>`);
        await espera(pix ? 2500 : 1700); pixFolha.classList.add("pago"); um(".aguarda", pixFolha).innerHTML = ic("circle-check") + "<span>Pagamento confirmado</span>"; await espera(1000);
      }
      const p = { num: ++n.numero, cliente: "Você", resumo: resumo(n.sacola), total: c.total, status: "novo", modo: n.modo, pag: n.paga, min: 0, meu: true };
      if (n.id === "roupa") { R.pacoteCidade.pecas = n.sacola.map(i => i.foto); R.carrega(R.pacoteCidade.pecas); }
      n.pedidos.push(p); n.atual = p; n.nota = 0; n.cenaPedido.marca = marca(n); n.cenaPedido.etapa(0); n.novos++;
      n.sacola.forEach(i => { const t = n.top.find(x => x[0] === i.id); if (t) t[1] += i.qtd; }); n.hoje += c.total; n.feitos++; n.pag[n.paga] += c.total; n.sacola = []; n.cupom = false;
      registra(n, 0, "POST /pedidos", `O app enviou o pedido nº ${p.num}`); registra(n, 2, "insert into pedidos", "O banco guardou os itens e o total"); if (n.paga !== "dinheiro") registra(n, 1, n.paga + ".confirmado", "O pagamento foi confirmado");
      if (n === b) { pixFolha.hidden = true; b.vista = "pedido"; pintaApp(); }
      anuncio.textContent = `Pedido ${p.num} feito, ${reais(p.total)}. Ele já apareceu no painel do dono.`;
      luz(1).then(() => { if (n === b) { pintaPainel(p.num); pintaMenu(); selo(); } registra(n, 4, "painel.atualizar()", "O pedido apareceu no painel"); });
      await espera(500); fala(n, "loja", `Oi, ${marca(n)} aqui! Recebemos o pedido nº ${p.num}: ${p.resumo}. Total ${reais(p.total)}${n.paga === "dinheiro" ? ", em dinheiro na entrega" : ", já pago"}.`);
      if (n === b) avisaTopo("Pedido confirmado", "A loja respondeu no WhatsApp"); agenda(n, p);
    } finally { ocupado = false; }
  }
  const prazo = { novo: 4200, preparo: 7500, caminho: 9500 };
  let naTela = false;
  function agenda(n, p) { clearTimeout(p.id); if (p.status === "entregue") return; p.id = setTimeout(() => naTela && !document.hidden ? avanca(n, p) : agenda(n, p), prazo[p.status]); }
  function avanca(n, p) {
    const s = ["novo", "preparo", "caminho", "entregue"], e = s.indexOf(p.status) + 1; if (e > 3) return; p.status = s[e]; registra(n, 2, "update pedidos", `Pedido nº ${p.num}: ${["", "em preparo", p.modo === "retirada" ? "pronto" : "a caminho", "concluído"][e]}`);
    if (p.meu) {
      const ret = p.modo === "retirada"; n.cenaPedido.etapa(ret ? (e === 3 ? 1 : 1) : e); luz(-1);
      fala(n, "loja", [, n.vitrine ? "Estamos separando as suas peças." : `Seu pedido entrou em preparo. Previsão de ${ret ? "20" : "28"} minutos.`, ret ? "Prontinho! Pode vir buscar." : "Saiu para entrega. Dá para acompanhar pelo app.", ret ? "Obrigado pela visita!" : "Entregue! Conte no app como foi."][e]);
      if (n === b) { if (b.vista === "pedido") pintaRastreio(); else avisaTopo(["", "Pedido em preparo", ret ? "Pronto para retirar" : "Saiu para entrega", ret ? "Pedido retirado" : "Pedido entregue"][e], "Toque para acompanhar"); pintaNav(); palcoPedido.acorda(); if (calmo.matches) palcoPedido.desenha(); }
      agenda(n, p);
    }
    if (p.status === "entregue") setTimeout(() => { n.pedidos = n.pedidos.filter(x => x !== p); if (n === b) pintaPainel(); }, p.meu ? 6000 : 1500);
    if (n === b) pintaPainel(p.num);
  }
  /* Conversa: respostas prontas que leem o estado real do pedido. */
  async function pergunta(tipo) {
    const n = b, t = { cade: "Cadê meu pedido?", cardapio: n.agenda ? "Quais são os serviços?" : n.vitrine ? "O que chegou de novo?" : "Me manda o cardápio?", humano: "Quero falar com uma pessoa.", confirma: "Confirmo minha presença.", onde: "Qual é o endereço?" }[tipo]; n.painel = "whatsapp"; if (estreito()) lado("painel"); fala(n, "cliente", t); pintaPainel(); pintaMenu(); await espera(900);
    const p = n.atual, m = n.meus.find(x => !x.feito);
    fala(n, "loja", { cade: !p ? "Não achei pedido aberto no seu número. Quer ver o cardápio?" : `Pedido nº ${p.num}: ${{ novo: "recebido, aguardando a loja confirmar.", preparo: "em preparo, sai em alguns minutos.", caminho: p.modo === "retirada" ? "pronto no balcão." : "a caminho, chega em cerca de 9 minutos.", entregue: "já foi entregue." }[p.status]}`, cardapio: n.itens.filter(i => i.ativo).slice(0, 4).map(i => `${i.nome}, ${reais(i.preco)}`).join("\n") + "\nO resto está no app.", humano: "Certo. Avisei a equipe e alguém já responde por aqui.", confirma: m ? `Presença confirmada para ${dias[m.dia].longo}, às ${m.hora}. Até lá!` : "Você ainda não tem horário marcado. Quer escolher um no app?", onde: "Rua das Acácias, 48, sala 2. Tem vaga na porta." }[tipo]);
  }
  /* Estúdio */
  function marcaHora() {
    if (!b.hora || b.grade[b.dia + " " + b.hora]) return; const s = produto(b.servico), k = b.dia + " " + b.hora, antigo = b.remarca !== null ? b.meus[b.remarca] : null;
    if (antigo) { delete b.grade[antigo.dia + " " + antigo.hora]; b.meus.splice(b.remarca, 1); b.hoje -= produto(antigo.s).preco; b.feitos--; }
    const m = { dia: b.dia, hora: b.hora, s: b.servico }; b.meus.unshift(m); b.grade[k] = { quem: "Você", s: b.servico, meu: true, m }; b.hoje += s.preco; b.feitos++; b.pag.pix += antigo ? 0 : s.preco; b.remarca = null; const h = b.hora; b.hora = ""; R.estudio.pronto(); palcoMontar.acorda(); b.novos++;
    registra(b, 0, "POST /agenda", "O app pediu o horário"); registra(b, 2, "insert into agenda", "O horário ficou reservado"); const n = b;
    fala(n, "loja", `${antigo ? "Horário remarcado" : "Horário confirmado"}: ${s.nome}, ${dias[m.dia].longo}, às ${h}. Na véspera eu mando um lembrete por aqui.`);
    luz(1).then(() => { if (n === b) { pintaPainel(k); pintaMenu(); selo(); } registra(n, 4, "painel.atualizar()", "A agenda do estúdio atualizou"); });
    anuncio.textContent = `${s.nome} marcado para ${dias[m.dia].longo}, às ${h}. O horário já aparece na agenda do estúdio.`; b.vista = "horarios"; pintaApp();
    const c = um(".cartao-hora"); if (c && !calmo.matches) { c.animate([{ clipPath: "inset(100% 0 0 0)", translate: "0 30%" }, { clipPath: "inset(0 0 0 0)", translate: "0 0" }], { duration: 760, easing: "cubic-bezier(.3,0,.2,1)" }); um(".cartao-selo", c).animate([{ opacity: 0, scale: 2.4 }, { opacity: 1, scale: 1 }], { duration: 240, delay: 760, easing: "cubic-bezier(.5,0,.9,.4)", fill: "backwards" }); }
    avisaTopo(antigo ? "Horário remarcado" : "Horário confirmado", "Toque para ver a mensagem");
  }

  /* ───── Painel do dono ───── */
  const abasPainel = () => [["pedidos", b.agenda ? "calendar-days" : "list-checks", b.agenda ? "Agenda" : "Pedidos"], ["financeiro", "chart-column", "Financeiro"], ["catalogo", b.agenda ? "sparkles" : b.vitrine ? "tag" : "utensils", b.agenda ? "Serviços" : b.vitrine ? "Produtos" : "Cardápio"], ["whatsapp", "message-circle", "WhatsApp"], ["bastidores", "code-xml", "Bastidores"]];
  function pintaMenu() { poe(menu, abasPainel().map(([v, i, n]) => { const s = v === "pedidos" && b.painel !== v ? b.novos : v === "whatsapp" && b.painel !== v ? b.naoLidas : 0; return `<button type="button" data-k="pn-${v}" data-painel="${v}"${b.painel === v ? ' aria-current="page"' : ""}>${ic(i)}<span>${n}</span>${s ? `<b>${s}</b>` : ""}</button>`; }).join("")); }
  const colunas = () => [["novo", "bell", "Novos", "check", "Aceitar"], ["preparo", b.vitrine ? "package" : "chef-hat", b.vitrine ? "Separando" : "Em preparo", "bike", "Enviar"], ["caminho", "bike", "A caminho", "circle-check", "Concluir"]];
  const dono = {
    pedidos(novo) {
      if (b.agenda) return `<div class="grade" style="--c:${dias.length}"><span></span>${dias.map(d => `<b>${d.sem} ${d.dia}</b>`).join("")}${horas.map(h => `<b>${h}</b>` + dias.map((d, i) => { const k = i + " " + h, o = b.grade[k]; return !o ? `<button type="button" class="livre" data-k="g-${k}" data-trava="${k}" aria-label="Fechar ${h} de ${d.longo}">${ic("plus")}<span>Livre</span></button>` : o.fechado ? `<button type="button" class="travado" data-k="g-${k}" data-trava="${k}" aria-label="Liberar ${h} de ${d.longo}">${ic("lock")}<span>Fechado</span></button>` : `<div class="reserva${o.meu ? " meu" : ""}${o.feito ? " feito" : ""}${k === novo ? " chegou" : ""}"><strong>${ic(o.meu ? "smartphone" : "user-round")}${esc(o.quem)}</strong><small>${produto(o.s).nome.replace("Manutenção", "Manu&shy;tenção")}</small>${o.meu && !o.feito ? `<button type="button" data-k="c-${k}" data-conclui="${k}">${ic("check")}Concluir</button>` : ""}</div>`; }).join("")).join("")}</div><p class="dica-painel">${ic("hand")}Feche um horário livre e veja ele sumir do app na hora.</p>`;
      return `<div class="resumo-dia"><p>${ic("circle-check")}<b>${b.feitos}</b> pedidos hoje</p><p>${ic("clock")}<b>${b.ritmo}</b> em média</p><p>${ic("star")}<b>${b.media}</b> de avaliação</p></div><div class="quadro">${colunas().map(([s, i, n, ai, an]) => { const l = b.pedidos.filter(p => p.status === s).sort((x, y) => !!y.meu - !!x.meu); return `<section><h4>${ic(i)}${n}<b>${l.length}</b></h4>${l.map(p => `<article class="${p.meu ? "meu" : ""}${p.num === novo ? " chegou" : ""}"><header><strong>nº ${p.num}</strong><span>${ic("clock")}${p.min ? p.min + " min" : "agora"}</span></header><p>${ic(p.meu ? "smartphone" : "user-round")}${p.cliente}</p><small>${esc(p.resumo)}</small><footer><span title="${nomesPag[p.pag][1]}">${ic(nomesPag[p.pag][0])}${reais(p.total)}</span><i title="${p.modo === "entrega" ? "Entrega" : "Retirada"}">${ic(p.modo === "entrega" ? "bike" : "store")}</i></footer><button type="button" data-k="p-${p.num}" data-avanca="${p.num}">${ic(s === "preparo" && p.modo === "retirada" ? "store" : ai)}${s === "preparo" && p.modo === "retirada" ? "Pronto" : an}</button></article>`).join("") || `<p class="sem">${ic("check")}Tudo em dia</p>`}</section>`; }).join("")}</div>`;
    },
    financeiro() {
      const v = [...b.semana, b.hoje], teto = Math.max(...v) * 1.12, tp = soma(Object.values(b.pag), x => x), mt = Math.max(...b.top.map(t => t[1]));
      return `<div class="numeros"><p>${ic("circle-dollar-sign")}<span>${b.agenda ? "Marcado hoje" : "Vendas de hoje"}</span><b>${reais(b.hoje)}</b></p><p>${ic("receipt")}<span>${b.agenda ? "Atendimentos" : "Pedidos"}</span><b>${b.feitos}</b></p><p>${ic("trending-up")}<span>Ticket médio</span><b>${reais(b.hoje / b.feitos)}</b></p></div>
        <figure class="grafico"><figcaption>${ic("chart-column")}Vendas nos últimos 7 dias</figcaption><div class="barras">${v.map((x, i) => `<div class="barra${i === 6 ? " hoje" : ""}" tabindex="0" role="img" aria-label="${semanaNomes[i][1]}: ${reais(x)}"><em>${reais(x)}</em><i style="height:${x / teto * 100}%"></i><span>${i === 6 ? "hoje" : semanaNomes[i][0]}</span></div>`).join("")}</div></figure>
        <div class="duo"><section><h4>${ic("wallet")}Como pagaram</h4>${Object.entries(b.pag).filter(([, x]) => x).map(([k, x]) => `<div class="medida"><span>${ic(nomesPag[k][0])}${nomesPag[k][1]}</span><b>${Math.round(x / tp * 100)}%</b><i style="--v:${x / tp}"></i></div>`).join("")}</section><section><h4>${ic("star")}${b.agenda ? "Mais marcados" : "Mais pedidos"}</h4>${[...b.top].sort((x, y) => y[1] - x[1]).map(([id, q]) => `<div class="medida"><span>${b.agenda ? cilios(id) : foto(produto(id).foto)}${produto(id).nome}</span><b>${q}</b><i style="--v:${q / mt}"></i></div>`).join("")}</section></div>`;
    },
    catalogo: () => `<ul class="lista-dono">${b.itens.map(p => `<li${p.ativo ? "" : ' class="fora"'}>${b.agenda ? cilios(p.id) : foto(p.foto)}<strong>${p.nome}</strong><span class="passos"><button type="button" data-k="pm-${p.id}" data-preco="${p.id} -1" aria-label="Baixar o preço de ${p.nome}">${ic("minus")}</button><b>${reais(p.preco)}</b><button type="button" data-k="pp-${p.id}" data-preco="${p.id} 1" aria-label="Subir o preço de ${p.nome}">${ic("plus")}</button></span><button type="button" class="chave" role="switch" data-k="at-${p.id}" data-ativo="${p.id}" aria-checked="${p.ativo}" aria-label="${p.nome} à venda"><i></i></button></li>`).join("")}</ul><p class="dica-painel">${ic("smartphone")}Mude um preço ou desligue um item e olhe o app do cliente.</p>`,
    whatsapp() {
      const q = b.agenda ? [["confirma", "calendar-check", "Confirmo presença"], ["onde", "map-pin", "Onde fica?"], ["cardapio", "sparkles", "Serviços"]] : [["cade", "map-pin", "Cadê meu pedido?"], ["cardapio", b.vitrine ? "tag" : "utensils", b.vitrine ? "Novidades" : "Cardápio"], ["humano", "headphones", "Falar com alguém"]];
      return `<div class="conversa"><div class="conversa-topo"><span class="app-marca">${ic(b.icone)}</span><strong>${esc(marca())}</strong><small>${ic("bot")}Automático</small></div><div class="falas">${b.conversa.length ? b.conversa.map(m => `<p class="${m.de}">${esc(m.texto).replace(/\n/g, "<br>")}<time>${m.h}${m.de === "loja" ? "" : ic("check")}</time></p>`).join("") : `<div class="sem">${ic("message-circle")}As mensagens aparecem aqui quando um pedido chega. Se quiser, comece a conversa.</div>`}</div><div class="respostas" role="group" aria-label="Perguntar como cliente">${q.map(([k, i, n]) => `<button type="button" data-k="q-${k}" data-pergunta="${k}">${ic(i)}${n}</button>`).join("")}</div></div>`;
    },
    bastidores: () => `<div class="bastidores"><ol class="fluxo">${nos.map(([i, n], j) => `<li class="${b.no === j ? "aceso" : ""}"><i>${ic(i)}</i>${n}</li>`).join("")}</ol><div class="registro" role="log">${b.registro.length ? [...b.registro].reverse().map((r, i) => `<p${i ? "" : ' class="novo"'}><time>${r.h}</time><code>${esc(r.tecnico)}</code><span>${esc(r.texto)}</span></p>`).join("") : `<p class="sem"><time>${hora()}</time><code>aguardando</code><span>Faça um pedido no app para ver o sistema trabalhar.</span></p>`}</div></div>`
  };
  function pintaPainel(novo) {
    um(".painel-nome strong").textContent = marca(); um(".painel-nome .app-marca").innerHTML = ic(b.icone); const c = um("[data-abre]"); c.setAttribute("aria-checked", String(b.aberta)); um("span", c).textContent = b.agenda ? (b.aberta ? "Agenda aberta" : "Agenda fechada") : b.aberta ? "Loja aberta" : "Loja fechada";
    if (b.painel === "pedidos") b.novos = 0; if (b.painel === "whatsapp") b.naoLidas = 0; corpo.dataset.aba = b.painel; const y = corpo.scrollTop; poe(corpo, dono[b.painel](novo)); corpo.scrollTop = y;
    if (b.painel === "whatsapp") { const f = um(".falas"); f.scrollTop = f.scrollHeight; if (!calmo.matches && b.conversa.length) f.lastElementChild.animate([{ scale: .9, opacity: .3 }, { scale: 1, opacity: 1 }], { duration: 260, easing: "cubic-bezier(.2,.74,.23,1)" }); }
    if (novo && !calmo.matches) um(".chegou")?.animate([{ opacity: 0, translate: "-26px 0", scale: .94 }, { opacity: 1, translate: "0 0", scale: 1 }], { duration: 440, easing: "cubic-bezier(.2,1.2,.4,1)" });
  }

  /* ───── Ligação entre os dois lados ───── */
  const fio = um(".fio"), conta1 = um(".fio .conta"), linha = um(".fio .linha"), halo = um(".fio .halo");
  function amarra() { const a = bancada.getBoundingClientRect(), c = aparelho.getBoundingClientRect(), p = painel.getBoundingClientRect(); if (!p.width || !c.width || p.left < c.right) { fio.style.display = "none"; return; } fio.style.display = ""; fio.setAttribute("viewBox", `0 0 ${a.width} ${a.height}`); const x1 = c.right - a.left - 4, x2 = p.left - a.left + 2, y = c.top - a.top + c.height * .42, d = `M${x1} ${y}C${x1 + (x2 - x1) * .6} ${y + 26} ${x2 - (x2 - x1) * .6} ${y - 26} ${x2} ${y}`; linha.setAttribute("d", d); halo.setAttribute("d", d); }
  function luz(s) {
    if (calmo.matches || fio.style.display === "none") return Promise.resolve();
    return new Promise(ok => { const l = linha.getTotalLength(), t0 = performance.now(); fio.classList.add("aceso"); const anda = t => { const q = Math.min(1, (t - t0) / 460), e = q < .5 ? 2 * q * q : 1 - (2 - 2 * q) ** 2 / 2, p = linha.getPointAtLength(l * (s > 0 ? e : 1 - e)); conta1.setAttribute("transform", `translate(${p.x} ${p.y})`); if (q < 1) requestAnimationFrame(anda); else { fio.classList.remove("aceso"); ok(); } }; requestAnimationFrame(anda); });
  }
  function lado(v) { bancada.dataset.lado = v; lados.forEach(l => l.setAttribute("aria-pressed", String(l.dataset.lado === v))); if (v === "painel") { um(".lados b").hidden = true; pintaPainel(); pintaMenu(); } else { palcoMontar.mede(); palcoPedido.mede(); } }
  function selo() { if (estreito() && bancada.dataset.lado !== "painel") um(".lados b").hidden = false; }
  let some; function avisaTopo(t, s) { if (!estreito() && t.startsWith("Pedido confirmado")) return; aviso.innerHTML = ic("message-circle") + `<span><strong>${t}</strong><small>${s}</small></span>`; aviso.hidden = false; clearTimeout(some); some = setTimeout(() => aviso.hidden = true, 4600); if (!calmo.matches) aviso.animate([{ translate: "0 -140%" }, { translate: "0 0" }], { duration: 440, easing: "cubic-bezier(.2,1.2,.4,1)" }); }

  /* ───── Um só lugar ouve todos os toques ───── */
  const refaz = () => { if (!naCena() && b.vista !== "pedido") pintaApp(); else if (naCena()) pintaControles(); };
  const mudaDono = (tec, txt) => { registra(b, 4, tec, txt); luz(-1); refaz(); pintaPainel(); };
  const acoes = {
    vai: v => { if (!ocupado) vai(v); }, cat: v => { b.cat = v; b.busca = ""; pintaApp(); },
    mais: v => { const p = produto(v); if (!p?.ativo) return; poeNaSacola({ id: p.id, nome: p.nome, detalhe: b.vitrine ? "" : p.desc, preco: p.preco, foto: p.foto, tam: b.vitrine && p.cat !== "extra" && p.cat !== "pes" ? "M" : undefined }); if (b.vista === "sacola") pintaApp(); },
    qtd: v => { const [n, d] = v.split(" ").map(Number); b.sacola[n].qtd += d; if (b.sacola[n].qtd < 1) b.sacola.splice(n, 1); pintaApp(); }, tam: v => { const [n, t] = v.split(" "); b.sacola[n].tam = t; pintaApp(); },
    modo: v => { b.modo = v; pintaApp(); }, pag: v => { b.paga = v; pintaApp(); }, cupom: () => { b.cupom = !b.cupom; pintaApp(); }, fechar, agenda: v => { b.servico = v; R.estudio.escolhe(v === "manutencao" ? "fio" : v); vai("montar"); },
    ingr: v => { const [k, d] = v.split(" "); R.lanche.muda(k, +d); palcoMontar.acorda(); pintaControles(); if (calmo.matches) palcoMontar.desenha(); }, sorteia: () => { R.lanche.sorteia(); palcoMontar.acorda(); pintaControles(); }, camadas: () => { R.lanche.toca(); palcoMontar.acorda(); },
    meia: v => { R.pizza.meia = +v; R.pizza.mostra(+v); palcoMontar.acorda(); pintaControles(); if (calmo.matches) palcoMontar.desenha(); }, sabor: v => { R.pizza.poe(R.pizza.meia, v); R.pizza.mostra(R.pizza.meia); palcoMontar.acorda(); pintaControles(); if (calmo.matches) palcoMontar.desenha(); }, gira: () => { R.pizza.alvo = null; R.pizza.v = 7; palcoMontar.acorda(); },
    anda: v => { R.roupa.anda(+v); palcoMontar.acorda(); if (calmo.matches) palcoMontar.desenha(); }, cor: v => { R.roupa.tinge(+v); palcoMontar.acorda(); pintaControles(); if (calmo.matches) palcoMontar.desenha(); }, tamanho: v => { b.tam = v; pintaControles(); }, look: () => { R.provador.sorteia(); palcoMontar.acorda(); },
    async pede() {
      const c = palcoMontar.cena, n = b; if (ocupado || !c?.pronta) return; ocupado = palcoMontar.travado = true; vivo.classList.add("ocupada"); const espera2 = c.pede(); palcoMontar.acorda();
      try { const r = await espera2; if (n !== b) return; (Array.isArray(r) ? r : [r]).forEach((i, k) => { const p = produto(i.id); poeNaSacola({ ...i, foto: i.foto === "pizza" ? "c-pizza-meia" : i.foto, detalhe: i.detalhe || "", preco: p?.preco ?? i.preco, tam: b.vitrine && !(Array.isArray(r) && (k === 0 || k === 3)) ? b.tam : undefined }); }); if (calmo.matches) palcoMontar.desenha(); pintaControles(); }
      finally { ocupado = palcoMontar.travado = false; vivo.classList.remove("ocupada"); }
      if (n === b && naCena()) { await espera(260); if (n === b && naCena() && !guiando) vai("sacola"); }
    },
    servico: v => { b.servico = v; R.estudio.escolhe(v === "manutencao" ? "fio" : v); palcoMontar.acorda(); pintaControles(); if (calmo.matches) palcoMontar.desenha(); }, dia: v => { b.dia = +v; if (!b.hora || b.grade[b.dia + " " + b.hora]) b.hora = horas.find(h => !b.grade[b.dia + " " + h]) || ""; pintaControles(); }, hora: v => { b.hora = v; pintaControles(); }, marca: marcaHora,
    remarca: v => { b.remarca = +v; b.servico = b.meus[+v].s; b.hora = horas.find(h => !b.grade[b.dia + " " + h]) || ""; vai("montar"); }, cancela: v => { const m = b.meus.splice(+v, 1)[0], n = b; delete b.grade[m.dia + " " + m.hora]; b.hoje -= produto(m.s).preco; b.feitos--; registra(b, 2, "delete from agenda", "O horário voltou a ficar livre"); fala(n, "loja", `Seu horário de ${dias[m.dia].longo}, às ${m.hora}, foi cancelado. Quando quiser, é só marcar de novo.`); pintaApp(); pintaPainel(); luz(1); },
    nota: v => { b.nota = +v; b.media = +v > 4 ? "5,0" : b.nota10; pintaRastreio(); registra(b, 2, "insert into avaliacoes", `O cliente deu ${v} ${+v > 1 ? "estrelas" : "estrela"}`); luz(1).then(() => pintaPainel()); }, pergunta,
    painel: v => { b.painel = v; corpo.scrollTop = 0; pintaPainel(); pintaMenu(); }, avanca: v => { const p = b.pedidos.find(x => x.num === +v); if (p) avanca(b, p); },
    preco: v => { const [id, d] = v.split(" "), p = produto(id); p.preco = Math.max(1, p.preco + +d); mudaDono("update produtos", `${p.nome} agora custa ${reais(p.preco)}`); }, ativo: v => { const p = produto(v); p.ativo = !p.ativo; mudaDono("update produtos", `${p.nome} ${p.ativo ? "voltou para o app" : "saiu do app"}`); },
    trava: v => { const f = b.grade[v]; if (f) delete b.grade[v]; else b.grade[v] = { fechado: true }; if (!f && v === b.dia + " " + b.hora) b.hora = horas.find(h => !b.grade[b.dia + " " + h]) || ""; mudaDono("update agenda", f ? "Horário liberado no app" : "Horário fechado no app"); },
    conclui: v => { const g = b.grade[v]; g.feito = g.m.feito = true; b.selos = Math.min(8, b.selos + 1); registra(b, 2, "update fidelidade", "O cliente ganhou um selo"); fala(b, "loja", "Obrigada pela visita! Seu selo de fidelidade já está no app."); luz(-1); if (b.vista === "horarios" || b.vista === "cartao") pintaApp(); else pintaNav(); pintaPainel(); avisaTopo("Você ganhou um selo", "Veja no cartão fidelidade"); },
    abre: () => { b.aberta = !b.aberta; mudaDono("update loja", b.aberta ? "A loja abriu no app" : "A loja fechou no app"); }, lado
  };
  const nomes = Object.keys(acoes);
  bancada.addEventListener("click", e => { const alvo = e.target.closest("button"); if (!alvo || alvo.disabled || !b) return; if (alvo === aviso) { aviso.hidden = true; if (um("strong", aviso).textContent.includes("selo")) return vai("cartao"); if (b.agenda) { b.painel = "whatsapp"; if (estreito()) lado("painel"); pintaPainel(); pintaMenu(); } else if (um("strong", aviso).textContent === "Pedido confirmado") { b.painel = "whatsapp"; lado("painel"); } else vai("pedido"); return; } const n = nomes.find(k => k in alvo.dataset); if (n) acoes[n](alvo.dataset[n]); });
  folha.addEventListener("input", e => { if (!("busca" in e.target.dataset)) return; b.busca = e.target.value; const i = e.target.selectionStart; pintaApp(); const c = um("[data-busca]"); c.focus({ preventScroll: true }); try { c.setSelectionRange(i, i); } catch {} });
  R.pizza.aoTocarMeia = l => acoes.meia(l); R.roupa.aoMirar = () => { if (b?.id === "roupa" && b.vista === "montar") pintaControles(); }; R.provador.aoMudar = () => { if (b?.id === "roupa" && b.vista === "provador") pintaControles(); };

  /* ───── Troca de negócio ───── */
  function abre(id, foco) {
    if (b?.id === id || ocupado) return; b = negocios[id]; bancada.dataset.n = telaApp.dataset.tema = id; abas.forEach(a => { const s = a.dataset.n === id; a.setAttribute("aria-selected", String(s)); a.tabIndex = s ? 0 : -1; if (s && foco) a.focus({ preventScroll: true }); if (s && a.parentElement.scrollWidth > a.parentElement.clientWidth) a.parentElement.scrollTo({ left: a.offsetLeft - 20, behavior: calmo.matches ? "auto" : "smooth" }); });
    aparelho.setAttribute("aria-labelledby", "aba-" + id); aviso.hidden = pixFolha.hidden = true; folha.scrollTop = corpo.scrollTop = 0; if (b.cenaPedido) b.cenaPedido.marca = marca(); pintaApp(); pintaPainel(); pintaMenu(); dispatchEvent(new CustomEvent("demo", { detail: id })); amarra();
  }
  abas.forEach((a, i) => { a.addEventListener("click", () => abre(a.dataset.n)); a.addEventListener("keydown", e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); abre(abas[(i + d + abas.length) % abas.length].dataset.n, true); } }); });
  addEventListener("marca", e => { nomeDado = e.detail; if (!b) return; if (b.cenaPedido) b.cenaPedido.marca = marca(); refaz(); pintaPainel(); });

  /* ───── Demonstração guiada: um dedo faz o pedido inteiro ───── */
  const ver = document.querySelector("[data-guia]"), dedo = um(".dedo"); let guiando = 0;
  const roteiro = {
    lanche: ["nav-montar", 1500, "ing-bacon", "ing-carne", "ing-cheddar", 700, "pede", 1900, "nav-sacola", 500, "junto-lt", 500, "fechar", 4200, "@painel", 5200, "pn-financeiro", 2600, "pn-whatsapp"],
    pizza: ["nav-montar", 1500, "sab-frango", 900, "meia-1", 700, "sab-portuguesa", 1200, "pede", 2000, "nav-sacola", 500, "fechar", 4200, "@painel", 5200, "pn-financeiro", 2600, "pn-whatsapp"],
    roupa: ["nav-provador", 2400, "look", 2300, "pede", 2200, "nav-sacola", 700, "fechar", 4200, "@painel", 5200, "pn-financeiro", 2600, "pn-whatsapp"],
    estudio: ["nav-montar", 1400, "srv-volume", 1200, "dia-1", 600, "hora-9:00", 500, "pede", 2200, "@painel", 1800, "pn-pedidos", 1500, "pn-whatsapp"]
  };
  const textoVer = () => { ver.innerHTML = ic(guiando ? "x" : "play") + `<span>${guiando ? "Parar" : "Ver um pedido completo"}</span>`; };
  function para() { if (!guiando) return; guiando = 0; dedo.hidden = true; textoVer(); }
  async function guia() {
    if (guiando) return para(); const eu = guiando = Date.now(); textoVer(); if (estreito()) lado("app"); aparelho.scrollIntoView({ block: "center", behavior: calmo.matches ? "auto" : "smooth" }); if (b.painel !== "pedidos") acoes.painel("pedidos"); b.sacola = []; b.vista = "inicio"; pintaApp(); await espera(800); let ant = null;
    for (const p of roteiro[b.id]) {
      if (guiando !== eu) return; if (typeof p === "number") { await espera(p); continue; } if (p === "@painel") { if (estreito()) { lado("painel"); painel.scrollIntoView({ block: "center", behavior: "smooth" }); } continue; }
      const alvo = um(`[data-k="${CSS.escape(p)}"]`); if (!alvo || alvo.disabled) continue; if (folha.contains(alvo)) { alvo.scrollIntoView({ block: "nearest" }); const f = folha.getBoundingClientRect(), a = alvo.getBoundingClientRect(); if (a.bottom > f.bottom - 6) folha.scrollTop += a.bottom - f.bottom + 20; }
      const o = bancada.getBoundingClientRect(), r = alvo.getBoundingClientRect(), x = r.left - o.left + r.width / 2, y = r.top - o.top + r.height * .55; dedo.hidden = false; if (!ant) dedo.style.translate = `${x + 60}px ${y + 90}px`; dedo.offsetWidth; dedo.style.translate = `${x}px ${y}px`; ant = 1; await espera(560); if (guiando !== eu) return; dedo.animate([{ scale: 1 }, { scale: .7 }, { scale: 1 }], { duration: 260 }); await espera(120); const vivo2 = um(`[data-k="${CSS.escape(p)}"]`); vivo2?.click(); await espera(420);
    }
    await espera(1400); if (guiando === eu) para();
  }
  ver?.addEventListener("click", () => guia()); bancada.addEventListener("pointerdown", e => { if (guiando && e.isTrusted) para(); }, true);

  /* ───── Começa quando a seção chega perto ───── */
  um("[data-relogio]").textContent = hora(); setInterval(() => um("[data-relogio]").textContent = hora(), 30000);
  bancada.classList.add("viva"); if (ver) { ver.hidden = false; textoVer(); } bancada.dataset.lado = "app"; new ResizeObserver(amarra).observe(bancada);
  new IntersectionObserver(([e]) => { naTela = e.isIntersecting; if (naTela && !b) abre("lanche"); if (!naTela) para(); }, { rootMargin: "300px 0px" }).observe(bancada);
})();

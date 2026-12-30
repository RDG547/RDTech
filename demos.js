// Demonstrações da página inicial. Cada cena é um pedaço de app com física própria.
// O pedido feito no celular passa pelo fio de luz até a mensagem do cliente e o painel do dono.
(() => {
  const bancada = document.querySelector(".bancada");
  if (!bancada || !window.CanvasRenderingContext2D) return;
  const um = (s, c = bancada) => c.querySelector(s);
  const todos = (s, c = bancada) => Array.from(c.querySelectorAll(s));
  const calmo = matchMedia("(prefers-reduced-motion: reduce)");
  const { sin, cos, abs, min, max, sign, sqrt, exp, PI, random, round, floor, hypot } = Math;
  const lim = (v, a, b) => min(b, max(a, v));
  const mistura = (a, b, t) => a + (b - a) * t;
  const faixa = (t, a, b) => lim((t - a) / (b - a), 0, 1);
  const vaiVem = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  const passa = t => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2;
  const recua = t => 2.70158 * t * t * t - 1.70158 * t * t;
  const reais = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const espera = ms => new Promise(ok => setTimeout(ok, calmo.matches ? 0 : ms));

  /* Imagens: só baixam quando a cena vai aparecer. */
  const fotos = {};
  const carrega = nomes => Promise.all(nomes.map(n => fotos[n] ? 0 : new Promise((ok, erro) => {
    const im = new Image();
    im.decoding = "async";
    im.onload = () => { fotos[n] = im; ok(); };
    im.onerror = erro;
    im.src = "/assets/demos/" + n + ".webp";
  })));
  const sombra = (() => {
    const t = document.createElement("canvas"), c = t.getContext("2d"), g = c.createRadialGradient(64, 64, 4, 64, 64, 64);
    t.width = t.height = 128;
    g.addColorStop(0, "#000"); g.addColorStop(.45, "#000a"); g.addColorStop(1, "#0000");
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
    return t;
  })();
  const cobre = (c, im, w, h, foco = 0) => {
    const k = max(w / im.width, h / im.height), a = im.width * k, b = im.height * k;
    c.drawImage(im, (w - a) / 2, (h - b) * foco, a, b);
  };

  /* ───── Lanchonete: cada ingrediente é um corpo com mola, peso e atraso ───── */
  const esp = { pao_baixo: .27, pao_cima: .7, carne: .23, queijo: .045, ovo: .1, bacon: .085, cheddar: .06, salada: .17 };
  class Pilha {
    constructor() { Object.assign(this, { c: [], abre: 0, va: 0, alvoAbre: 0, tomba: 0, vt: 0, amassa: 0, vm: 0, altura: 1.5, vh: 0, lado: 1, serie: 0 }); }
    get vivas() { return this.c.filter(k => !k.saindo); }
    get alvoAltura() { const v = this.vivas; return v.reduce((s, k) => s + k.esp, 0) + max(0, v.length - 1) * this.alvoAbre; }
    get parada() {
      return this.c.every(k => !k.saindo && k.pousou && k.atraso <= 0 && abs(k.z - k.alvo) < .004 && abs(k.vz) < .02 && abs(k.x) < .004) &&
        abs(this.abre - this.alvoAbre) < .002 && abs(this.tomba) < .003 && abs(this.vt) < .02 && abs(this.amassa) < .002 && abs(this.altura - this.alvoAltura) < .004;
    }
    // Compara a pilha antiga com a nova: o que sai voa para o lado, o que entra desliza para o lugar.
    define(novo, deCima = false, passo = .05) {
      const v = this.vivas, n = v.length, m = novo.length, t = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
      for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) t[i][j] = v[i].tipo === novo[j] ? 1 + t[i + 1][j + 1] : max(t[i + 1][j], t[i][j + 1]);
      const r = [], fora = this.c.filter(k => k.saindo);
      let i = 0, j = 0, e = 0;
      while (i < n || j < m) {
        if (i < n && j < m && v[i].tipo === novo[j]) { r.push(v[i]); i++; j++; }
        else if (j < m && (i >= n || t[i][j + 1] >= t[i + 1][j])) {
          const k = { tipo: novo[j], esp: esp[novo[j]], flip: this.serie++ % 2 === 1, z: 0, vz: 0, vx: 0, vr: 0, alfa: 0, novo: true, alvo: 0, tempo: 0, saindo: false, pousou: false, deCima, atraso: e++ * passo };
          k.x = deCima ? (random() - .5) * .3 : 2.7 * (this.lado = -this.lado);
          k.rot = deCima ? k.x : -.35 * sign(k.x);
          r.push(k); j++;
        } else {
          this.lado = -this.lado;
          Object.assign(v[i], { saindo: true, vx: this.lado * (3.6 + (i % 3) * .7), vz: 1.7 + (i % 2) * .8, vr: this.lado * (2.2 + i % 3) });
          r.push(v[i]); i++;
        }
      }
      this.c = fora.concat(r);
      let z = 0;
      for (const k of this.vivas) { k.alvo = z; if (k.novo) { k.z = z + (deCima ? 3.2 : .22); k.novo = false; } z += k.esp; }
    }
    assenta() {
      this.c = this.vivas;
      let z = 0;
      for (const k of this.c) { Object.assign(k, { z, alvo: z, x: 0, rot: 0, vz: 0, vx: 0, alfa: 1, atraso: 0, pousou: true }); z += k.esp + this.alvoAbre; }
      this.abre = this.alvoAbre; this.tomba = this.vt = this.amassa = this.vm = 0; this.altura = this.alvoAltura;
    }
    passo(total) {
      for (let s = total; s > 1e-6; s -= 1 / 240) this.um(min(s, 1 / 240));
      this.c = this.c.filter(k => !(k.saindo && k.tempo > .75));
    }
    um(d) {
      this.va += ((this.alvoAbre - this.abre) * 170 - this.va * 19) * d; this.abre += this.va * d;
      this.vt += (-this.tomba * 120 - this.vt * 7.5) * d; this.tomba += this.vt * d;
      this.vm += (-this.amassa * 460 - this.vm * 17) * d; this.amassa += this.vm * d;
      this.vh += ((this.alvoAltura - this.altura) * 90 - this.vh * 17) * d; this.altura += this.vh * d;
      const chegando = this.c.some(k => !k.saindo && !k.pousou && k.tipo !== "pao_cima");
      let z = 0;
      for (const k of this.c) {
        k.tempo += d;
        if (k.saindo) { k.vz -= 15 * d; k.z += k.vz * d; k.x += k.vx * d; k.rot += k.vr * d; k.alfa = lim(1 - (k.tempo - .3) / .4, 0, 1); continue; }
        k.tempo = 0; k.alvo = z; z += k.esp + this.abre;
        let alvo = k.alvo;
        if (k.tipo === "pao_cima" && chegando && !k.deCima) alvo += .5;
        if (k.atraso > 0) { k.atraso -= d; k.z = alvo + (k.deCima ? 3.2 : .22); continue; }
        k.alfa = min(1, k.alfa + d * 14);
        if (k.deCima && !k.pousou) {
          k.vz -= 30 * d; k.z += k.vz * d; k.x += -k.x * 7 * d; k.rot += -k.rot * 5 * d;
          if (k.z <= alvo) { k.z = alvo; this.pousa(k, k.vz * -.028); k.vz *= -.16; }
          continue;
        }
        k.vz += ((alvo - k.z) * 330 - k.vz * 23) * d; k.z += k.vz * d;
        k.vx += (-k.x * 210 - k.vx * 22) * d; k.x += k.vx * d; k.rot += -k.rot * 13 * d;
        if (!k.pousou && abs(k.x) < .1) this.pousa(k, .035 + k.esp * .16);
      }
    }
    pousa(k, f) { k.pousou = true; this.vm += min(f, .11) * 21; }
    desenha(c, bx, by, u, sombraF = 1) {
      const q = 1 - lim(this.amassa, -.2, .25), topo = max(this.altura, .9);
      if (sombraF > 0 && this.c.length) {
        const v = this.vivas[0];
        c.globalAlpha = .7 * sombraF * (v ? lim(1 - abs(v.z - v.alvo) / 2.4, 0, 1) : 0);
        c.drawImage(sombra, bx + u * .06 - u * 1.48, by - u * .42, u * 2.95, u * .98);
      }
      let abaixo = null;
      for (const k of this.c) {
        if (k.alfa <= 0) continue;
        const f = k.z / topo, x = bx + (k.x + this.tomba * f * abs(f) * .9) * u, y = by - k.z * .966 * u * q;
        if (!k.saindo && k.pousou && abaixo !== null) {
          c.globalAlpha = .62 * (1 - lim((k.z - abaixo) / .3, 0, 1) * .8);
          c.drawImage(sombra, x - u * 1.21, y + u * .02 - u * .37, u * 2.42, u * .74);
        }
        c.globalAlpha = k.alfa;
        c.save(); c.translate(x, y); if (k.rot) c.rotate(k.rot + this.tomba * f * .12);
        c.scale((k.flip ? -1 : 1) * (1 + this.amassa * .35), q);
        c.drawImage(fotos["l-" + k.tipo.replace("_", "-")], -1.5 * u, -1.25 * u, 3 * u, 1.9 * u);
        c.restore();
        if (!k.saindo) abaixo = k.z + k.esp;
      }
      c.globalAlpha = 1;
    }
  }

  const lanche = {
    fotos: ["chapa", "sacola", "sacola-frente", "l-pao-baixo", "l-pao-cima", "l-carne", "l-queijo", "l-cheddar", "l-bacon", "l-salada", "l-ovo"],
    p: new Pilha(), voo: -1,
    extras: { salada: 2, queijo: 3, bacon: 4, ovo: 3, cheddar: 3 },
    escolha: new Set(["salada", "queijo"]),
    camadas() { const t = this.escolha; return ["pao_baixo", t.has("salada") && "salada", "carne", t.has("queijo") && "queijo", t.has("bacon") && "bacon", t.has("ovo") && "ovo", t.has("cheddar") && "cheddar", "pao_cima"].filter(Boolean); },
    preco() { let v = 16; this.escolha.forEach(k => v += this.extras[k]); return v; },
    entra() { this.p.c = []; this.voo = -1; this.p.define(this.camadas(), true, .085); if (calmo.matches) this.p.assenta(); mostraPreco("lanche", this.preco()); },
    troca(k, liga) { liga ? this.escolha.add(k) : this.escolha.delete(k); this.p.define(this.camadas()); if (calmo.matches) this.p.assenta(); mostraPreco("lanche", this.preco()); },
    mede(w, h) { this.x = w / 2; this.y = h * .815; },
    u(w) { return min(w / 2.62, (this.y - 74) / (this.p.altura * .966 + .5)); },
    passo(dt) {
      if (this.voo >= 0) { this.voo += dt / 1.35; if (this.voo >= 1) { this.voo = -1; this.fim(); } return false; }
      this.p.passo(dt); return this.p.parada;
    },
    pinta(c, w, h) {
      const im = fotos.chapa, ih = max(this.y / .515, h), iw = ih * im.width / im.height, k = max(1, w / iw);
      c.drawImage(im, (w - iw * k) / 2, 0, iw * k, ih * k);
      const g = c.createLinearGradient(0, 0, 0, 90); g.addColorStop(0, "#0a0605d9"); g.addColorStop(1, "#0a060500"); c.fillStyle = g; c.fillRect(0, 0, w, 90);
      if (this.voo < 0) { this.p.desenha(c, this.x, this.y, this.u(w)); return; }
      // O lanche entra na sacola e a sacola voa para o contador lá em cima.
      const t = this.voo, us = w * .29, sobe = passa(faixa(t, 0, .24)), vai = vaiVem(faixa(t, .66, 1)), alvo = lugarDaCesta();
      const fx = mistura(this.x, alvo.x, vai), fy = mistura(this.y + 6 + (1 - sobe) * h * .5, alvo.y + 12, vai) - sin(vai * PI) * 40, bate = sin(faixa(t, .5, .66) * PI) * .12;
      const sacola = nome => { c.save(); c.scale(1 + bate * .5, 1 - bate); c.drawImage(fotos[nome], -1.3 * us, -2.14 * us, 2.6 * us, 2.6 * us); c.restore(); };
      c.save(); c.translate(fx, fy); c.scale(mistura(1, .12, vai), mistura(1, .12, vai)); c.rotate(sin(vai * PI) * .25);
      // Primeiro o lanche sobe acima da boca da sacola, depois cai dentro dela.
      const q = faixa(t, .06, .54), alto = q < .52, ul = mistura(this.u0, us * min(.47, 1.36 / this.p.alvoAltura), vaiVem(faixa(t, .06, .34)));
      const ly = alto ? mistura(this.y - fy, -us * 2.5, vaiVem(q / .52)) : mistura(-us * 2.5, -us * .42, ((q - .52) / .48) ** 2);
      const poeLanche = () => { c.save(); if (!alto) { c.beginPath(); c.rect(-2000, -4000, 4000, 4000); c.clip(); } this.p.desenha(c, 0, ly, ul, 0); c.restore(); };
      sacola("sacola");
      if (!alto && t < .62) poeLanche();
      sacola("sacola-frente");
      if (alto) poeLanche();
      c.restore();
    },
    arrasta(dx) { this.p.vt += dx * .035; },
    toca() { this.p.alvoAbre = this.p.alvoAbre ? 0 : .24; clearTimeout(this.fecha); if (this.p.alvoAbre) this.fecha = setTimeout(() => { this.p.alvoAbre = 0; acorda(); }, 2600); if (calmo.matches) this.p.assenta(); },
    pede() {
      const nomes = { salada: "salada", queijo: "queijo", bacon: "bacon", ovo: "ovo", cheddar: "cheddar" }, com = [...this.escolha].map(k => nomes[k]);
      const pedido = { valor: this.preco(), item: com.length ? "Lanche com " + lista(com) : "Lanche simples", fala: n => `Pedido nº\u00a0${n} recebido! ${com.length ? "Lanche com " + lista(com) : "Lanche simples"}, ${reais(this.preco())}. Já foi para a chapa.` };
      this.p.alvoAbre = 0; this.p.assenta(); this.u0 = this.u(W);
      return new Promise(ok => {
        this.fim = () => { this.p.c = []; this.p.define(this.camadas(), true, .085); if (calmo.matches) this.p.assenta(); ok(pedido); };
        if (calmo.matches) this.fim(); else this.voo = 0;
      });
    }
  };

  /* ───── Pizzaria: meio a meio, com o recheio caindo de verdade ───── */
  const med = { presunto: [.175, 6], frango: [.18, 7], calabresa: [.132, 9], tomate: [.15, 6], ovo: [.135, 6], cebola: [.15, 5], champignon: [.115, 8], bacon: [.15, 7], catupiry: [.115, 7], azeitona_preta: [.055, 9], manjericao: [.12, 5], milho: [.1, 7] };
  const sabores = {
    calabresa: { nome: "calabresa", preco: 52, ing: ["calabresa", "cebola", "azeitona_preta"] },
    margherita: { nome: "margherita", preco: 50, ing: ["tomate", "manjericao"] },
    frango: { nome: "frango com catupiry", preco: 56, ing: ["frango", "milho", "catupiry"] },
    portuguesa: { nome: "portuguesa", preco: 58, ing: ["presunto", "ovo", "cebola", "azeitona_preta"] },
    champignon: { nome: "champignon com bacon", preco: 60, ing: ["bacon", "champignon"] }
  };
  const sorteio = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pizza = {
    fotos: ["forno", "p-base", ...Object.keys(med).map(k => "p-" + k.replace("_", "-"))],
    lados: [[], []], escolha: ["calabresa", "margherita"], meia: 0, giro: 0, v: 0, alvo: null, quica: 0, vq: 0, corte: 0, abre: 0, saida: -1, s: 0,
    preco() { return max(sabores[this.escolha[0]].preco, sabores[this.escolha[1]].preco); },
    entra() { this.saida = -1; this.corte = this.abre = 0; this.lados = [[], []]; this.poe(0, this.escolha[0]); this.poe(1, this.escolha[1]); mostraPreco("pizza", this.preco()); },
    // Sorteia as peças na metade e depois afasta uma da outra até ficar bem distribuído.
    gera(lado, nome) {
      const s = sabores[nome], a = sorteio([...nome].reduce((h, c) => h * 31 + c.charCodeAt(0) & 0xFFFFFF, lado * 977 + 5)), r = [], antes = [], f = lado ? -1 : 1;
      let k = 0;
      for (const g of s.ing) {
        const [raio, n0] = med[g], n = round(n0 * (s.ing.length > 2 ? .8 : 1)), lm = .8 - raio, chao = raio * .72 + .012, alc = 1.12 * sqrt(PI * lm * lm / 2 / n);
        const cabe = ([x, y]) => { y = max(y, chao); const d = hypot(x, y); if (d > lm) { x *= lm / d; y *= lm / d; } return [x, max(y, chao)]; };
        const m = Array.from({ length: n }, () => { const g2 = a() * PI, d = sqrt(a()) * lm; return cabe([cos(g2) * d, sin(g2) * d]); });
        for (let it = 0; it < 90; it++) for (let i = 0; i < n; i++) {
          let ex = 0, ey = 0;
          for (let j = 0; j < n; j++) if (j !== i) { const dx = m[i][0] - m[j][0], dy = m[i][1] - m[j][1], q = max(hypot(dx, dy), .02); if (q < alc) { ex += dx / q * (alc - q); ey += dy / q * (alc - q); } }
          for (const o of antes) { const dx = m[i][0] - o[0], dy = m[i][1] - o[1], q = max(hypot(dx, dy), .05); if (q < alc * .6) { ex += dx / q * (alc * .6 - q) * .5; ey += dy / q * (alc * .6 - q) * .5; } }
          const z = .35 * (1 - it / 120); m[i] = cabe([m[i][0] + ex * z, m[i][1] + ey * z]);
        }
        for (const p of m) { antes.push(p); r.push({ g, x: p[0] * f, y: p[1] * f, giro: a() * 2 * PI, raio: raio * (.92 + a() * .16), atraso: k++ * .019, z: 1.7 + a() * .5, vz: 0, vx: 0, vy: 0, vr: 0, t: 0, pousou: false, saindo: false }); }
      }
      return r;
    },
    poe(lado, nome) {
      this.escolha[lado] = nome;
      for (const p of this.lados[lado]) if (!p.saindo) Object.assign(p, { saindo: true, t: 0, vz: 1.9 + (this.s++ % 4) * .35, vx: p.x * 2.6, vy: p.y * 2.6, vr: (this.s % 2 ? 1 : -1) * 6 });
      const novas = this.gera(lado, nome);
      if (calmo.matches) { this.lados[lado] = novas; novas.forEach(p => { p.z = 0; p.atraso = 0; p.pousou = true; }); } else this.lados[lado].push(...novas);
    },
    mostra(lado) { const q = lado ? 0 : PI; this.alvo = this.giro + (((q - this.giro + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI); if (calmo.matches) { this.giro = this.alvo; this.alvo = null; } },
    mede(w, h) { this.x = w / 2; this.r = min(w * .415, (h - 92) / 2.12); this.y = 74 + (h - 84) / 2; },
    passo(dt) {
      if (this.saida >= 0) {
        this.saida += dt / 1.5; const t = this.saida;
        this.corte = vaiVem(faixa(t, 0, .3)); this.abre = passa(faixa(t, .3, .55)) * .075 * (1 - vaiVem(faixa(t, .78, 1)));
        if (t >= 1) { this.saida = -1; this.corte = this.abre = 0; this.fim(); }
      }
      for (let s = dt; s > 1e-6; s -= 1 / 180) {
        const d = min(s, 1 / 180);
        if (this.alvo !== null) { this.v += ((this.alvo - this.giro) * 70 - this.v * 14) * d; if (abs(this.alvo - this.giro) < .003 && abs(this.v) < .02) { this.giro = this.alvo; this.v = 0; this.alvo = null; } }
        else this.v *= exp(-1.7 * d);
        if (!preso) this.giro += this.v * d;
        this.vq += (-this.quica * 420 - this.vq * 17) * d; this.quica += this.vq * d;
        for (const l of this.lados) for (const p of l) {
          if (p.saindo) { p.t += d; p.vz -= 9 * d; p.z += p.vz * d; p.x += p.vx * d; p.y += p.vy * d; p.giro += p.vr * d; continue; }
          if (p.pousou) continue;
          if (p.atraso > 0) { p.atraso -= d; continue; }
          p.vz -= 13 * d; p.z += p.vz * d;
          if (p.z <= 0) { p.z = 0; if (p.vz < -2.4) { p.vz *= -.2; this.vq += .05 * p.raio / .13; } else { p.vz = 0; p.pousou = true; } }
        }
      }
      this.lados = this.lados.map(l => l.filter(p => !(p.saindo && p.t > .6)));
      return this.saida < 0 && abs(this.v) < .01 && this.alvo === null && abs(this.quica) < .002 && abs(this.vq) < .02 && this.lados.every(l => l.every(p => p.pousou && !p.saindo));
    },
    corpo(c) {
      const { x: ox, y: oy, r, giro } = this;
      c.save(); c.translate(ox, oy); c.scale(1 + this.quica * .4, 1 + this.quica * .4); c.rotate(giro); c.drawImage(fotos["p-base"], -r, -r, 2 * r, 2 * r); c.restore();
      const cg = cos(giro), sg = sin(giro);
      for (const fase of [0, 1]) for (const l of this.lados) for (const p of l) {
        const noAr = p.z > .001 || p.saindo;
        if ((fase === 1) !== noAr || (!p.pousou && p.atraso > 0)) continue;
        const x = ox + (p.x * cg - p.y * sg) * r, y = oy + (p.x * sg + p.y * cg) * r, im = fotos["p-" + p.g.replace("_", "-")], l2 = p.raio * r * (1 + p.z * .5) * 2, a = l2 * im.height / im.width;
        if (!p.saindo) { const q = p.raio * r * (1.42 + p.z * .5); c.globalAlpha = .55 * lim(1 - p.z / 1.6, 0, 1); c.drawImage(sombra, x - q, y + r * .012 - q, 2 * q, 2 * q); }
        c.globalAlpha = p.saindo ? lim(1 - (p.t - .3) / .3, 0, 1) : 1;
        c.save(); c.translate(x, y - p.z * .42 * r); c.rotate(giro + p.giro); c.drawImage(im, -l2 / 2, -a / 2, l2, a); c.restore();
      }
      c.globalAlpha = 1;
    },
    pinta(c, w, h) {
      cobre(c, fotos.forno, w, h, .5);
      c.fillStyle = "#1206037a"; c.fillRect(0, 0, w, h);
      const g = c.createRadialGradient(this.x, this.y, this.r * .4, this.x, this.y, this.r * 1.5); g.addColorStop(0, "#ff8a2b47"); g.addColorStop(1, "#ff8a2b00"); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.globalAlpha = .75; c.drawImage(sombra, this.x - this.r * 1.25, this.y - this.r * 1.08, this.r * 2.5, this.r * 2.5); c.globalAlpha = 1;
      if (this.abre > .001) for (let i = 0; i < 8; i++) {
        const a = i * PI / 4 + this.giro % (PI / 4), m = a + PI / 8, k = this.r * 1.6;
        c.save(); c.translate(cos(m) * this.r * this.abre, sin(m) * this.r * this.abre);
        c.beginPath(); c.moveTo(this.x, this.y); c.lineTo(this.x + cos(a) * k, this.y + sin(a) * k); c.lineTo(this.x + cos(a + PI / 4) * k, this.y + sin(a + PI / 4) * k); c.closePath(); c.clip();
        this.corpo(c); c.restore();
      } else this.corpo(c);
      if (this.corte > 0 && this.abre < .004) {
        c.save(); c.translate(this.x, this.y); c.rotate(this.giro % (PI / 4)); c.strokeStyle = "#7a2408cc"; c.lineWidth = this.r * .014;
        for (let i = 0; i < 4; i++) { const a = i * PI / 4, x = cos(a) * this.r * .985, y = sin(a) * this.r * .985; c.beginPath(); c.moveTo(-x, -y); c.lineTo(-x + 2 * x * this.corte, -y + 2 * y * this.corte); c.stroke(); }
        c.restore();
      }
      // Marca a metade que está sendo montada.
      c.save(); c.translate(this.x, this.y); c.rotate(this.giro + (this.meia ? PI : 0)); c.strokeStyle = "#ffd98a"; c.lineWidth = 3; c.lineCap = "round"; c.globalAlpha = this.saida < 0 ? .95 : 0;
      c.beginPath(); c.arc(0, 0, this.r * 1.045, .12, PI - .12); c.stroke(); c.restore();
    },
    arrasta(dx, dy, vx) { this.alvo = null; this.giro -= dx / this.r * .9; this.v = -vx / this.r * .9; },
    toca(x, y) { const a = Math.atan2(y - this.y, x - this.x) - this.giro, lado = sin(a) >= 0 ? 0 : 1; if (hypot(x - this.x, y - this.y) < this.r) escolheMeia(lado); },
    pede() {
      const [a, b] = this.escolha.map(k => sabores[k].nome), item = a === b ? "Pizza de " + a : `Pizza meia ${a}, meia ${b}`, valor = this.preco();
      return new Promise(ok => {
        this.fim = () => ok({ valor, item, fala: n => `Pedido nº\u00a0${n} confirmado! ${item}, ${reais(valor)}. Avisamos quando sair do forno.` });
        if (calmo.matches) this.fim(); else { this.alvo = null; this.v = 0; this.saida = 0; }
      });
    }
  };

  /* ───── Loja de roupas: arara com cabides que balançam ───── */
  class Pendulo {
    constructor(k, d) { this.k = k; this.d = d; this.a = 0; this.w = 0; }
    passo(dt, e) { for (let s = dt; s > 1e-6; s -= 1 / 180) { const d = min(s, 1 / 180); this.w += (e - this.k * this.a - this.d * this.w) * d; this.a += this.w * d; } }
    get quieto() { return abs(this.a) < .002 && abs(this.w) < .01; }
  }
  const pecas = [
    { nome: "Camiseta lisa", preco: 59.9, id: "lisa", cores: [["preto", "#2b2b2d", "preta"], ["branco", "#f1f1ee", "branca"], ["marinho", "#27407f", "azul-marinho"], ["vermelho", "#c22027", "vermelha"]] },
    { nome: "Polo de algodão", preco: 89.9, id: "polo", cores: [["verde", "#54783f", "verde"], ["branco", "#f1f1ee", "branca"], ["marinho", "#27407f", "azul-marinho"]] },
    { nome: "Camisa de botão", preco: 119.9, id: "botao", cores: [["offwhite", "#ece7da", "off-white"], ["bege", "#cfb48b", "bege"], ["preto", "#2b2b2d", "preta"]] },
    { nome: "Short esportivo", preco: 69.9, id: "dry", cores: [["marinho", "#27407f", "azul-marinho"], ["cinza", "#a9abad", "cinza"], ["oliva", "#5d6338", "verde-oliva"]] },
    { nome: "Malha trançada", preco: 129.9, id: "tranca", cores: [["vinho", "#7d1a2e", "vinho"], ["offwhite", "#ece7da", "off-white"]] }
  ];
  const escuros = {};
  const silhueta = nome => {
    if (!escuros[nome]) {
      const im = fotos[nome], t = document.createElement("canvas"), c = t.getContext("2d"); t.width = im.width; t.height = im.height;
      c.drawImage(im, 0, 0); c.globalCompositeOperation = "source-in"; c.fillStyle = "#0b0705"; c.fillRect(0, 0, t.width, t.height); escuros[nome] = t;
    }
    return escuros[nome];
  };
  const roupa = {
    fotos: ["parede", "etiqueta", "sacola", "sacola-frente", ...pecas.flatMap(p => p.cores.map(c => `r-${p.id}-${c[0]}`))],
    cor: pecas.map(() => 0), pend: pecas.map((_, i) => new Pendulo(50 + (i * 7 % 5) * 7, 2.3 + (i % 3) * .3)), etq: new Pendulo(96, 2.8),
    pos: 0, vel: 0, alvo: 0, antes: 0, vAnt: 0, ac: 0, voo: -1, foco: -1,
    idx(i) { const n = pecas.length; return ((round(i) % n) + n) % n; },
    entra() { this.voo = -1; this.alvo = round(this.alvo); this.pos = calmo.matches ? this.alvo : this.alvo - 3.4; this.antes = this.pos; this.vel = this.vAnt = this.ac = 0; this.foco = -1; this.mira(); },
    mira() { const i = this.idx(this.alvo); if (i !== this.foco) { this.foco = i; mostraPeca(pecas[i], this.cor[i]); } },
    mede(w, h) { this.w = w; this.trilho = 86; this.k = min((h - this.trilho - 14) / 443, w * .8 / 399); },
    x(d) { const m = abs(d); return this.w / 2 + sign(d) * (m <= 1 ? .5 * m : .5 + (m - 1) * .24) * this.w; },
    passo(dt) {
      if (this.voo >= 0) { this.voo += dt / 1.1; if (this.voo >= 1) { this.voo = -1; this.pos = this.antes = this.alvo; this.fim(); } }
      if (!preso) { this.vel += (-78 * (this.pos - this.alvo) - 14.5 * this.vel) * dt; this.pos += this.vel * dt; }
      const v = (this.pos - this.antes) / max(dt, .004); this.antes = this.pos; this.ac = mistura(this.ac, (v - this.vAnt) / max(dt, .004), .45); this.vAnt = v;
      const tr = lim(-this.ac * .42, -24, 24); this.pend.forEach(p => p.passo(dt, tr));
      this.etq.passo(dt, lim(tr * 1.5 - this.pend[this.idx(this.pos)].w * 7, -30, 30));
      return this.voo < 0 && !preso && abs(this.pos - this.alvo) < .0006 && abs(this.vel) < .004 && this.etq.quieto && this.pend.every(p => p.quieto);
    },
    pinta(c, w, h) {
      const im = fotos.parede, k = max(w * 1.12 / im.width, h * 1.3 / im.height); c.drawImage(im, (w - im.width * k) / 2 + sin(this.pos * 2 * PI / pecas.length) * w * .05, -h * .06, im.width * k, im.height * k);
      const g = c.createLinearGradient(0, this.trilho - 6, 0, this.trilho + 6); g.addColorStop(0, "#5a5148"); g.addColorStop(.3, "#f3e9da"); g.addColorStop(.55, "#8d8174"); g.addColorStop(1, "#2a241f");
      c.fillStyle = "#0006"; c.fillRect(-9, this.trilho + 7, w + 18, 5); c.fillStyle = g; c.fillRect(-9, this.trilho - 5, w + 18, 11);
      const base = round(this.pos), ordem = [-2, -1, 0, 1, 2].map(j => base + j).sort((a, b) => abs(b - this.pos) - abs(a - this.pos));
      for (const i of ordem) { const d = i - this.pos, m = abs(d); if (m < 2.4) this.peca(c, this.idx(i), d, m, h); }
      if (this.voo >= 0) this.leva(c, w, h);
    },
    peca(c, q, d, m) {
      const p = pecas[q], nome = `r-${p.id}-${p.cores[this.cor[q]][0]}`, im = fotos[nome], k = this.k * (1 - .24 * min(m, 1)), giro = m <= 1 ? 1.02 * m : 1.02 + .12 * (m - 1), some = this.voo >= 0 && m < .5 ? 1 : 0;
      const poe2 = (img, dx, dy, a) => { c.save(); c.globalAlpha = a; c.translate(this.x(d) + dx, this.trilho - 8 + dy); c.transform(cos(giro), sign(d) * sin(giro) * .05, 0, 1, 0, 0); c.rotate(-this.pend[q].a); c.scale(k, k); c.drawImage(img, -im.width * .49, 0); c.restore(); };
      if (some && this.voo > .02) return;
      if (m < 1.6) poe2(silhueta(nome), 13 * (1 - m * .5), 12, .42 * (1 - m * .5));
      poe2(im, 0, 0, 1);
      if (m > .02) poe2(silhueta(nome), 0, 0, .5 * min(m, 1.3));
      if (m < .6) {
        const e = fotos.etiqueta, le = 62 * min(1.15, this.k * 1.4), a = 1 - faixa(m, .34, .6);
        c.save(); c.globalAlpha = a; c.translate(this.x(d) + im.width * k * .27, this.trilho + im.height * k * .47); c.rotate(-this.etq.a + .05); c.drawImage(e, -le / 2, -le * .1, le, le * e.height / e.width * .8);
        c.fillStyle = "#ffd76a"; c.textAlign = "center"; c.font = `700 ${le * .27}px Manrope, sans-serif`; c.fillText(String(floor(p.preco)) + ",90", 0, le * 1.2); c.font = `700 ${le * .17}px Inter, sans-serif`; c.fillStyle = "#fff"; c.fillText("R$", 0, le * .92); c.restore();
      }
      c.globalAlpha = 1;
    },
    leva(c, w, h) {
      const t = this.voo, q = this.idx(this.alvo), p = pecas[q], im = fotos[`r-${p.id}-${p.cores[this.cor[q]][0]}`], alvo = lugarDaCesta(), s = vaiVem(t), z = this.k * mistura(1, .1, s);
      c.save(); c.globalAlpha = 1 - faixa(t, .88, 1); c.translate(mistura(w / 2, alvo.x, s), mistura(this.trilho - 8 + im.height * this.k / 2, alvo.y, s) - sin(t * PI) * 34); c.rotate(sin(t * PI) * .5); c.scale(z * (1 + sin(t * PI) * .12), z * (1 + sin(t * PI) * .12)); c.drawImage(im, -im.width / 2, -im.height / 2); c.restore();
    },
    arrasta(dx) { this.pos -= dx / (this.w * .5); this.alvo = round(this.pos); this.mira(); },
    solta(vx) { this.vel = lim(-vx / (this.w * .5), -9, 9); this.alvo = round(this.pos + this.vel * .2); if (abs(this.alvo - this.pos) > 3) this.alvo = round(this.pos + 3 * sign(this.alvo - this.pos)); this.mira(); },
    toca(x) { const l = this.w * .27; if (x < this.w / 2 - l) this.anda(-1); else if (x > this.w / 2 + l) this.anda(1); else { this.pend[this.idx(this.pos)].w += 2.4; this.etq.w -= 5; } },
    anda(d) { this.alvo += d; this.mira(); if (calmo.matches) this.pos = this.antes = this.alvo; },
    tinge(i) { const q = this.idx(this.alvo); this.cor[q] = i; mostraPeca(pecas[q], i); if (!calmo.matches) { this.pend[q].w += 1.6; this.etq.w -= 3; } },
    pede() {
      const q = this.idx(this.alvo), p = pecas[q], cor = p.cores[this.cor[q]][2], masc = p.id === "dry", nomeCor = masc ? cor.replace(/^preta$/, "preto").replace(/^branca$/, "branco") : cor, item = `${p.nome} ${nomeCor}`;
      return new Promise(ok => {
        this.fim = () => { if (!calmo.matches) this.anda(1); ok({ valor: p.preco, item, fala: n => `Separamos para você: ${item}, ${reais(p.preco)}. Pedido nº\u00a0${n}. Prefere retirar na loja ou receber em casa?` }); };
        if (calmo.matches) this.fim(); else this.voo = 0;
      });
    }
  };

  /* ───── Estúdio com hora marcada: a onda de luz e os fios que nascem um a um ───── */
  const curva = (t, y, w, h) => { const p = y.map((v, i) => [w * i / (y.length - 1), h * v]); t.moveTo(...p[0]); for (let i = 0; i < p.length - 1; i++) { const a = p[max(i - 1, 0)], b = p[i], d = p[i + 1], e = p[min(i + 2, p.length - 1)]; t.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]); } };
  const servicos = { fio: { nome: "Fio a fio", preco: 130, dur: 90 }, volume: { nome: "Volume", preco: 160, dur: 120 }, molhado: { nome: "Efeito molhado", preco: 150, dur: 105 } };
  const estudio = {
    fotos: [], servico: "fio", dia: 0, hora: "14:00", p: 0, onda: [.7, .3, .46, .78, .52], alvoOnda: [.2, .62, .78, .4, .16],
    formas: { fio: [.2, .62, .78, .4, .16], volume: [.78, .7, .3, .22, .52], molhado: [.3, .22, .5, .8, .66], pronto: [.4, .76, .72, .34, .2] },
    entra() { this.p = calmo.matches ? 1 : 0; this.alvoOnda = this.formas[this.servico]; if (calmo.matches) this.onda = [...this.alvoOnda]; mostraPreco("estudio", servicos[this.servico].preco); },
    escolhe(s) { this.servico = s; this.p = calmo.matches ? 1 : 0; this.alvoOnda = this.formas[s]; if (calmo.matches) this.onda = [...this.alvoOnda]; mostraPreco("estudio", servicos[s].preco); },
    mede() {},
    passo(dt) { this.p = min(1, this.p + dt / 1.05); let q = 0; this.onda = this.onda.map((v, i) => { const d = this.alvoOnda[i] - v; q = max(q, abs(d)); return v + d * (1 - exp(-6 * dt)); }); return this.p >= 1 && q < .002; },
    pinta(c, w, h) {
      const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#4a2036"); g.addColorStop(1, "#1d0c18"); c.fillStyle = g; c.fillRect(0, 0, w, h);
      this.fios(c, w * .14, h * .2, w * .74, w * .46);
      const alt = 74, y0 = h - alt;
      c.save(); c.translate(0, y0); c.beginPath(); c.moveTo(0, -h); c.lineTo(0, 0); curva(c, this.onda, w, alt); c.lineTo(w, -h); c.closePath(); c.clip(); c.lineCap = "round"; c.strokeStyle = "#ffcf94";
      for (const [l, a] of [[92, .06], [64, .08], [40, .11], [22, .16], [10, .34]]) { c.globalAlpha = a; c.lineWidth = l; c.beginPath(); curva(c, this.onda, w, alt); c.stroke(); }
      c.restore(); c.globalAlpha = 1;
      c.save(); c.translate(0, y0); c.fillStyle = "#fbf1ea"; c.beginPath(); curva(c, this.onda, w, alt); c.lineTo(w, alt + 2); c.lineTo(0, alt + 2); c.closePath(); c.fill(); c.strokeStyle = "#fff0d8"; c.lineWidth = 2; c.beginPath(); curva(c, this.onda, w, alt); c.stroke(); c.restore();
    },
    fio(c, x, y, a, l, larg, cv) {
      if (l < .6) return;
      const dx = sin(a), dy = -cos(a), nx = cos(a), ny = sin(a), px = x + dx * l + nx * cv * l, py = y + dy * l + ny * cv * l, mx = x + dx * l * .58 - nx * cv * l * .18, my = y + dy * l * .58 - ny * cv * l * .18, m = larg * .4;
      c.beginPath(); c.moveTo(x - nx * larg / 2, y - ny * larg / 2); c.quadraticCurveTo(mx - nx * m, my - ny * m, px, py); c.quadraticCurveTo(mx + nx * m, my + ny * m, x + nx * larg / 2, y + ny * larg / 2); c.closePath(); c.fill();
    },
    fios(c, ox, oy, w, h) {
      const palp = u => { const v = 1 - u; return [ox + w * (.1 * v * v + .44 * 2 * u * v + .84 * u * u), oy + h * (.86 * v * v + .38 * 2 * u * v + .74 * u * u)]; };
      const abre = u => -.72 + 1.62 * u, tam = u => .3 + .34 * sin(u ** .82 * PI * .88), nasce = u => 1 - (1 - lim(this.p * 1.6 - u * .6, 0, 1)) ** 3, alt = h * .98;
      c.fillStyle = c.strokeStyle = "#ffe9cf"; c.lineCap = "round"; c.lineWidth = w * .013; c.beginPath();
      for (let i = 0; i <= 30; i++) { const o = palp(i / 30 * min(1, this.p * 2.2)); i ? c.lineTo(...o) : c.moveTo(...o); } c.stroke();
      if (this.servico === "fio") for (let i = 0; i < 15; i++) { const u = .04 + .92 * i / 14; this.fio(c, ...palp(u), abre(u), alt * tam(u) * nasce(u), w * .018, .16); }
      if (this.servico === "volume") for (let i = 0; i < 9; i++) { const u = .06 + .88 * i / 8; for (let j = 0; j < 5; j++) { const f = j / 4 - .5; this.fio(c, ...palp(u), abre(u) + f * .62, alt * tam(u) * nasce(u) * (1.02 - abs(f) * .22), w * .011, .12); } }
      if (this.servico === "molhado") for (let i = 0; i < 8; i++) { const u = .07 + .87 * i / 7, v = u + .062; this.fio(c, ...palp(u), abre(u), alt * tam(u) * nasce(u) * 1.06, w * .042, .12); if (i < 7) this.fio(c, ...palp(v), abre(v), alt * tam(v) * .52 * nasce(v), w * .013, .1); }
    },
    toca() { this.p = calmo.matches ? 1 : 0; },
    async pede() {
      const s = servicos[this.servico], d = dias[this.dia], [hh, mm] = this.hora.split(":").map(Number), fim = hh * 60 + mm + s.dur, ate = `${floor(fim / 60)}:${String(fim % 60).padStart(2, "0")}`;
      this.alvoOnda = this.formas.pronto;
      um("[data-cartao-servico]").textContent = s.nome; um("[data-cartao-dia]").textContent = d.dia; um("[data-cartao-semana]").textContent = d.semana; um("[data-cartao-mes]").textContent = d.mes; um("[data-cartao-hora]").textContent = `Das ${this.hora} às ${ate}`;
      const cartao = um(".cartao-hora"), papel = um(".cartao-papel"), selo = um(".cartao-selo");
      cartao.hidden = false;
      if (!calmo.matches) {
        papel.animate([{ clipPath: "inset(100% 0 0 0)", translate: "0 34%" }, { clipPath: "inset(0 0 0 0)", translate: "0 0" }], { duration: 1050, easing: "cubic-bezier(.5,0,.2,1)", fill: "backwards" });
        selo.animate([{ opacity: 0, scale: 2.2 }, { opacity: 1, scale: 1 }], { duration: 230, delay: 1200, easing: "cubic-bezier(.5,0,.9,.4)", fill: "backwards" });
        papel.animate([{ transform: "translateX(0)" }, { transform: "translateX(3px)" }, { transform: "translateX(-3px)" }, { transform: "translateX(2px)" }, { transform: "translateX(0)" }], { duration: 220, delay: 1425 });
      }
      await espera(1700);
      clearTimeout(this.some); this.some = setTimeout(() => { cartao.hidden = true; this.alvoOnda = this.formas[this.servico]; acorda(); }, 4200);
      return { valor: s.preco, item: `${s.nome}, ${d.curto} às ${this.hora}`, fala: () => `Horário confirmado: ${s.nome}, ${d.longo}, às ${this.hora}. Na véspera a gente manda um lembrete por aqui.` };
    }
  };

  /* ───── O aparelho ───── */
  const cenas = { lanche, pizza, roupa, estudio };
  const tela = um(".tela-viva"), ctx = tela.getContext("2d"), aparelho = um(".aparelho"), abas = todos("[role=tab]"), aviso = um(".aviso-demo");
  let nome = "", cena = null, W = 0, H = 0, quadro = 0, ultimo = 0, visivel = false, preso = false, ocupado = false, itens = 0;
  const lugarDaCesta = () => { const a = um(".cesta").getBoundingClientRect(), b = tela.getBoundingClientRect(); return { x: a.left + a.width / 2 - b.left, y: a.top + a.height / 2 - b.top }; };
  const desenha = () => { const r = tela.width / W; ctx.setTransform(r, 0, 0, r, 0, 0); ctx.clearRect(0, 0, W, H); cena.pinta(ctx, W, H); };
  function bate(t) {
    quadro = 0;
    const dt = min(.05, max(0, (t - ultimo) / 1000)); ultimo = t;
    if (!cena?.pronta || !W) return;
    const parada = cena.passo(dt); desenha();
    if (!parada && visivel) quadro = requestAnimationFrame(bate);
  }
  function acorda() { if (!quadro && visivel && cena?.pronta) { ultimo = performance.now(); quadro = requestAnimationFrame(bate); } }
  function mede() {
    const b = tela.getBoundingClientRect(); if (!b.width) return;
    W = b.width; H = b.height; const r = min(2, devicePixelRatio || 1); tela.width = round(W * r); tela.height = round(H * r);
    cena?.mede(W, H); if (cena?.pronta) desenha(); acorda();
  }
  function abre(novo, foco) {
    if (novo === nome || ocupado) return;
    nome = novo; const c = cenas[novo]; cena = c; aparelho.dataset.cena = novo; bancada.dataset.cena = novo; aviso.textContent = "";
    abas.forEach(a => { const s = a.dataset.cena === novo; a.setAttribute("aria-selected", String(s)); a.tabIndex = s ? 0 : -1; if (s && foco) a.focus(); if (s && a.parentElement.scrollWidth > a.parentElement.clientWidth) a.parentElement.scrollTo({ left: a.offsetLeft - 24, behavior: calmo.matches ? "auto" : "smooth" }); });
    todos("[data-painel]").forEach(p => p.hidden = p.dataset.painel !== novo);
    aparelho.setAttribute("aria-labelledby", "aba-" + novo); um(".cartao-hora").hidden = true;
    window.dispatchEvent(new CustomEvent("demo", { detail: novo }));
    const vai = () => { if (cena !== c) return; c.pronta = true; tela.classList.remove("carregando"); c.mede(W, H); c.entra(); if (W) desenha(); acorda(); };
    if (c.pronta) vai(); else { tela.classList.add("carregando"); carrega(c.fotos).then(vai, () => { if (cena === c) aviso.textContent = "Não deu para carregar esta demonstração. Escolha outra ou recarregue a página."; }); }
  }
  abas.forEach((a, i) => {
    a.addEventListener("click", () => abre(a.dataset.cena));
    a.addEventListener("keydown", e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); abre(abas[(i + d + abas.length) % abas.length].dataset.cena, true); } });
  });

  let px = 0, py = 0, x0 = 0, y0 = 0, tx = 0, vx = 0, andou = false;
  tela.addEventListener("pointerdown", e => { if (ocupado || !cena?.pronta) return; const b = tela.getBoundingClientRect(); px = x0 = e.clientX; py = y0 = e.clientY; tx = e.timeStamp; vx = 0; andou = false; preso = true; tela.setPointerCapture(e.pointerId); tela.dataset.x = e.clientX - b.left; tela.dataset.y = e.clientY - b.top; acorda(); });
  tela.addEventListener("pointermove", e => { if (!preso) return; const dx = e.clientX - px, dy = e.clientY - py; if (hypot(e.clientX - x0, e.clientY - y0) > 7) andou = true; if (!andou) return; const dt = max(4, e.timeStamp - tx); vx = mistura(vx, dx / dt * 1000, .5); tx = e.timeStamp; px = e.clientX; py = e.clientY; cena.arrasta?.(dx, dy, vx); acorda(); });
  const larga = e => { if (!preso) return; preso = false; if (andou) cena.solta?.(e.timeStamp - tx > 90 ? 0 : vx); else if (e.type === "pointerup") cena.toca?.(+tela.dataset.x, +tela.dataset.y); if (cena === roupa && !andou) roupa.alvo = round(roupa.alvo); acorda(); if (calmo.matches) desenha(); };
  tela.addEventListener("pointerup", larga); tela.addEventListener("pointercancel", larga);

  /* ───── Controles dentro do aparelho ───── */
  const lista = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l.at(-1);
  const rolando = new WeakMap();
  function rola(el, ate, texto) {
    const de = el.valor ?? ate; el.valor = ate; cancelAnimationFrame(rolando.get(el));
    if (calmo.matches || de === ate) { el.textContent = texto(ate); return; }
    const t0 = performance.now(); const anda = t => { const q = lim((t - t0) / 620, 0, 1); el.textContent = texto(mistura(de, ate, 1 - (1 - q) ** 3)); if (q < 1) rolando.set(el, requestAnimationFrame(anda)); }; rolando.set(el, requestAnimationFrame(anda));
  }
  function mostraPreco(p, v) { rola(um(`[data-painel=${p}] [data-preco]`), v, reais); }
  todos("[data-extra]").forEach(b => b.addEventListener("click", () => { if (ocupado) return; const l = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(l)); lanche.troca(b.dataset.extra, l); acorda(); }));
  function escolheMeia(l) { pizza.meia = l; todos("[data-meia]").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.meia === l))); todos("[data-sabor]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.sabor === pizza.escolha[l]))); pizza.mostra(l); acorda(); }
  todos("[data-meia]").forEach(b => b.addEventListener("click", () => { if (!ocupado) escolheMeia(+b.dataset.meia); }));
  todos("[data-sabor]").forEach(b => b.addEventListener("click", () => { if (ocupado) return; pizza.poe(pizza.meia, b.dataset.sabor); mostraPreco("pizza", pizza.preco()); escolheMeia(pizza.meia); if (calmo.matches && W) desenha(); }));
  function mostraPeca(p, cor) {
    um("[data-peca]").textContent = p.nome; mostraPreco("roupa", p.preco);
    um(".amostras").replaceChildren(...p.cores.map((c, i) => { const b = document.createElement("button"); b.type = "button"; b.style.setProperty("--cor", c[1]); b.setAttribute("aria-label", "Cor " + c[2]); b.setAttribute("aria-pressed", String(i === cor)); b.addEventListener("click", () => { if (ocupado) return; roupa.tinge(i); acorda(); um(`.amostras button:nth-child(${i + 1})`).focus({ preventScroll: true }); if (calmo.matches) desenha(); }); return b; }));
  }
  todos("[data-anda]").forEach(b => b.addEventListener("click", () => { if (ocupado) return; roupa.anda(+b.dataset.anda); acorda(); if (calmo.matches) desenha(); }));
  todos("[data-servico]").forEach(b => b.addEventListener("click", () => { if (ocupado) return; todos("[data-servico]").forEach(o => o.setAttribute("aria-pressed", String(o === b))); estudio.escolhe(b.dataset.servico); acorda(); if (calmo.matches) desenha(); }));
  const dias = []; { const d = new Date(), f = (o) => new Intl.DateTimeFormat("pt-BR", o).format(d); while (dias.length < 4) { d.setDate(d.getDate() + 1); if (d.getDay() === 0 || (d.getDate() === 1 && d.getMonth() === 0) || (d.getDate() === 25 && d.getMonth() === 11)) continue; dias.push({ dia: d.getDate(), semana: f({ weekday: "long" }), mes: f({ month: "long" }), curto: f({ weekday: "short" }).replace(".", "") + " " + d.getDate(), longo: f({ weekday: "long", day: "numeric", month: "long" }) }); } }
  um(".dias").replaceChildren(...dias.map((d, i) => { const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-pressed", String(!i)); b.setAttribute("aria-label", d.longo); const s = document.createElement("small"); s.textContent = d.curto.split(" ")[0]; b.append(s, String(d.dia)); b.addEventListener("click", () => { estudio.dia = i; todos(".dias button").forEach((o, j) => o.setAttribute("aria-pressed", String(i === j))); }); return b; }));
  todos("[data-hora]").forEach(b => b.addEventListener("click", () => { estudio.hora = b.dataset.hora; todos("[data-hora]").forEach(o => o.setAttribute("aria-pressed", String(o === b))); }));

  /* ───── Do celular para a mensagem e para o painel ───── */
  const fio = um(".fio"), trechos = todos(".fio [data-trecho]"), msg = um(".mensagem"), painel = um(".painel-dono"), barras = um(".barras");
  function amarra() {
    const b = bancada.getBoundingClientRect(), c = aparelho.getBoundingClientRect(), m = msg.getBoundingClientRect(), p = painel.getBoundingClientRect(); if (!b.width) return;
    fio.setAttribute("viewBox", `0 0 ${b.width} ${b.height}`);
    const X = v => v - b.left, Y = v => v - b.top, lado = m.left > c.right - 10; let a;
    if (lado) { const x1 = X(c.right) - 3, x2 = X(m.left), y2 = Y(m.top) + min(58, m.height / 2), y1 = y2 + 64; const g = (x2 - x1) * .62; a = `M${x1} ${y1}C${x1 + g} ${y1 + 6} ${x2 - g} ${y2 - 4} ${x2} ${y2}`; }
    else { const x = X(c.left) + c.width / 2, y1 = Y(c.bottom) - 3, y2 = Y(m.top); a = `M${x} ${y1}C${x + 34} ${mistura(y1, y2, .4)} ${x - 34} ${mistura(y1, y2, .6)} ${x} ${y2}`; }
    const x = X(m.left) + (lado ? 74 : m.width / 2), y1 = Y(m.bottom), y2 = Y(p.top), s = lado ? 26 : 20;
    [a, `M${x} ${y1}C${x - s} ${mistura(y1, y2, .35)} ${x + s} ${mistura(y1, y2, .65)} ${x} ${y2}`].forEach((d, i) => todos("path", trechos[i]).forEach(q => q.setAttribute("d", d)));
  }
  function conta(i, ms) {
    const g = trechos[i], cam = um("path", g), bola = um(".conta", g); if (calmo.matches) return Promise.resolve();
    return new Promise(ok => { const l = cam.getTotalLength(), t0 = performance.now(); g.classList.add("aceso"); const anda = t => { const q = lim((t - t0) / ms, 0, 1), p = cam.getPointAtLength(l * vaiVem(q)); bola.setAttribute("transform", `translate(${p.x} ${p.y})`); if (q < 1) requestAnimationFrame(anda); else { g.classList.remove("aceso"); ok(); } }; requestAnimationFrame(anda); });
  }
  let vendas = 0, pedidos = 0, numero = 1041;
  const historico = [];
  async function chega(p) {
    await conta(0, 620);
    numero++; msg.classList.add("cheia"); const fala = um(".fala"), texto = um(".fala p"); fala.hidden = false;
    if (!calmo.matches) { fala.classList.add("digitando"); texto.textContent = ""; await espera(620); fala.classList.remove("digitando"); }
    texto.textContent = p.fala(numero); avisaNoTopo(p.fala(numero).split(/[!:]/)[0]); um(".fala time").textContent = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    if (!calmo.matches) fala.animate([{ scale: .86, opacity: .3 }, { scale: 1.03, opacity: 1 }, { scale: 1 }], { duration: 420, easing: "cubic-bezier(.2,.74,.23,1)" });
    amarra(); await espera(420); await conta(1, 420);
    vendas += p.valor; pedidos++; painel.classList.add("cheio"); historico.push(p.valor); if (historico.length > 7) historico.shift();
    const v = um("[data-vendas]"), n = um("[data-pedidos]"); v.valor ??= 0; n.valor ??= 0; rola(v, vendas, reais); rola(n, pedidos, q => String(round(q)));
    const teto = max(...historico) * 1.08, bs = Array.from(barras.children); bs.forEach((b, i) => { const h = historico[i - (7 - historico.length)] ?? 0; b.style.setProperty("--h", h / teto); });
    const li = document.createElement("li"), s = document.createElement("span"), o = document.createElement("b"); s.textContent = p.item; o.textContent = reais(p.valor); li.append(s, o);
    const ul = um(".ultimos"); ul.prepend(li); while (ul.children.length > 3) ul.lastElementChild.remove();
    if (!calmo.matches) li.animate([{ opacity: 0, translate: "0 -14px" }, { opacity: 1, translate: "0 0" }], { duration: 380, easing: "cubic-bezier(.2,.74,.23,1)" });
    aviso.textContent = `Pedido concluído: ${p.item}, ${reais(p.valor)}. O cliente recebeu a confirmação e o painel somou a venda.`;
    amarra();
  }
  todos("[data-pede]").forEach(b => b.addEventListener("click", async () => {
    if (ocupado || !cena?.pronta) return;
    ocupado = true; preso = false; bancada.classList.add("ocupada"); acorda();
    try {
      const espera2 = cena.pede(); acorda(); const p = await espera2;
      itens++; const c = um(".cesta"); um("b", c).textContent = itens; if (!calmo.matches) c.animate([{ scale: 1 }, { scale: 1.32 }, { scale: 1 }], { duration: 360, easing: "ease-out" });
      if (calmo.matches && W) desenha();
      await chega(p);
    } finally { ocupado = false; bancada.classList.remove("ocupada"); acorda(); }
  }));

  // Em tela pequena a mensagem fica abaixo do celular: um aviso no topo do aparelho leva até ela.
  const topo = um(".aviso-topo"); let escondeTopo;
  function avisaNoTopo(texto) {
    const m = msg.getBoundingClientRect(); if (m.top < innerHeight - 90 && m.bottom > 80) return;
    um("strong", topo).textContent = texto; topo.hidden = false; clearTimeout(escondeTopo);
    if (!calmo.matches) topo.animate([{ translate: "0 -130%" }, { translate: "0 0" }], { duration: 460, easing: "cubic-bezier(.2,1.2,.4,1)" });
    escondeTopo = setTimeout(() => topo.hidden = true, 6500);
  }
  topo.addEventListener("click", () => { topo.hidden = true; msg.scrollIntoView({ block: "center", behavior: calmo.matches ? "auto" : "smooth" }); });

  bancada.classList.add("viva");
  new ResizeObserver(() => { mede(); amarra(); }).observe(bancada);
  document.fonts?.ready.then(amarra);
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel && !nome) { mede(); abre("lanche"); } bancada.classList.toggle("parada", !visivel); acorda(); }, { rootMargin: "240px 0px" }).observe(aparelho);
})();

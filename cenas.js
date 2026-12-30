// Cenas das demonstrações, desenhadas em canvas com física própria: lanche, pizza, arara, provador, cílios, chapa, forno, rua e cidade.
// Quem decide o que mostrar é o sistema.js. Aqui fica só o que se move.
window.RDCenas = (() => {
  const calmo = matchMedia("(prefers-reduced-motion: reduce)");
  const { sin, cos, abs, min, max, sign, sqrt, exp, PI, random, round, floor, hypot, atan2 } = Math;
  const lim = (v, a, b) => min(b, max(a, v));
  const mistura = (a, b, t) => a + (b - a) * t;
  const faixa = (t, a, b) => lim((t - a) / (b - a), 0, 1);
  const vaiVem = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  const passa = t => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2;
  const lista = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l.at(-1);
  let preso = false, daCesta = () => ({ x: 0, y: 0 });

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
  const esp = { pao_baixo: .27, pao_cima: .7, carne: .23, queijo: .045, ovo: .1, bacon: .085, cheddar: .06, calabresa: .1, catupiry: .07, salada: .17 };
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
    fotos: ["chapa", "sacola", "sacola-frente", ...Object.keys(esp).map(k => "l-" + k.replace("_", "-"))],
    p: new Pilha(), voo: -1, base: 8,
    precos: { carne: 7, queijo: 3, cheddar: 3, bacon: 4, ovo: 3, calabresa: 3, catupiry: 3, salada: 2 },
    n: { carne: 1, queijo: 1, cheddar: 0, bacon: 0, ovo: 0, calabresa: 0, catupiry: 0, salada: 1 },
    camadas() {
      const r = ["pao_baixo", ...Array(this.n.salada).fill("salada")];
      for (let i = 0; i < 3; i++) for (const k of ["carne", "queijo", "bacon", "calabresa", "ovo", "cheddar", "catupiry"]) if (this.n[k] > i) r.push(k);
      return [...r, "pao_cima"];
    },
    get total() { return Object.values(this.n).reduce((a, b) => a + b, 0); },
    preco() { return Object.entries(this.n).reduce((s, [k, q]) => s + this.precos[k] * q, this.base); },
    descreve() { const nomes = { carne: "carne", queijo: "queijo", cheddar: "cheddar", bacon: "bacon", ovo: "ovo", calabresa: "calabresa", catupiry: "catupiry", salada: "salada" }, l = Object.entries(this.n).filter(([, q]) => q).map(([k, q]) => (q > 1 ? q + "x " : "") + nomes[k]); return l.length ? lista(l) : "só o pão"; },
    entra() { this.p.c = []; this.voo = -1; this.p.define(this.camadas(), true, .085); if (calmo.matches) this.p.assenta(); },
    muda(k, d) { const q = lim(this.n[k] + d, 0, 3); if (q === this.n[k] || (d > 0 && this.total >= 13)) return; this.n[k] = q; this.p.define(this.camadas()); if (calmo.matches) this.p.assenta(); },
    sorteia() { const ks = Object.keys(this.n); ks.forEach(k => this.n[k] = random() < .55 ? 1 : 0); this.n.carne = 1 + floor(random() * 2); if (random() < .5) this.n.queijo = 2; this.p.define(this.camadas()); if (calmo.matches) this.p.assenta(); },
    mede(w, h) { this.x = w / 2; this.y = h * .815; },
    u(w) { return min(w / 2.62, (this.y - 62) / (this.p.altura * .966 + .5)); },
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
      const t = this.voo, us = w * .29, sobe = passa(faixa(t, 0, .24)), vai = vaiVem(faixa(t, .66, 1)), alvo = daCesta();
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
    toca() { this.p.alvoAbre = this.p.alvoAbre ? 0 : .24; clearTimeout(this.fecha); if (this.p.alvoAbre) this.fecha = setTimeout(() => { this.p.alvoAbre = 0; this.palco?.acorda(); }, 2600); if (calmo.matches) this.p.assenta(); },
    pede() {
      const item = { nome: "Lanche montado", detalhe: this.descreve(), preco: this.preco(), foto: "c-x-burguer" };
      this.p.alvoAbre = 0; this.p.assenta(); this.u0 = this.u(this.palco.w);
      return new Promise(ok => {
        this.fim = () => { this.p.c = []; this.p.define(this.camadas(), true, .085); if (calmo.matches) this.p.assenta(); ok(item); };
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
    champignon: { nome: "champignon com bacon", preco: 60, ing: ["bacon", "champignon"] },
    toscana: { nome: "toscana", preco: 54, ing: ["calabresa", "tomate", "manjericao"] }
  };
  const sorteio = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pizza = {
    fotos: ["forno", "p-base", ...Object.keys(med).map(k => "p-" + k.replace("_", "-"))],
    lados: [[], []], escolha: ["calabresa", "margherita"], meia: 0, giro: 0, v: 0, alvo: null, quica: 0, vq: 0, corte: 0, abre: 0, saida: -1, s: 0,
    preco() { return max(sabores[this.escolha[0]].preco, sabores[this.escolha[1]].preco); },
    entra() { this.saida = -1; this.corte = this.abre = 0; this.lados = [[], []]; this.poe(0, this.escolha[0]); this.poe(1, this.escolha[1]); },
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
    mede(w, h) { this.x = w / 2; this.r = min(w * .4, (h - 74) / 2.12); this.y = 56 + (h - 66) / 2; },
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
    toca(x, y) { const a = Math.atan2(y - this.y, x - this.x) - this.giro, lado = sin(a) >= 0 ? 0 : 1; if (hypot(x - this.x, y - this.y) < this.r) this.aoTocarMeia?.(lado); },
    pede() {
      const [a, b] = this.escolha.map(k => sabores[k].nome), item = { nome: a === b ? "Pizza " + a : `Pizza meia ${a}`, detalhe: a === b ? "Família, 35 cm" : `meia ${b}, família 35 cm`, preco: this.preco(), foto: "pizza" };
      return new Promise(ok => {
        this.fim = () => ok(item);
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
    mira() { const i = this.idx(this.alvo); if (i !== this.foco) { this.foco = i; this.aoMirar?.(); } },
    mede(w, h) { this.w = w; this.trilho = 66; this.k = min((h - this.trilho - 14) / 443, w * .8 / 399); },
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
      const t = this.voo, q = this.idx(this.alvo), p = pecas[q], im = fotos[`r-${p.id}-${p.cores[this.cor[q]][0]}`], alvo = daCesta(), s = vaiVem(t), z = this.k * mistura(1, .1, s);
      c.save(); c.globalAlpha = 1 - faixa(t, .88, 1); c.translate(mistura(w / 2, alvo.x, s), mistura(this.trilho - 8 + im.height * this.k / 2, alvo.y, s) - sin(t * PI) * 34); c.rotate(sin(t * PI) * .5); c.scale(z * (1 + sin(t * PI) * .12), z * (1 + sin(t * PI) * .12)); c.drawImage(im, -im.width / 2, -im.height / 2); c.restore();
    },
    arrasta(dx) { this.pos -= dx / (this.w * .5); this.alvo = round(this.pos); this.mira(); },
    solta(vx) { this.vel = lim(-vx / (this.w * .5), -9, 9); this.alvo = round(this.pos + this.vel * .2); if (abs(this.alvo - this.pos) > 3) this.alvo = round(this.pos + 3 * sign(this.alvo - this.pos)); this.mira(); },
    toca(x) { const l = this.w * .27; if (x < this.w / 2 - l) this.anda(-1); else if (x > this.w / 2 + l) this.anda(1); else { this.pend[this.idx(this.pos)].w += 2.4; this.etq.w -= 5; } },
    anda(d) { this.alvo += d; this.mira(); if (calmo.matches) this.pos = this.antes = this.alvo; },
    tinge(i) { const q = this.idx(this.alvo); this.cor[q] = i; if (!calmo.matches) { this.pend[q].w += 1.6; this.etq.w -= 3; } },
    atual() { const q = this.idx(this.alvo); return { p: pecas[q], cor: this.cor[q] }; },
    pede() {
      const { p, cor } = this.atual(), c = p.cores[cor];
      return new Promise(ok => {
        this.fim = () => { if (!calmo.matches) this.anda(1); ok({ nome: p.nome, detalhe: c[2], preco: p.preco, foto: `r-${p.id}-${c[0]}`, id: p.id }); };
        if (calmo.matches) this.fim(); else this.voo = 0;
      });
    }
  };

  /* ───── Estúdio: a onda de luz e os fios que nascem um a um ───── */
  const curva = (t, y, w, h) => { const p = y.map((v, i) => [w * i / (y.length - 1), h * v]); t.moveTo(...p[0]); for (let i = 0; i < p.length - 1; i++) { const a = p[max(i - 1, 0)], b = p[i], d = p[i + 1], e = p[min(i + 2, p.length - 1)]; t.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]); } };
  const estudio = {
    fotos: [], servico: "fio", dia: 0, hora: "14:00", p: 0, onda: [.7, .3, .46, .78, .52], alvoOnda: [.2, .62, .78, .4, .16],
    formas: { fio: [.2, .62, .78, .4, .16], volume: [.78, .7, .3, .22, .52], molhado: [.3, .22, .5, .8, .66], pronto: [.4, .76, .72, .34, .2] },
    entra() { this.p = calmo.matches ? 1 : 0; this.alvoOnda = this.formas[this.servico]; if (calmo.matches) this.onda = [...this.alvoOnda]; },
    escolhe(s) { this.servico = s; this.p = calmo.matches ? 1 : 0; this.alvoOnda = this.formas[s]; if (calmo.matches) this.onda = [...this.alvoOnda]; },
    mede() {},
    passo(dt) { this.p = min(1, this.p + dt / 1.05); let q = 0; this.onda = this.onda.map((v, i) => { const d = this.alvoOnda[i] - v; q = max(q, abs(d)); return v + d * (1 - exp(-6 * dt)); }); return this.p >= 1 && q < .002; },
    pinta(c, w, h) {
      const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#4a2036"); g.addColorStop(1, "#1d0c18"); c.fillStyle = g; c.fillRect(0, 0, w, h);
      const lf = min(w * .74, h * 1.02); this.fios(c, (w - lf) / 2 - lf * .02, h * .2, lf, lf * .6);
      const alt = min(60, h * .26), y0 = h - alt;
      c.save(); c.translate(0, y0); c.beginPath(); c.moveTo(0, -h); c.lineTo(0, 0); curva(c, this.onda, w, alt); c.lineTo(w, -h); c.closePath(); c.clip(); c.lineCap = "round"; c.strokeStyle = "#ffcf94";
      for (const [l, a] of [[74, .06], [52, .08], [34, .11], [22, .16], [10, .34]]) { c.globalAlpha = a; c.lineWidth = l; c.beginPath(); curva(c, this.onda, w, alt); c.stroke(); }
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
    pronto() { this.alvoOnda = this.formas.pronto; }
  };

  /* ───── Provador: quatro faixas, cada uma desliza sozinha ───── */
  const guarda = [
    [["v-bone-aba-preto", "Boné preto", 49.9], ["v-bucket-bege", "Bucket bege", 59.9], ["v-bone-aba-marinho", "Boné azul-marinho", 49.9], ["v-bone-dry-cinza", "Boné esportivo cinza", 54.9]],
    [["v-lisa-branco", "Camiseta lisa branca", 59.9], ["v-polo-verde", "Polo verde", 89.9], ["v-botao-offwhite", "Camisa off-white", 119.9], ["v-tranca-vinho", "Malha trançada vinho", 129.9], ["v-lisa-preto", "Camiseta lisa preta", 59.9], ["v-polo-marinho", "Polo azul-marinho", 89.9], ["v-botao-bege", "Camisa bege", 119.9], ["v-lisa-vermelho", "Camiseta lisa vermelha", 59.9]],
    [["v-dry-marinho", "Short azul-marinho", 69.9], ["v-bermuda-bege", "Bermuda bege", 99.9], ["v-dry-cinza", "Short cinza", 69.9], ["v-dry-oliva", "Short verde-oliva", 69.9]],
    [["v-t-couro", "Tênis de couro branco", 199.9], ["v-t-corrida", "Tênis de corrida", 229.9], ["v-t-lona", "Tênis de lona preto", 149.9]]
  ];
  const largP = [262, 608, 454, 330], cimaP = [0, 196, 800, 1378], altP = [196, 604, 578, 200];
  const provador = {
    fotos: guarda.flatMap(f => f.map(p => p[0])), pos: [0, 0, 0, 0], alvo: [0, 0, 0, 0], vel: [0, 0, 0, 0], pega: -1, costura: 0, gira: null, voo: -1,
    idx(f, i) { const n = guarda[f].length; return ((round(i) % n) + n) % n; },
    entra() { this.gira = null; this.voo = -1; if (!calmo.matches && !this.visto) { this.visto = true; this.sorteia([0, 0, 0, 0]); } },
    mede(w, h) { this.w = w; this.h = h; this.k = min((h - 58) / 1572, w * .62 / 608); this.y0 = 50 + (h - 58 - 1572 * this.k) / 2; },
    sorteia(q) {
      const para = q || guarda.map((l, f) => (this.idx(f, this.alvo[f]) + 1 + floor(random() * (l.length - 1))) % l.length), ate = [];
      para.forEach((v, f) => { const n = guarda[f].length; let a = floor(this.pos[f] / n) * n + v + max(1, floor((9 + f * 3) / n)) * n; if (a - this.pos[f] < 5) a += n; ate[f] = a; });
      this.alvo = ate; this.vel = [0, 0, 0, 0]; if (calmo.matches) { this.pos = [...ate]; } else this.gira = { t: 0, de: [...this.pos], ate }; this.aoMudar?.();
    },
    look() { return guarda.map((l, f) => { const [foto, nome, preco] = l[this.idx(f, this.alvo[f])]; return { foto, nome, preco }; }); },
    passo(dt) {
      if (this.voo >= 0) { this.voo += dt / 1.5; if (this.voo >= 1) { this.voo = -1; this.fim(); } return false; }
      if (this.gira) {
        const g = this.gira; g.t += dt / 1.9;
        for (let f = 0; f < 4; f++) { const fim = .52 + .16 * f, q = 1 - (1 - faixa(g.t, 0, fim)) ** 3.4; this.pos[f] = mistura(g.de[f], g.ate[f], q) + sin(faixa(g.t, fim - .05, min(1, fim + .1)) * PI * 2) * -.05; }
        if (g.t >= 1) { this.pos = [...g.ate]; this.gira = null; } return false;
      }
      let quieto = true;
      for (let f = 0; f < 4; f++) { if (this.pega !== f) { this.vel[f] += (-150 * (this.pos[f] - this.alvo[f]) - 18 * this.vel[f]) * dt; this.pos[f] += this.vel[f] * dt; } if (abs(this.pos[f] - this.alvo[f]) > .001 || abs(this.vel[f]) > .01 || this.pega === f) quieto = false; else this.pos[f] = this.alvo[f]; }
      this.costura += ((this.pega >= 0 ? 1 : 0) - this.costura) * min(1, dt * 9); return quieto && this.costura < .01;
    },
    caixa(f, im) { const k = this.k * (f === 1 || f === 2 ? 1 / .58 : largP[f] / im.width); return [im.width * k, im.height * k]; },
    pinta(c, w, h) {
      c.fillStyle = "#0b0a09"; c.fillRect(0, 0, w, h); c.save(); c.translate(w / 2, h * .5); c.scale(1, 1.18); const g = c.createRadialGradient(0, 0, 0, 0, 0, w * .66); g.addColorStop(0, "#5c3e14"); g.addColorStop(.5, "#261c0e"); g.addColorStop(1, "#0b0a0900"); c.fillStyle = g; c.fillRect(-w, -h, 2 * w, 2 * h); c.restore();
      const pe = this.y0 + 1578 * this.k; c.globalAlpha = .8; c.drawImage(sombra, w / 2 - 165 * this.k, pe - 26 * this.k, 330 * this.k, 40 * this.k); c.globalAlpha = 1;
      for (const centro of [false, true]) for (const f of [3, 2, 1, 0]) {
        const q = this.pos[f], b = round(q);
        for (let i = b - 2; i <= b + 2; i++) {
          const d = i - q, a = abs(d); if ((a < .5) !== centro || a > 1.7) continue; if (centro && this.voo >= 0) { this.leva(c, f, i); continue; }
          const im = fotos[guarda[f][this.idx(f, i)][0]], [lw, lh] = this.caixa(f, im), k = 1 - .22 * min(a, 1), meio = this.y0 + cimaP[f] * this.k + lh / 2;
          c.globalAlpha = (1 - faixa(a, 1, 1.6)) * (1 - .55 * min(a, 1)); c.drawImage(im, w / 2 + d * w * .5 - lw * k / 2, meio - lh * k / 2, lw * k, lh * k);
        }
      }
      c.globalAlpha = 1;
      if (this.costura > .02) { c.strokeStyle = "#f6bd36"; c.lineWidth = 2; c.lineCap = "round"; c.globalAlpha = .85 * this.costura; c.setLineDash([9, 8]); for (let f = 1; f < 4; f++) { const y = this.y0 + cimaP[f] * this.k + (f === 1 ? 6 : f === 2 ? 14 : -3) * this.k; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.setLineDash([]); c.globalAlpha = 1; }
    },
    leva(c, f, i) { const im = fotos[guarda[f][this.idx(f, i)][0]], [lw, lh] = this.caixa(f, im), t = vaiVem(faixa(this.voo, f * .13, f * .13 + .6)), alvo = daCesta(), k = mistura(1, .12, t); if (t >= 1) return; c.save(); c.globalAlpha = 1 - faixa(t, .9, 1); c.translate(mistura(this.w / 2, alvo.x, t), mistura(this.y0 + cimaP[f] * this.k + lh / 2, alvo.y, t) - sin(t * PI) * 26); c.rotate(sin(t * PI) * .5); c.drawImage(im, -lw * k / 2, -lh * k / 2, lw * k, lh * k); c.restore(); },
    pegou(x, y) { this.gira = null; const v = (y - this.y0) / this.k; this.pega = v < cimaP[1] ? 0 : v < cimaP[2] ? 1 : v < cimaP[3] ? 2 : 3; },
    arrasta(dx) { if (this.pega < 0) return; const f = this.pega; this.pos[f] -= dx / (this.w * .5); const a = round(this.pos[f]); if (a !== this.alvo[f]) { this.alvo[f] = a; this.aoMudar?.(); } },
    solta(vx) { const f = this.pega; if (f < 0) return; this.vel[f] = lim(-vx / (this.w * .5), -8, 8); this.alvo[f] = round(this.pos[f] + this.vel[f] * .16); this.pega = -1; this.aoMudar?.(); },
    toca(x) { const f = this.pega; this.pega = -1; if (f >= 0) this.troca(f, x < this.w * .4 ? -1 : 1); },
    troca(f, d) { this.gira = null; this.alvo[f] = round(this.alvo[f]) + d; if (calmo.matches) this.pos[f] = this.alvo[f]; this.aoMudar?.(); },
    pede() { const l = this.look(); return new Promise(ok => { this.fim = () => ok(l); if (calmo.matches) this.fim(); else { this.gira = null; this.pos = this.pos.map((_, f) => this.alvo[f]); this.voo = 0; } }); }
  };

  /* ───── Acompanhamento: a cena conta em que pé está o pedido ───── */
  // Cada cena recebe a etapa atual e segue animando nela até a loja avançar o pedido.
  const conf = { l: [], solta(x, y) { if (calmo.matches) return; const cs = ["#ffc629", "#ef4a2c", "#fff4e8", "#55f2cb", "#3f7bf0"]; for (let i = 0; i < 70; i++) { const a = random() * 2 * PI, v = 60 + random() * 190; this.l.push({ x, y, vx: cos(a) * v, vy: sin(a) * v * .8 - 90, g: random() * 6, w: (random() - .5) * 14, c: cs[i % 5], t: 0 }); } }, passo(d) { this.l = this.l.filter(p => { p.t += d; p.vy += 240 * d; p.vx *= exp(-1.4 * d); p.vy *= exp(-1.1 * d); p.x += p.vx * d; p.y += p.vy * d; p.g += p.w * d; return p.t < 2; }); }, pinta(c) { for (const p of this.l) { c.save(); c.globalAlpha = lim(2.4 - p.t * 1.3, 0, 1); c.translate(p.x, p.y); c.rotate(p.g); c.fillStyle = p.c; c.fillRect(-4.5, -2.8, 9, 5.6); c.restore(); } } };
  const acompanha = base => ({
    e: 0, t: 0, te: 0, ...base,
    entra() { this.te = 0; conf.l = []; },
    mede(w, h) { this.w = w; this.h = h; },
    etapa(e) { if (e === this.e) return; this.e = e; this.te = 0; this.mudou?.(e); if (e === 3) this.festa = true; },
    passo(dt) { this.t += dt; this.te += dt; this.anda?.(dt); conf.passo(dt); return calmo.matches; }
  });
  const fumaca = (c, t, w, y0, alt, n, a, cor = "255,236,214") => { for (let i = 0; i < n; i++) { const v = 1.5 + (i * 37 % 10) / 9, f = ((t / v) + i * .173) % 1, x = w * (.12 + .76 * ((i * 61) % 97) / 97) + sin(t * 1.4 + i) * 16 * f, r = 12 + f * 34, y = y0 - f * alt, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${cor},${a * sin(f * PI)})`); g.addColorStop(1, `rgba(${cor},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); } };
  const rng = i => { const x = sin(i * 127.1 + 11.7) * 43758.5453; return x - floor(x); };

  const chapaRua = acompanha({
    fotos: ["chapa", "l-carne", "rua", "rua-mov", "pista", "moto", "roda", "roda-giro", "sacola"], anda_: 0, vel: 1, passa: 0,
    mudou(e) { if (e === 2) { this.vel = 1; this.dist = 0; } },
    anda(dt) { const rua = this.e >= 2 ? 1 : 0; this.passa += (rua - this.passa) * (1 - exp(-4 * dt)); if (abs(rua - this.passa) < .002) this.passa = rua; const v = this.e === 3 ? 0 : 1; this.vel += (v - this.vel) * (1 - exp(-3.2 * dt)); if (this.vel < .02 && !v) this.vel = 0; this.anda_ += dt * this.vel; if (this.festa && this.te > .7) { this.festa = false; conf.solta(this.w * .6, this.h * .4); } },
    pinta(c, w, h) {
      if (calmo.matches) { this.passa = this.e >= 2 ? 1 : 0; this.vel = this.e === 2 ? 1 : 0; }
      const s = vaiVem(this.passa); c.fillStyle = "#17120f"; c.fillRect(0, 0, w, h);
      if (s < 1) { c.save(); c.translate(-s * w * 1.1, 0); c.beginPath(); c.rect(0, 0, w, h); c.clip(); this.chapa(c, w, h); c.restore(); }
      if (s > 0) { c.save(); c.translate((1 - s) * w * 1.1, 0); this.rua(c, w, h); c.restore(); }
      conf.pinta(c);
    },
    chapa(c, w, h) {
      const t = this.t, chao = h * .72, im = fotos.chapa, alt = (chao - 4) / .515, larg = max(w, alt * im.width / im.height), a2 = larg * im.height / im.width; c.drawImage(im, (w - larg) / 2, chao - a2 * .515, larg, a2);
      const pe = c.createLinearGradient(0, h * .8, 0, h); pe.addColorStop(0, "#17120f00"); pe.addColorStop(1, "#17120f"); c.fillStyle = pe; c.fillRect(0, h * .8, w, h * .2);
      const g = c.createRadialGradient(w / 2, chao, 0, w / 2, chao, w * .5); g.addColorStop(0, "#ff781e55"); g.addColorStop(1, "#ff781e00"); c.fillStyle = g; c.fillRect(0, chao - w * .5, w, w);
      const u = w / 5.3;
      for (let i = 0; i < 2; i++) {
        const v = this.e ? faixa((t + i * .42) % 3.2, .4, 1.1) : 0, y = sin(v * PI) * h * .26, gira = cos(v * PI * 2), treme = sin(t * 61 + i * 9) * .5;
        c.save(); c.translate(w * (.29 + i * .42) + treme, chao - 4); c.globalAlpha = .8 * (1 - y / h); c.drawImage(sombra, -u * 1.4, -u * .4, u * 2.8, u * .9); c.globalAlpha = 1; c.translate(0, -y - u * .1); c.scale(1, abs(gira) < .12 ? .12 : gira); c.drawImage(fotos["l-carne"], -1.5 * u, -1.15 * u, 3 * u, 1.9 * u); c.restore();
      }
      if (calmo.matches) return; fumaca(c, t, w, chao - 14, h * .5, 20, this.e ? .13 : .07);
      if (this.e) for (let i = 0; i < 18; i++) { const q = t * 1.9 + i * .37, f = q % 1, k = floor(q), x = w * (rng(i * 31 + k) > .5 ? .29 : .71) + (rng(i * 7 + k) - .5) * w * .34, y = chao - 6 - (f * 74 - f * f * 88) * (.5 + rng(i + k * 3)); c.fillStyle = `rgba(255,190,90,${(1 - f) * .95})`; c.beginPath(); c.arc(x + (rng(i * 3 + k) - .5) * 60 * f, y, 1.7, 0, 2 * PI); c.fill(); }
    },
    rua(c, w, h) {
      const t = this.t, v = this.vel, chao = h * .74, alt = max((chao + 4) / .705, h * 1.02), larg = alt * 16 / 9, d = this.anda_ * larg * .34;
      c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip();
      // A foto se repete espelhada, então a rua nunca acaba enquanto o pedido está a caminho.
      const faz = (im, a) => { if (a <= .01) return; c.globalAlpha = a; const x0 = -(d % (2 * larg)); for (let i = 0; i < 3; i++) { const x = x0 + i * larg; if (x > w || x + larg < 0) continue; if (i % 2) { c.save(); c.translate(x + larg, 0); c.scale(-1, 1); c.drawImage(im, 0, 0, larg + 1, alt); c.restore(); } else c.drawImage(im, x, 0, larg + 1, alt); } c.globalAlpha = 1; };
      faz(fotos.rua, 1); faz(fotos["rua-mov"], lim(v * 1.3, 0, 1));
      const pw = larg * 2, px = -((d * 2.6) % pw); c.globalAlpha = lim(v * 1.2, 0, 1); for (let i = 0; i < 2; i++) c.drawImage(fotos.pista, px + i * pw, alt * .705, pw + 1, alt * .295); c.globalAlpha = 1;
      const pe = c.createLinearGradient(0, h * .8, 0, h); pe.addColorStop(0, "#17120f00"); pe.addColorStop(1, "#17120f"); c.fillStyle = pe; c.fillRect(0, h * .8, w, h * .2);
      const mw = min(w * .82, h * 1.02), mh = mw * 1044 / 1400, cm = chao + 24, pula = (sin(t * 17) * 1.1 + sin(t * 29) * .6) * v, qx = w / 2 - mw / 2, qy = cm - mh * .994, em = (a, b) => [qx + a * mw, qy + b * mh], tr = em(.2114, .7984), fr = em(.8484, .8032), emp = -sin(faixa(this.te, .1, .9) * PI) * (this.e === 2 ? .035 : -.022);
      c.globalAlpha = .9; c.drawImage(sombra, w / 2 - mw * .5, cm - mw * .045, mw, mw * .09); c.globalAlpha = 1;
      c.save(); c.translate(...tr); c.rotate(emp); c.translate(-tr[0], -tr[1]);
      const luz = em(.815, .5), f = c.createLinearGradient(luz[0], 0, luz[0] + w * .4, 0); f.addColorStop(0, "#ffe2a870"); f.addColorStop(1, "#ffe2a800"); c.globalCompositeOperation = "lighter"; c.fillStyle = f; c.beginPath(); c.moveTo(luz[0], luz[1] - 5); c.lineTo(luz[0] + w * .7, luz[1] - w * .06); c.lineTo(luz[0] + w * .7, cm + 26); c.lineTo(luz[0], luz[1] + 9); c.fill(); c.globalCompositeOperation = "source-over";
      for (const [x, y] of [tr, fr]) { const r = mw * .0985; c.save(); c.translate(x, y); c.fillStyle = "#00000059"; c.beginPath(); c.arc(0, 0, r, 0, 2 * PI); c.fill(); c.rotate(this.anda_ * 13); if (v < 1) { c.globalAlpha = 1 - v; c.drawImage(fotos.roda, -r, -r, 2 * r, 2 * r); } c.globalAlpha = v; c.drawImage(fotos["roda-giro"], -r, -r, 2 * r, 2 * r); c.restore(); }
      c.drawImage(fotos.moto, qx, qy + pula * .5, mw, mh); c.restore();
      if (!calmo.matches) for (let i = 0; i < 7; i++) { const q = (t * 2.6 + i * .31) % 1; c.fillStyle = `rgba(255,236,214,${.17 * v * sin(q * PI)})`; c.fillRect(w * .95 - q * w * 1.2, cm - (.25 + (i * 7 % 10) / 10 * 2.3) * mw / 3.7, 60 + i * 9, 1.6); }
      c.restore();
    }
  });

  // Rota pela cidade: reta, curva, reta, curva, reta, em coordenadas do chão do mapa.
  const rota = (() => { const p = []; const reta = (a, b) => { const n = Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / .06); for (let i = 0; i < n; i++) p.push([mistura(a[0], b[0], i / n), mistura(a[1], b[1], i / n)]); }, quad = (a, m, b) => { for (let i = 0; i < 24; i++) { const t = i / 24, u = 1 - t; p.push([u * u * a[0] + 2 * u * t * m[0] + t * t * b[0], u * u * a[1] + 2 * u * t * m[1] + t * t * b[1]]); } }; reta([2.8, -8.9], [2.8, -3.5]); quad([2.8, -3.5], [2.8, -2.2], [1.5, -2.2]); reta([1.5, -2.2], [-.9, -2.2]); quad([-.9, -2.2], [-2.2, -2.2], [-2.2, -.9]); reta([-2.2, -.9], [-2.2, 5.2]); p.push([-2.2, 5.2]); const d = [0]; for (let i = 1; i < p.length; i++) d.push(d[i - 1] + hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { L: d.at(-1), em(s) { let i = d.findIndex(v => v >= s); if (i < 1) i = i < 0 ? p.length - 1 : 1; const k = lim((s - d[i - 1]) / max(1e-6, d[i] - d[i - 1]), 0, 1), a = p[i - 1], b = p[i]; return [mistura(a[0], b[0], k), mistura(a[1], b[1], k), atan2(b[1] - a[1], b[0] - a[0])]; } }; })();
  const iso = (x, y, z = 0) => [(x + y) / Math.SQRT2, (y - x) * .5576 / Math.SQRT2 + z * .8301];
  const cidade = extra => acompanha({
    k: 0, mapa: 0, ...extra, fotos: ["cidade", "motos", ...extra.fotos],
    mudou(e) { if (e === 2) this.k = 0; },
    anda(dt) { const m = this.e >= 2 ? 1 : 0; this.mapa += (m - this.mapa) * (1 - exp(-4 * dt)); if (abs(m - this.mapa) < .002) this.mapa = m; if (this.e === 2) this.k = min(.9, this.k + dt / 9.5 * (this.k > .8 ? .4 : 1)); if (this.e === 3) this.k = min(1, this.k + dt * max(.35, (1 - this.k) * 1.4)); if (this.festa && this.k >= 1) { this.festa = false; conf.solta(this.w * .45, this.h * .45); } },
    pinta(c, w, h) {
      if (calmo.matches) { this.mapa = this.e >= 2 ? 1 : 0; this.k = this.e === 3 ? 1 : .55; }
      if (this.mapa < 1) this.preparo(c, w, h); if (this.mapa > 0) { c.save(); c.globalAlpha = this.mapa; this.bairro(c, w, h); c.restore(); } conf.pinta(c);
    },
    bairro(c, w, h) {
      const k = 1 - (1 - this.k) ** 1.15, L = rota.L, at = L * k, [mx, my, ang] = rota.em(at), u = w / 9.4 * 1.12, a = iso(mx, my, .7), b = iso(-.6, -1.6), fx = lim(mistura(a[0], b[0], .22), -6, 6), fy = lim(mistura(a[1], b[1], .22), -4.6, 4.6), cy = h * .56, em = (x, y, z = 0) => { const q = iso(x, y, z); return [w / 2 + (q[0] - fx) * u, cy - (q[1] - fy) * u]; }, alfa = c.globalAlpha;
      c.drawImage(fotos.cidade, w / 2 - fx * u - 11 * u, cy + fy * u - 8.5 * u, 22 * u, 17 * u);
      c.lineCap = c.lineJoin = "round"; c.lineWidth = u * .16; c.strokeStyle = extra.cor; c.beginPath(); for (let s = 0; s <= at; s += .12) { const q = rota.em(s); c.lineTo(...em(q[0], q[1])); } c.stroke();
      c.strokeStyle = "#ffffff"; c.beginPath(); for (let s = at + .7; s < L - .1; s += .42) { const q = rota.em(s), r = rota.em(min(L, s + .2)); c.moveTo(...em(q[0], q[1])); c.lineTo(...em(r[0], r[1])); } c.stroke();
      const o = em(mx, my), pu = (this.t * .9) % 1; for (const [r, f] of [[1.25 + .5 * pu, .3 * (1 - pu)], [1.12, .42]]) { c.globalAlpha = alfa * f; c.fillStyle = "#ffc629"; c.beginPath(); c.ellipse(o[0], o[1], r * u * .86, r * u * .86 * .5576, 0, 0, 2 * PI); c.fill(); }
      c.globalAlpha = alfa * .45; c.drawImage(sombra, o[0] - u * .8, o[1] - u * .3, u * 1.6, u * .66); c.globalAlpha = alfa;
      const n = ((round(ang / (2 * PI / 16)) % 16) + 16) % 16, e = u * .66; c.drawImage(fotos.motos, n % 4 * 180, floor(n / 4) * 171, 180, 171, o[0] - 2 * e, o[1] - 2.85 * e + (this.k < 1 ? sin(this.t * 21) * .9 : 0), 4 * e, 3.8 * e);
      const placa = ([x, y], txt, fundo, cor) => { c.font = "700 13px Manrope, sans-serif"; const l = min(130, c.measureText(txt).width) + 22; x = lim(x, l / 2 + 8, w - l / 2 - 8); y = max(y + sin(this.t * 2.4 + x) * 2, 58); c.fillStyle = "#200a0050"; c.beginPath(); c.roundRect(x - l / 2, y - 34, l, 30, 15); c.fill(); c.fillStyle = fundo; c.beginPath(); c.roundRect(x - l / 2, y - 38, l, 30, 15); c.fill(); c.beginPath(); c.moveTo(x - 7, y - 9); c.lineTo(x + 7, y - 9); c.lineTo(x, y); c.fill(); c.fillStyle = cor; c.textAlign = "center"; c.fillText(txt, x, y - 18, 130); };
      if (k < .5) placa(em(1.2, -9.2, 1.75), this.marca || "Loja", extra.cor, "#fff"); if (k > .3) placa(em(-4, 5.5, 1.55), "Sua casa", "#15100d", "#fff");
      const topo = c.createLinearGradient(0, 0, 0, 58); topo.addColorStop(0, "#140c06c4"); topo.addColorStop(1, "#140c0600"); c.fillStyle = topo; c.fillRect(0, 0, w, 58);
    }
  });
  const fornoCidade = cidade({
    cor: "#ef4a2c", fotos: ["forno"],
    preparo(c, w, h) {
      const t = this.t, l = max(w, h) * 1.04, x0 = (w - l) / 2, y0 = (h - l) * .74, em = (a, b) => [x0 + a * l, y0 + b * l], luz = .5 + .28 * sin(t * 11) + .16 * sin(t * 23 + 1) + .1 * sin(t * 37), f = em(.29, .6); c.drawImage(fotos.forno, x0, y0, l, l);
      c.globalCompositeOperation = "lighter"; const g = c.createRadialGradient(...f, 0, ...f, l * .46); g.addColorStop(0, `rgba(255,130,30,${lim(.3 * luz, 0, 1)})`); g.addColorStop(1, "rgba(255,106,0,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h);
      if (!calmo.matches) { for (let i = 0; i < 16; i++) { const k = (t * (.9 + i % 5 * .14) + i * .173) % 1, x = f[0] + (i % 7 - 3) * l * .017 + sin(t * 6 + i) * 4 * k, y = f[1] + l * .04 - k * l * (.13 + .03 * (i % 3)), r = (1 - k) * l * .03, q = c.createRadialGradient(x, y, 0, x, y, max(r, .1)); q.addColorStop(0, `rgba(255,${floor(194 - 120 * k)},${floor(58 - 40 * k)},${.5 * sin(k * PI)})`); q.addColorStop(1, "rgba(232,67,10,0)"); c.fillStyle = q; c.fillRect(x - r, y - r * 1.6, 2 * r, 3.2 * r); }
        for (let i = 0; i < 14; i++) { const k = (t * (.25 + .3 * rng(i)) + rng(i * 3)) % 1; c.fillStyle = `rgba(255,170,60,${.9 * sin(k * PI)})`; c.fillRect(f[0] + (rng(i * 7) - .3) * l * .3 + sin(t * 3 + i) * 6, f[1] - k * l * .36, 2, 2); } }
      c.globalCompositeOperation = "source-over"; if (!this.e || !pizza.lados[0].length) return;
      const entra = calmo.matches ? 1 : 1 - (1 - faixa(this.te, .1, 1)) ** 3, a = em(.6, 1.15), b = em(.585, .775), r = l * .22, ox = mistura(a[0], b[0], entra), oy = mistura(a[1], b[1], entra), v = { x: pizza.x, y: pizza.y, r: pizza.r, giro: pizza.giro };
      c.globalAlpha = .85 * entra; c.drawImage(sombra, ox - r * 1.1, oy - r * .35, r * 2.2, r * .95); c.globalAlpha = 1; c.save(); c.translate(ox, oy); c.scale(1, .4); Object.assign(pizza, { x: 0, y: 0, r, giro: t * .4 }); pizza.corpo(c); Object.assign(pizza, v); c.restore();
      if (!calmo.matches) for (let i = 0; i < 18; i++) { const k = (t * (.8 + rng(i * 13)) + rng(i * 5)) % 1, q = rng(i * 11) * 6.3, s = sqrt(rng(i * 17)) * .72; c.fillStyle = `rgba(255,236,180,${.6 * (1 - k) * entra})`; c.beginPath(); c.arc(ox + cos(q) * s * r, oy + sin(q) * s * r * .4 - r * .04, 1 + 3 * k, 0, 2 * PI); c.fill(); }
      if (!calmo.matches) fumaca(c, t, w, oy - r * .2, h * .3, 8, .1);
    }
  });
  const pacoteCidade = cidade({
    cor: "#1b1a18", fotos: ["parede", "sacola-loja", "r-lisa-preto", "r-polo-verde", "r-botao-offwhite"], pecas: [],
    preparo(c, w, h) {
      const im = fotos.parede, k = max(w / im.width, h * 1.25 / im.height); c.drawImage(im, (w - im.width * k) / 2, -h * .12, im.width * k, im.height * k);
      const b = fotos["sacola-loja"], bh = h * .66, bw = bh * b.width / b.height, x = w / 2 - bw / 2, chao = h * .93, y = chao - bh, boca = y + bh * .3, l = (this.pecas.length ? this.pecas : ["r-lisa-preto", "r-polo-verde", "r-botao-offwhite"]).filter(n => fotos[n]), ciclo = 1.7, q = this.t / ciclo, f = this.e && !calmo.matches ? q % 1 : 0;
      c.globalAlpha = .8; c.drawImage(sombra, w / 2 - bw * .75, chao - bh * .1, bw * 1.5, bh * .2); c.globalAlpha = 1; const amassa = 1 - sin(faixa(f, .74, .98) * PI) * .035;
      c.save(); c.translate(w / 2, chao); c.scale(2 - amassa, amassa); c.drawImage(b, -bw / 2, -bh, bw, bh); c.restore();
      if (l.length && this.e && !calmo.matches) { const p = fotos[l[floor(q) % l.length]], pw = bw * .72, ph = pw * p.height / p.width, yy = mistura(-ph, boca + 4, f < .8 ? (f / .8) ** 2 : 1); c.save(); c.beginPath(); c.rect(0, -400, w, boca + 400); c.clip(); c.globalAlpha = 1 - faixa(f, .78, .9); c.drawImage(p, w / 2 - pw / 2 - bw * .05, yy, pw, ph); c.restore(); }
    }
  });

  /* ───── Palco: um canvas que mede, anima só enquanto está visível e repassa o toque para a cena ───── */
  class Palco {
    constructor(tela) {
      Object.assign(this, { tela, c: tela.getContext("2d"), cena: null, w: 0, h: 0, id: 0, ult: 0, visivel: false, travado: false }); this.bate = this.bate.bind(this);
      new ResizeObserver(() => this.mede()).observe(tela); new IntersectionObserver(([e]) => { this.visivel = e.isIntersecting; this.acorda(); }, { rootMargin: "60px" }).observe(tela);
      let px = 0, py = 0, x0 = 0, y0 = 0, tx = 0, vx = 0, andou = false, meu = false;
      tela.addEventListener("pointerdown", e => { const s = this.cena; if (this.travado || !s?.pronta || !s.toca) return; const b = tela.getBoundingClientRect(); px = x0 = e.clientX; py = y0 = e.clientY; tx = e.timeStamp; vx = 0; andou = false; meu = preso = true; tela.setPointerCapture(e.pointerId); s.pegou?.(px - b.left, py - b.top); this.acorda(); });
      tela.addEventListener("pointermove", e => { if (!meu) return; const dx = e.clientX - px, dy = e.clientY - py; if (hypot(e.clientX - x0, e.clientY - y0) > 7) andou = true; if (!andou) return; vx = mistura(vx, dx / max(4, e.timeStamp - tx) * 1000, .5); tx = e.timeStamp; px = e.clientX; py = e.clientY; this.cena.arrasta?.(dx, dy, vx); this.acorda(); });
      const larga = e => { if (!meu) return; meu = preso = false; const s = this.cena, b = tela.getBoundingClientRect(); if (andou) s.solta?.(e.timeStamp - tx > 90 ? 0 : vx); else if (e.type === "pointerup") s.toca?.(x0 - b.left, y0 - b.top); else if (s.pega >= 0) s.pega = -1; if (s === roupa && !andou) s.alvo = round(s.alvo); this.acorda(); if (calmo.matches) this.desenha(); };
      tela.addEventListener("pointerup", larga); tela.addEventListener("pointercancel", larga);
    }
    async abre(cena) {
      if (this.cena === cena && cena.pronta) { cena.palco = this; this.mede(); return true; }
      this.cena = cena; cena.palco = this; this.tela.classList.add("carregando");
      try { await carrega(cena.fotos); } catch { return false; }
      if (this.cena !== cena) return true;
      cena.pronta = true; this.tela.classList.remove("carregando"); this.mede(); if (this.w) cena.mede(this.w, this.h); cena.entra?.(); this.desenha(); this.acorda(); return true;
    }
    mede() { const w = this.tela.clientWidth, h = this.tela.clientHeight; if (!w || !h) return; const r = min(2, devicePixelRatio || 1); if (this.tela.width !== round(w * r) || this.tela.height !== round(h * r)) { this.tela.width = round(w * r); this.tela.height = round(h * r); } this.w = w; this.h = h; this.cena?.mede(w, h); if (this.cena?.pronta) this.desenha(); this.acorda(); }
    desenha() { if (!this.w || !this.cena?.pronta) return; const r = this.tela.width / this.w, c = this.c; c.setTransform(r, 0, 0, r, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, this.w, this.h); this.cena.pinta(c, this.w, this.h); }
    bate(t) { this.id = 0; const dt = min(.05, max(0, (t - this.ult) / 1000)); this.ult = t; if (!this.cena?.pronta || !this.w) return; const parada = this.cena.passo(dt); this.desenha(); if (!parada && this.visivel) this.id = requestAnimationFrame(this.bate); }
    acorda() { if (!this.id && this.visivel && this.w && this.cena?.pronta) { this.ult = performance.now(); this.id = requestAnimationFrame(this.bate); } }
  }
  return { calmo, Palco, carrega, lanche, pizza, sabores, roupa, pecas, provador, estudio, chapaRua, fornoCidade, pacoteCidade, ondeCesta: f => daCesta = f, lista };
})();

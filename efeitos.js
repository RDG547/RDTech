// Efeitos do site: chip e trilhas dos serviços, onda de luz, fio do processo, globo do Mandato, morro e mapa do LaFAC e pedido de orçamento.
(() => {
  const um = (s, c = document) => c.querySelector(s);
  const todos = (s, c = document) => Array.from(c.querySelectorAll(s));
  const calmo = matchMedia("(prefers-reduced-motion: reduce)");
  const lim = (v, a, b) => Math.min(b, Math.max(a, v));
  const { sin, cos, abs, PI, max, min, floor, random, exp, sqrt } = Math;

  // Roda uma função a cada quadro só enquanto o elemento está na tela e a função pede para continuar.
  function relogio(alvo, passo, margem = "80px") {
    let id = 0, visto = false, ult = 0;
    const bate = t => { id = 0; const dt = min(.05, max(0, (t - ult) / 1000)); ult = t; if (passo(dt) !== false && visto) id = requestAnimationFrame(bate); };
    const acorda = () => { if (!id && visto) { ult = performance.now(); id = requestAnimationFrame(bate); } };
    new IntersectionObserver(([e]) => { visto = e.isIntersecting; acorda(); }, { rootMargin: margem }).observe(alvo);
    return acorda;
  }

  /* Serviços: trilhas de circuito ligam cada frente ao chip. Apontar para uma frente acende a trilha e abre o chip. */
  const central = um(".central");
  if (central) {
    const chip = um(".chip", central), trilhas = um(".trilhas", central), frentes = todos(".frente", central); let a = 0, v = 0, dedo = 0, foco = -1, tempo = 0, vez = 0, linhas = [];
    const mede = () => {
      const o = central.getBoundingClientRect(), c = chip.getBoundingClientRect(), tres = frentes[0].getBoundingClientRect().right < c.left + c.width * .3; linhas = []; trilhas.style.display = tres ? "" : "none"; if (!tres) return;
      trilhas.setAttribute("viewBox", `0 0 ${o.width} ${o.height}`); const cx = c.left - o.left + c.width / 2, cy = c.top - o.top + c.height * .5, r = c.width / 2, k = 14;
      // Cada trilha segue reta pelo título, desce no vão entre a coluna e o chip e entra de lado, com os cantos chanfrados.
      trilhas.innerHTML = frentes.map((f, i) => {
        const q = f.getBoundingClientRect(), t = um("h3", f).getBoundingClientRect(), s = i < 3 ? 1 : -1, n = i % 3 - 1, x = s > 0 ? q.left - o.left + larg(f) + 14 : q.left - o.left - 14, y = t.top - o.top + t.height / 2, vao = (s > 0 ? q.right : q.left) - o.left + s * (n ? 20 : 34), y2 = cy + n * r * .34 - (n ? 0 : r * .06), x2 = cx - s * r * (n < 0 ? .7 : n ? .74 : .78), d = Math.sign(y2 - y) || 1, reto = abs(y2 - y) < 2 * k + 2;
        const p = reto ? `M${x} ${y}H${x2}` : s > 0 ? `M${x} ${y}H${max(x, vao - k)}L${vao} ${y + d * k}V${y2 - d * k}L${vao + k} ${y2}H${x2}` : `M${x} ${y}H${min(x, vao + k)}L${vao} ${y + d * k}V${y2 - d * k}L${vao - k} ${y2}H${x2}`;
        return `<path class="fixa" d="${p}"/><path class="luz" d="${p}"/><circle cx="${x}" cy="${y}" r="6"/>`;
      }).join("");
      linhas = todos(".luz", trilhas).map(q => ({ q, l: q.getTotalLength(), fixa: q.previousElementSibling })); linhas.forEach(l => { l.q.style.strokeDasharray = "26 " + (l.l + 30); l.q.style.strokeDashoffset = 26; });
    };
    // largura do ícone com o texto do título
    const larg = f => { const h = um("h3", f), r = document.createRange(); r.selectNodeContents(h); return r.getBoundingClientRect().right - h.getBoundingClientRect().left; };
    const acorda = relogio(central, dt => {
      tempo += dt; const alvo = max(dedo, foco >= 0 ? .75 : 0, .12 + .1 * sin(tempo * 1.1)); for (let s = dt; s > 1e-5; s -= 1 / 240) { const d = min(s, 1 / 240); v += ((alvo - a) * 90 - v * 13) * d; a += v * d; } chip.style.setProperty("--abre", a.toFixed(4));
      vez += dt / 1.5; const k = floor(vez) % 6, f = vez % 1; linhas.forEach((l, i) => { const on = foco >= 0 ? i === foco : i === [0, 4, 2, 3, 1, 5][k]; l.q.style.strokeDashoffset = on ? 26 - (foco >= 0 ? (tempo * 1.4) % 1 : f) * (l.l + 30) : 26; l.fixa.classList.toggle("acesa", i === foco); });
      return !calmo.matches;
    }, "0px");
    frentes.forEach((f, i) => { f.addEventListener("pointerenter", () => { foco = i; acorda(); }); f.addEventListener("pointerleave", () => foco = -1); f.addEventListener("focusin", () => foco = i); f.addEventListener("focusout", () => foco = -1); });
    let solta; chip.addEventListener("pointerdown", () => { dedo = 1; clearTimeout(solta); acorda(); }); ["pointerup", "pointercancel", "pointerleave"].forEach(n => chip.addEventListener(n, () => { clearTimeout(solta); solta = setTimeout(() => dedo = 0, 500); }));
    new ResizeObserver(mede).observe(central); document.fonts?.ready.then(mede);
  }

  /* Onda de luz na emenda das seções: muda de forma quando a demonstração muda. */
  const onda = um(".onda-luz");
  if (onda) {
    const formas = { lanche: [.62, .3, .5, .74, .4], pizza: [.3, .66, .72, .36, .22], roupa: [.72, .56, .28, .3, .62], estudio: [.26, .4, .74, .58, .2] };
    let y = [...formas.lanche], alvo = y; const caminhos = todos("path", onda), W = 1000, H = 110;
    const desenha = () => {
      const p = y.map((q, i) => [W * i / 4, H * q]); let d = `M${p[0]}`;
      for (let i = 0; i < 4; i++) { const a = p[max(i - 1, 0)], b = p[i], c = p[i + 1], e = p[min(i + 2, 4)]; d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c[0]} ${c[1]}`; }
      caminhos.forEach(q => q.setAttribute("d", q.classList.contains("papel") ? d + `V${H + 2}H0Z` : d));
    };
    const acorda = relogio(onda, dt => { let m = 0; y = y.map((q, i) => { const d = alvo[i] - q; m = max(m, abs(d)); return q + d * (1 - exp(-5.5 * dt)); }); desenha(); return m > .002; });
    addEventListener("demo", e => { alvo = formas[e.detail]; if (calmo.matches) { y = [...alvo]; desenha(); } else acorda(); });
    desenha();
  }

  /* Como funciona: o fio acende conforme a página rola, e cada placa balança quando a luz chega nela. */
  const varal = um(".varal");
  if (varal) {
    const placas = todos(".placa", varal), svg = um(".varal-fio"), apagado = um(".apagado", svg), acesos = todos(".aceso", svg), conta = um(".conta", svg), caixa = svg.parentElement;
    let total = 0, prego = [], p = 0, alvo = 0; const pend = placas.map(() => ({ a: 0, w: 0, on: false }));
    svg.classList.add("pronto"); varal.classList.add("viva");
    function mede() {
      const b = caixa.getBoundingClientRect(), r = placas.map(q => { const t = q.getBoundingClientRect(); return { x: t.left - b.left + t.width / 2, y: q.offsetTop + varal.offsetTop, w: t.width, h: q.offsetHeight }; });
      svg.setAttribute("viewBox", `0 0 ${b.width} ${b.height}`);
      const deitado = r[1].x - r[0].x > 40, partes = []; let d;
      if (deitado) {
        d = `M-20 ${r[0].y - 26}`; let ax = -20, ay = r[0].y - 26;
        [...r, { x: b.width + 20, y: r[3].y - 30 }].forEach((q, i) => { d += `Q${(ax + q.x) / 2} ${max(ay, q.y) + 30} ${q.x} ${q.y}`; ax = q.x; ay = q.y; if (i < 4) partes.push(d); });
      } else {
        d = `M${b.width / 2} ${max(0, r[0].y - 60)}`;
        r.forEach((q, i) => { if (!i) d += `L${q.x} ${q.y}`; else { const o = r[i - 1], s = i % 2 ? 1 : -1, bx = q.x + s * (o.w / 2 + 13); d += `C${bx + s * 6} ${o.y + 8} ${bx} ${o.y + 30} ${bx} ${o.y + 74}L${bx} ${q.y - 52}C${bx} ${q.y - 18} ${q.x + s * 60} ${q.y - 16} ${q.x} ${q.y}`; } partes.push(d); });
      }
      [apagado, ...acesos].forEach(q => q.setAttribute("d", d)); total = apagado.getTotalLength();
      const m = document.createElementNS("http://www.w3.org/2000/svg", "path"); prego = partes.map(q => { m.setAttribute("d", q); return m.getTotalLength(); });
      acesos.forEach(q => q.style.strokeDasharray = total + " " + total); mira(); pinta();
    }
    function mira() { const b = caixa.getBoundingClientRect(); alvo = calmo.matches ? 1 : lim((innerHeight * .78 - b.top) / max(1, b.height * (b.width > 860 ? .8 : .98)), 0, 1); }
    function pinta() {
      const l = total * p; acesos.forEach(q => q.style.strokeDashoffset = total - l);
      const c = apagado.getPointAtLength(l); conta.setAttribute("transform", `translate(${c.x} ${c.y})`); conta.style.opacity = p > .005 && p < .995 ? 1 : 0;
      placas.forEach((q, i) => { const on = l >= prego[i] - 2; if (on !== pend[i].on) { pend[i].on = on; q.classList.toggle("acesa", on); if (on && !calmo.matches) pend[i].w += (i % 2 ? -1 : 1) * .62; } });
    }
    const acorda = relogio(caixa, dt => {
      p += (alvo - p) * (1 - exp(-5 * dt)); if (abs(alvo - p) < .0006) p = alvo; pinta(); let quieto = p === alvo;
      pend.forEach((k, i) => { for (let s = dt; s > 1e-5; s -= 1 / 180) { const d = min(s, 1 / 180); k.w += (-34 * k.a - 1.9 * k.w) * d; k.a += k.w * d; } if (abs(k.a) > .0008 || abs(k.w) > .006) quieto = false; else k.a = k.w = 0; placas[i].style.setProperty("--giro", k.a.toFixed(4) + "rad"); });
      return !quieto;
    });
    addEventListener("scroll", () => { mira(); acorda(); }, { passive: true });
    new ResizeObserver(() => { mede(); acorda(); }).observe(caixa); document.fonts?.ready.then(mede);
    placas.forEach((q, i) => q.addEventListener("pointerenter", e => { if (!calmo.matches && e.pointerType === "mouse") { pend[i].w += e.offsetX > q.offsetWidth / 2 ? -.35 : .35; acorda(); } }));
    if (calmo.matches) { p = 1; }
  }

  /* Globo do Mandato: a mesma textura do jogo numa esfera calculada no shader. Arraste para girar. */
  todos("canvas.globo").forEach(tela => {
    const gl = tela.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" }); if (!gl) return;
    const vs = "#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
    const fs = `#version 300 es
precision highp float;uniform vec2 uT,uC,uG;uniform float uR,uS;uniform sampler2D uM,uL;out vec4 o;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec2 q=(gl_FragCoord.xy-uC)/uR;float l=length(q);
vec3 c=mix(vec3(.016,.036,.05),vec3(.028,.085,.105),clamp(1.25-l*.45,0.,1.));
vec2 g=gl_FragCoord.xy/(uT.y/22.)+vec2(uS*.02,0.),id=floor(g);float r=h(id);
if(r>.74){vec2 f=fract(g)-.5-(vec2(h(id+3.1),h(id+7.7))-.5)*.8;c+=vec3(.75,.85,.9)*smoothstep(.06,0.,length(f))*(.25+.75*h(id+1.7))*(.7+.3*sin(uS*1.4+r*60.));}
vec2 sd=normalize(q+1e-4);float a=l>1.?exp(-(l-1.)*13.):0.;c+=vec3(.24,.58,.68)*a*(.42+.3*dot(sd,vec2(-.5,.8)))+vec3(.95,.72,.36)*exp(-max(l-1.,0.)*30.)*max(0.,dot(sd,vec2(-.55,.83)))*.24;
float z=sqrt(max(0.,1.-l*l));vec3 n=vec3(q,z),s=normalize(vec3(-.5,.36,.62));
float cp=cos(uG.y),sp=sin(uG.y),cl=cos(uG.x),sl=sin(uG.x);vec3 w=vec3(n.x,n.y*cp+n.z*sp,n.z*cp-n.y*sp);w=vec3(w.x*cl+w.z*sl,w.y,w.z*cl-w.x*sl);
float k=atan(w.x,w.z)/6.2831853,u=fract(k+.5),v=fract(k+1.)-.5;u=fwidth(u)<=fwidth(v)+.01?u:v;vec2 uv=vec2(u,.5-asin(clamp(w.y,-1.,1.))/3.1415927);
vec3 m=texture(uM,uv).rgb;vec2 lz=texture(uL,uv).rg;float nv=texture(uL,uv+vec2(uS*.0016,0.)).g;
float day=smoothstep(-.18,.34,dot(n,s));vec3 t=m*mix(.4,1.12,day);t+=vec3(1.,.76,.4)*pow(lz.r,1.1)*(1.-day)*1.25;
float b=smoothstep(.08,.95,nv)*.34;t=mix(t,mix(vec3(.13,.2,.25),vec3(.93,.96,.95),day),b);
t=mix(t,vec3(.26,.56,.64)*(.45+.75*day),pow(1.-z,3.2)*.62);
float e=1.5/uR;o=vec4(mix(t,c,smoothstep(1.-e,1.+e,l)),1.);}`;
    const cria = (t, s) => { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); return q; }, prog = gl.createProgram();
    gl.attachShader(prog, cria(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, cria(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    tela.closest("section[hidden]")?.removeAttribute("hidden"); // só aparece onde o navegador consegue desenhar o globo
    gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const lug = gl.getAttribLocation(prog, "a"); gl.enableVertexAttribArray(lug); gl.vertexAttribPointer(lug, 2, gl.FLOAT, false, 0, 0);
    const U = Object.fromEntries(["uT", "uC", "uG", "uR", "uS", "uM", "uL"].map(n => [n, gl.getUniformLocation(prog, n)])); gl.uniform1i(U.uM, 0); gl.uniform1i(U.uL, 1);
    let andou = 0, lon = -1.02, lat = -.12, vx = .1, vy = 0, preso = false, tempo = 0, pronto = false, pedindo = false, x0 = 0, y0 = 0, t0 = 0, R = 1, dpr = 1; const giro = .085;
    const textura = (i, nome) => new Promise((ok, ruim) => { const im = new Image(); im.onload = () => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const an = gl.getExtension("EXT_texture_filter_anisotropic"); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); ok(); }; im.onerror = ruim; im.src = "/assets/jogos/" + nome + ".webp"; });
    const desenha = () => {
      const w = tela.clientWidth, h = tela.clientHeight; if (!w) return; dpr = min(2, devicePixelRatio || 1); const a = Math.round(w * dpr), b = Math.round(h * dpr); if (tela.width !== a || tela.height !== b) { tela.width = a; tela.height = b; }
      const cx = +(tela.dataset.cx || .5), larg = matchMedia("(max-width: 760px)").matches, cy = +(larg && tela.dataset.cym || tela.dataset.cy || .5); R = min(h * +(tela.dataset.raio || .44), w * (larg && tela.dataset.cym ? .4 : .46));
      gl.viewport(0, 0, a, b); gl.uniform2f(U.uT, a, b); gl.uniform2f(U.uC, a * (larg ? .5 : cx), b * (1 - cy)); gl.uniform1f(U.uR, R * dpr); gl.uniform2f(U.uG, lon, lat); gl.uniform1f(U.uS, tempo); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const acorda = relogio(tela, dt => {
      if (!pronto) { if (!pedindo) { pedindo = true; Promise.all([textura(0, "mandato-terra"), textura(1, "mandato-luzes")]).then(() => { pronto = true; tela.classList.add("pronto"); acorda(); }, () => {}); } return false; }
      if (!calmo.matches) tempo += dt; if (!preso) { const f = exp(-2.4 * dt), base = calmo.matches ? 0 : giro; vx = base + (vx - base) * f; vy *= f; lon += vx * dt; lat = lim(lat + vy * dt, -1.1, 1.1); }
      desenha(); return !calmo.matches || preso || abs(vx) > .002 || abs(vy) > .002;
    }, "200px");
    tela.addEventListener("pointerdown", e => { preso = true; andou = 0; x0 = e.clientX; y0 = e.clientY; t0 = e.timeStamp; vx = vy = 0; tela.setPointerCapture(e.pointerId); acorda(); });
    tela.addEventListener("pointermove", e => { if (!preso) return; const dx = (e.clientX - x0) / R, dy = (e.clientY - y0) / R, dt = max(8, e.timeStamp - t0) / 1000; x0 = e.clientX; y0 = e.clientY; t0 = e.timeStamp; andou += abs(dx) + abs(dy); lon -= dx; lat = lim(lat + dy, -1.1, 1.1); vx += (lim(-dx / dt, -5, 5) - vx) * .5; vy += (lim(dy / dt, -4, 4) - vy) * .5; });
    ["pointerup", "pointercancel"].forEach(n => tela.addEventListener(n, e => { if (e.timeStamp - t0 > 90) vx = vy = 0; preso = false; acorda(); if (n === "pointerup" && andou < .02) tela.closest(".catalog-card")?.querySelector("h3 a").click(); }));
    new ResizeObserver(() => { if (pronto) desenha(); }).observe(tela);
  });

  /* Morro do LaFAC: as casas caem no lugar, a bandeira fica no vento. */
  todos(".morro").forEach(m => {
    if (calmo.matches) { m.pauseAnimations?.(); m.classList.add("montado"); return; }
    new IntersectionObserver(([e]) => { if (e.isIntersecting) { m.classList.add("montado"); m.unpauseAnimations?.(); } else m.pauseAnimations?.(); }, { threshold: .3 }).observe(m);
    todos(".casa", m).forEach(c => c.addEventListener("pointerdown", () => c.animate([{ translate: "0 0" }, { translate: "0 -46px" }, { translate: "0 0" }, { translate: "0 -12px" }, { translate: "0 0" }], { duration: 620, easing: "ease-out" })));
  });

  /* Mapa do LaFAC: uma disputa pequena, jogável no navegador. */
  const mapa = um(".mapa-disputa");
  if (mapa) {
    const linhas = ["40000", "3c2000", "1cf000", "3fff000", "1fffc00", "1ffff00", "1fffff0", "3fffff0", "7fffffe", "ffffffc", "ffffffe", "ffffffc", "3bffffc", "7ffff8", "1ffff8", "7fff0", "7fff0", "3fff0", "1fff0", "3ffe0", "1ffe0", "3ffc0", "ffc0", "7c00", "7c00", "7800", "fc00", "1f000", "f000", "6000", "2000"].map(l => parseInt(l, 16).toString(2).padStart(28, "0")), cores = ["#ffc53d", "#ff6f91", "#27c2b0", "#3f7bf0", "#ff8a2b"], c = mapa.getContext("2d"), cel = [], por = new Map();
    linhas.forEach((l, y) => [...l].forEach((b, x) => { if (b === "1") { por.set(x + "," + y, cel.length); cel.push({ x, y, d: -1, t: 1, f: 0, viz: [] }); } }));
    cel.forEach(q => { const i = q.y % 2; q.viz = [[-1, 0], [1, 0], [i - 1, -1], [i, -1], [i - 1, 1], [i, 1]].map(([a, b]) => por.get(q.x + a + "," + (q.y + b))).filter(v => v !== undefined); });
    const placar = um("[data-territorio]"), dica = um("[data-dica]"), refaz = um("[data-refaz]"); let W = 0, H = 0, L = 10, ox = 0, oy = 0, fila = [], relogio2 = 0, tempo = 0, fim = false, ondas = [], mexeu = false;
    const quantos = d => cel.reduce((s, q) => s + (q.d === d), 0);
    function novo() {
      cel.forEach(q => { q.d = -1; q.t = 1; q.f = 0; }); fila = []; ondas = []; fim = false; mexeu = false;
      const sem = [[17, 17], [6, 9], [22, 10], [15, 25], [14, 5]].map(([x, y]) => por.get(x + "," + y)), abertos = sem.map((s, d) => { cel[s].d = d; return [s]; }); let falta = cel.length - 5;
      while (falta > 0) { let andou = false; abertos.forEach((f, d) => { for (let k = 0; k < 3; k++) { if (!f.length) return; const i = floor(random() * f.length), v = cel[f[i]].viz.filter(n => cel[n].d < 0); if (!v.length) { f.splice(i, 1); k--; continue; } const n = v[floor(random() * v.length)]; cel[n].d = d; f.push(n); falta--; andou = true; } }); if (!andou) { cel.forEach(q => { if (q.d < 0) { q.d = 1; falta--; } }); } }
      conta(); dica.textContent = "Você é o amarelo. Toque numa área vizinha para avançar."; refaz.hidden = true;
    }
    function conta() { const p = Math.round(quantos(0) / cel.length * 100); placar.textContent = p + "%"; if (fim) return; if (p >= 60) { fim = true; dica.textContent = "O mapa é seu. Quer disputar de novo?"; refaz.hidden = false; } else if (p < 1) { fim = true; dica.textContent = "Os rivais tomaram tudo. Tente outra vez."; refaz.hidden = false; } }
    const toma = (i, d, atraso) => fila.push({ i, d, t: atraso });
    const meio = q => [ox + L * (q.x + .5 + (q.y % 2 ? .5 : 0)), oy + L * .866 * (q.y + .6)];
    function ataca(i) {
      if (fim) return; const q = cel[i]; if (q.d === 0) { dica.textContent = "Essa área já é sua. Toque numa cor vizinha."; return; }
      if (!q.viz.some(n => cel[n].d === 0)) { dica.textContent = "Longe demais. Avance por uma área encostada na sua."; return; }
      mexeu = true; dica.textContent = "Avançando. Cuidado com as outras bordas."; toma(i, 0, 0); q.viz.filter(n => cel[n].d === q.d).forEach((n, k) => toma(n, 0, .12 + k * .09)); ondas.push({ i, t: 0 }); acorda();
    }
    function pinta() {
      const r = mapa.width / W; c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, W, H);
      cel.forEach(q => {
        const [x, y] = meio(q), borda = q.viz.length < 6 || q.viz.some(n => cel[n].d !== q.d), s = L * .54 * (q.t < 1 ? .55 + .45 * (1 + 2.7 * (q.t - 1) ** 3 + 1.7 * (q.t - 1) ** 2) : 1);
        c.globalAlpha = q.d === 0 ? 1 : borda ? .92 : .66; c.fillStyle = cores[q.d]; c.beginPath(); for (let k = 0; k < 6; k++) { const a = PI / 6 + k * PI / 3; c[k ? "lineTo" : "moveTo"](x + cos(a) * s, y + sin(a) * s); } c.closePath(); c.fill();
        if (q.f > 0) { c.globalAlpha = q.f * .8; c.fillStyle = "#fff"; c.fill(); }
      });
      ondas.forEach(o => { const [x, y] = meio(cel[o.i]); c.globalAlpha = 1 - o.t; c.strokeStyle = "#fff"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, L * (.6 + o.t * 3.2), 0, 2 * PI); c.stroke(); }); c.globalAlpha = 1;
    }
    const acorda = relogio(mapa, dt => {
      tempo += dt; relogio2 += dt;
      if (relogio2 > .34 && !fim && !(calmo.matches && !mexeu)) { relogio2 = 0; for (let d = 1; d < 5; d++) { if (random() < .5) continue; const b = cel.map((q, i) => i).filter(i => cel[i].d === d && cel[i].viz.some(n => cel[n].d !== d)); if (!b.length) continue; const v = cel[b[floor(random() * b.length)]].viz.filter(n => cel[n].d !== d && (cel[n].d !== 0 || (mexeu && random() < .5))); if (v.length) toma(v[floor(random() * v.length)], d, 0); } }
      let mudou = false; fila = fila.filter(f => { f.t -= dt; if (f.t > 0) return true; const q = cel[f.i]; if (q.d !== f.d) { q.d = f.d; q.t = 0; q.f = f.d === 0 ? 1 : .35; mudou = true; } return false; });
      cel.forEach(q => { if (q.t < 1) q.t = min(1, q.t + dt / .32); if (q.f > 0) q.f = max(0, q.f - dt * 2.6); }); ondas = ondas.filter(o => (o.t += dt / .6) < 1); if (mudou) conta(); pinta();
    });
    const mede = () => { const b = mapa.getBoundingClientRect(); if (!b.width) return; W = b.width; H = b.height; const r = min(2, devicePixelRatio || 1); mapa.width = Math.round(W * r); mapa.height = Math.round(H * r); L = min(W / 28.8, H / (31 * .866 + 1)); ox = (W - L * 28.5) / 2 + L * .3; oy = (H - L * .866 * 31.2) / 2; pinta(); };
    mapa.addEventListener("click", e => { const b = mapa.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let m = -1, md = L * 1.7; cel.forEach((q, i) => { const [a, d] = meio(q), k = Math.hypot(a - x, d - y); if (k < md) { md = k; m = i; } }); if (m >= 0) ataca(m); });
    mapa.addEventListener("keydown", e => { if (e.key !== "Enter" && e.key !== " ") return; e.preventDefault(); const b = cel.map((q, i) => i).filter(i => cel[i].d > 0 && cel[i].viz.some(n => cel[n].d === 0)); if (b.length) ataca(b[floor(random() * b.length)]); });
    refaz.addEventListener("click", () => { novo(); acorda(); }); novo(); new ResizeObserver(mede).observe(mapa);
  }

  /* Pedido de orçamento. Nada é guardado no site: a mensagem sai pronta no WhatsApp ou no e-mail da pessoa. */
  const form = um("#form-orcamento");
  if (form) {
    const zap = (form.dataset.whatsapp || "").replace(/\D/g, ""), email = form.dataset.email, estado = um(".form-estado"), botao = um("[type=submit] span", form), copia = um("[data-copiar] span", form);
    if (zap) botao.textContent = "Enviar pelo WhatsApp";
    const texto = () => { const d = new FormData(form), v = n => String(d.get(n) || "").trim(); return `Olá! Quero um orçamento da RDTech.\n\nTipo de projeto: ${d.getAll("tipo").join(", ") || "Ainda não sei"}\nNome: ${v("nome")}\nNegócio: ${v("negocio") || "Não informado"}${v("retorno") && `\nResponder em: ${v("retorno")}`}\n\nO que preciso:\n${v("ideia")}`; };
    form.addEventListener("submit", e => {
      e.preventDefault(); const t = texto();
      if (zap) open(`https://wa.me/${zap}?text=${encodeURIComponent(t)}`, "_blank", "noopener"); else location.href = `mailto:${email}?subject=${encodeURIComponent("Pedido de orçamento")}&body=${encodeURIComponent(t.replace(/\n/g, "\r\n"))}`;
      estado.hidden = false; um("p", estado).textContent = zap ? "O WhatsApp abriu com o pedido pronto. Falta só tocar em enviar. Se nada abriu, copie o pedido e mande para (21) 97879-4705." : `Seu aplicativo de e-mail abriu com o pedido pronto. Falta só enviar. Se nada abriu, copie o pedido e mande para ${email}.`;
    });
    um("[data-copiar]").addEventListener("click", async () => { if (!form.reportValidity()) return; const b = copia; try { await navigator.clipboard.writeText(texto()); b.textContent = "Pedido copiado"; } catch { b.textContent = "Não deu para copiar"; } estado.hidden = false; um("p", estado).textContent = zap ? "Cole a mensagem na conversa do WhatsApp (21) 97879-4705." : `Cole a mensagem num e-mail para ${email}.`; setTimeout(() => b.textContent = "Copiar o pedido", 3200); });
    const p = new URLSearchParams(location.search).get("projeto"); if (p) { const i = todos("[name=tipo]", form).find(q => q.dataset.chave === p); if (i) i.checked = true; }
  }
})();

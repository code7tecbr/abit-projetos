/* Interações do site da ABIT (abitprojetos.com.br). Sem bibliotecas.
   A página funciona sem este arquivo; ele acrescenta o movimento:
   - no início, a malha estrutural ganha volume onde o ponteiro passa e também se mexe sozinha;
   - a logo inclina acompanhando o ponteiro e uma luz dourada segue o ponteiro pela página;
   - os serviços abrem ao passar o ponteiro (ou ao tocar); a galeria amplia a foto apontada e troca sozinha;
   - os números contam, as seções aparecem ao rolar e o menu marca a seção em que se está;
   - os cliques de contato e de serviço vão para o Google Analytics com os mesmos nomes de antes. */
(() => {
  'use strict';
  const d = document, R = d.documentElement;
  const $ = (s, e = d) => e.querySelector(s), $$ = (s, e = d) => [...e.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;      // a pessoa pediu menos movimento no aparelho
  const comMouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const temIO = 'IntersectionObserver' in window;
  const gtag = (...a) => { try { if (typeof window.gtag === 'function') window.gtag(...a); } catch (e) { /* sem medição, a página segue */ } };
  R.classList.add('js');

  // ---------- barra de cima e menu do celular ----------
  const topo = $('.topo');
  if (topo) { const rolou = () => topo.classList.toggle('rolou', scrollY > 24); addEventListener('scroll', rolou, { passive: true }); rolou(); }
  const hamb = $('.hamb'), gaveta = $('.gaveta');
  if (hamb && gaveta) {
    const menu = ab => { hamb.classList.toggle('ab', ab); gaveta.classList.toggle('ab', ab); hamb.setAttribute('aria-expanded', String(ab)); R.style.overflow = ab ? 'hidden' : ''; };
    hamb.addEventListener('click', () => menu(!gaveta.classList.contains('ab')));
    gaveta.addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
    matchMedia('(min-width: 901px)').addEventListener('change', () => menu(false));
  }
  // o menu marca a seção que está no meio da tela
  const links = $$('.menu a[href^="#"]');
  if (temIO && links.length) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('aqui', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(s => io.observe(s));
  }

  // no rodapé, o texto em cima do WhatsApp some para não cobrir o carimbo (o botão verde continua)
  const zap = $('.zap'), rodape = $('.rodape');
  if (temIO && zap && rodape) new IntersectionObserver(es => zap.classList.toggle('curto', es[0].isIntersecting), { rootMargin: '0px 0px -120px 0px' }).observe(rodape);

  // ---------- aparecer ao rolar ----------
  const revs = $$('.rev');
  if (!temIO || calmo) revs.forEach(e => e.classList.add('vis'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } }), { threshold: .1, rootMargin: '0px 0px -6% 0px' });
    revs.forEach(e => io.observe(e));
  }

  // ---------- os números do início contam até o valor ----------
  const nums = $$('.cota .num');
  if (nums.length && temIO && !calmo) {
    const conta = el => {
      const n = +el.dataset.n || 0, t0 = performance.now();
      const passo = t => { const p = Math.min(1, (t - t0) / 1500); el.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(passo); };
      requestAnimationFrame(passo);
    };
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { conta(e.target); io.unobserve(e.target); } }), { threshold: .3 });
    nums.forEach(el => io.observe(el));
  }

  // ---------- serviços: a linha abre ao passar o ponteiro, ao tocar ou pelo teclado ----------
  const servs = $$('.serv-i');
  if (servs.length) {
    const abre = (li, clicou) => {
      servs.forEach(o => { const ab = o === li; o.classList.toggle('ab', ab); const b = $('button', o); if (b) b.setAttribute('aria-expanded', String(ab)); });
      if (clicou && li) gtag('event', 'select_item', { items: [{ item_id: li.dataset.id, item_name: li.dataset.nome, item_category: 'Servico' }] });
    };
    let espera = 0;
    servs.forEach(li => {
      if (comMouse) {
        li.addEventListener('mouseenter', () => { clearTimeout(espera); espera = setTimeout(() => abre(li), 90); });
        li.addEventListener('mouseleave', () => clearTimeout(espera));
      }
      li.addEventListener('click', () => { if (comMouse || !li.classList.contains('ab')) abre(li, true); else abre(null); });
      const b = $('button', li);
      if (b) b.addEventListener('focus', () => { if (b.matches(':focus-visible')) abre(li); });
    });
  }

  // ---------- galeria: a faixa apontada se abre; sozinha, abre a próxima a cada 3 segundos ----------
  const faixas = $('.faixas'), fxs = $$('.fx');
  if (faixas && fxs.length) {
    const estreito = matchMedia('(max-width: 900px)');
    let atual = Math.min(2, fxs.length - 1), dentro = false, naTela = !temIO, mexeu = false;
    const liga = k => { atual = k; fxs.forEach((f, i) => f.classList.toggle('on', i === k)); };
    liga(atual);
    fxs.forEach((f, i) => ['mouseenter', 'focus', 'click'].forEach(ev => f.addEventListener(ev, () => liga(i))));
    faixas.addEventListener('pointerenter', () => { dentro = true; });
    faixas.addEventListener('pointerleave', () => { dentro = false; });
    ['touchstart', 'wheel'].forEach(ev => faixas.addEventListener(ev, () => { mexeu = true; }, { passive: true }));
    if (temIO) new IntersectionObserver(es => { naTela = es[0].isIntersecting; }, { threshold: .35 }).observe(faixas);
    if (!calmo) setInterval(() => {
      if (!naTela || dentro || d.hidden || faixas.contains(d.activeElement)) return;
      const k = (atual + 1) % fxs.length;
      if (!estreito.matches) return liga(k);
      if (mexeu) return;                       // no celular, depois que a pessoa arrasta, a galeria é dela
      atual = k; faixas.scrollTo({ left: fxs[k].offsetLeft - fxs[0].offsetLeft, behavior: 'smooth' });
    }, 3200);
  }

  // ---------- a luz que segue o ponteiro, a logo e a tela do portal que inclinam ----------
  if (comMouse && !calmo) {
    const luz = $('.luz'), logo = $('.hm-logo'), marca = $('.hero-marca'), telas = $('.portal-telas'), tela = $('.tela');
    const lim = v => Math.max(-1, Math.min(1, v));
    const inclina = (el, caixa, gx, gy, x, y) => {
      if (!el || !caixa) return;
      const r = caixa.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      el.style.setProperty('--ry', (lim((x - r.left - r.width / 2) / (r.width / 2)) * gx).toFixed(2) + 'deg');
      el.style.setProperty('--rx', (-lim((y - r.top - r.height / 2) / (r.height / 2)) * gy).toFixed(2) + 'deg');
    };
    let x = 0, y = 0, q = 0;
    const aplica = () => {
      q = 0;
      if (luz) { luz.style.setProperty('--lx', x + 'px'); luz.style.setProperty('--ly', y + 'px'); luz.classList.add('on'); }
      inclina(logo, marca, 6, 5, x, y);
      inclina(tela, telas, 3, 2.2, x, y);
    };
    addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; x = e.clientX; y = e.clientY; if (!q) q = requestAnimationFrame(aplica); }, { passive: true });
    R.addEventListener('pointerleave', () => { if (luz) luz.classList.remove('on'); });
    // nos logos dos clientes a luz fica dentro do quadro apontado
    $$('.cli li').forEach(li => li.addEventListener('pointermove', e => { const r = li.getBoundingClientRect(); li.style.setProperty('--px', (e.clientX - r.left).toFixed(0) + 'px'); li.style.setProperty('--py', (e.clientY - r.top).toFixed(0) + 'px'); }, { passive: true }));
  }

  // ---------- Google Analytics: os mesmos eventos do site anterior ----------
  d.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    if (a.classList.contains('zap')) return gtag('event', 'generate_lead', { method: 'whatsapp_float' });
    const h = a.getAttribute('href');
    const m = /whatsapp|wa\.me/i.test(h) ? 'whatsapp' : /^tel:/i.test(h) ? 'phone' : /^mailto:/i.test(h) ? 'email' : a.closest('.contato-l') ? 'other' : '';
    if (m) gtag('event', 'generate_lead', { method: m });
  });

  // ---------- a malha estrutural do início ----------
  // Uma planta em perspectiva isométrica (a mesma da marca): os eixos no chão e um pilar em cada cruzamento.
  // Onde o ponteiro passa, os pilares sobem e a estrutura ganha volume, pavimento por pavimento. Sem ponteiro,
  // dois pontos passeiam sozinhos e levantam a estrutura por onde passam. Nada sobe por cima dos textos nem da logo.
  const cv = $('.malha');
  if (cv && cv.getContext) malha(cv);

  function malha(cv) {
    const hero = cv.parentElement, marca = $('.hero-marca', hero), logo = $('.hm-logo', hero), ctx = cv.getContext('2d');
    if (!ctx || !marca || !logo) return;
    const COS = Math.cos(Math.PI / 6), SEN = .5, ALT = 4;             // 30 graus; altura máxima em pavimentos
    const N = 8, baldes = Array.from({ length: N + 1 }, () => []);    // traços do chão agrupados por intensidade
    const pont = { x: -1e4, y: -1e4, f: 0, alvo: 0 };
    let W = 0, H = 0, dpr = 1, u = 44, pe = 28, ox = 0, oy = 0, nos = [], livres = [], L = null, raf = 0, ult = 0, ativo = !temIO, solta = 0, pula = false;
    const andam = [{ amp: 3.1, raio: 2.5, fase: 0 }, { amp: 2.5, raio: 2.3, fase: 2.4 }];   // os pontos que passeiam sozinhos
    const chave = (i, j) => (i + 512) * 2048 + j + 512;
    const sino = q => q >= 1 ? 0 : (1 - q * q) * (1 - q * q);
    const forma = q => q < .3 ? 1 : sino((q - .3) / .7);              // topo plano no meio, caindo para as bordas
    const rampa = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));
    const cor = (r, g, b, a) => 'rgba(' + r + ',' + g + ',' + b + ',' + Math.max(0, Math.min(1, a)).toFixed(3) + ')';

    function medir() {
      const r = hero.getBoundingClientRect();
      W = Math.round(r.width); H = Math.round(r.height);
      if (!W || !H) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(4.2e6 / (W * H)));   // telas grandes: menos pontos por pixel, para o desenho continuar leve
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      u = W < 700 ? 34 : W < 1200 ? 40 : 44; pe = u * .64;
      const caixa = e => { const q = e.getBoundingClientRect(); return { x0: q.left - r.left, y0: q.top - r.top, x1: q.right - r.left, y1: q.bottom - r.top }; };
      const mc = caixa(marca);
      // a logo: a estrutura sobe em volta dela, nunca atrás
      L = { cx: (mc.x0 + mc.x1) / 2, cy: (mc.y0 + mc.y1) / 2, rx: logo.offsetWidth / 2 + 26, ry: logo.offsetHeight / 2 + 30 };
      // o que a estrutura não pode cobrir: a barra de cima, as linhas do título, o texto com os botões, os números e a faixa que corre
      const prot = [{ x0: 0, y0: 0, x1: W, y1: 96 }];
      const h1 = $('h1', hero);
      if (h1) {                                                       // o retângulo que envolve as linhas do título (não a largura toda da página)
        const rg = d.createRange(); rg.selectNodeContents(h1);
        const t = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 };
        for (const q of rg.getClientRects()) if (q.width > 2) { t.x0 = Math.min(t.x0, q.left - r.left - 14); t.y0 = Math.min(t.y0, q.top - r.top); t.x1 = Math.max(t.x1, q.right - r.left + 14); t.y1 = Math.max(t.y1, q.bottom - r.top - 4); }
        if (t.x1 > t.x0) prot.push(t);
      }
      let fim = H;
      for (const s of ['.hero-tx', '.cotas', '.corre']) {
        const e = $(s, hero);
        if (!e) continue;
        const c = caixa(e); prot.push({ x0: c.x0 - 14, y0: c.y0 - 8, x1: c.x1 + 14, y1: c.y1 + 6 });
        if (s === '.corre') fim = c.y0;
      }
      ox = L.cx; oy = L.cy;
      const mg = u * 1.2, a0 = Math.ceil((-mg - ox) / (COS * u)), a1 = Math.floor((W + mg - ox) / (COS * u)), b0 = Math.ceil((-mg - oy) / (SEN * u)), b1 = Math.floor((fim + mg - oy) / (SEN * u));
      const mapa = new Map(); nos = [];
      for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) {
        if ((a + b) & 1) continue;
        const x = ox + a * COS * u, y = oy + b * SEN * u;
        const vis = rampa(y, 80, 170) * rampa(fim - y, 4, 90);        // some atrás da barra de cima e antes da faixa que corre
        if (vis <= 0) continue;
        let teto = ALT + 1;
        for (const p of prot) {
          if (x <= p.x0 || x >= p.x1) continue;
          if (y >= p.y0 && y <= p.y1) { teto = 0; break; }
          if (y > p.y1) teto = Math.min(teto, (y - p.y1 - 4) / pe);
        }
        if (teto < 1.15) teto = 0;                                     // sem espaço para um pavimento inteiro, não sobe nada
        const ql = Math.hypot((x - L.cx) / L.rx, (y - L.cy) / L.ry);   // 1 = borda da logo
        const no = { i: (a + b) / 2, j: (b - a) / 2, x, y, b, vis, perto: sino(Math.min(1, ql / 2.7)), teto, ql, h: 0, g: 0, m: 0, tem: false, d: null, e: null, o: null };
        nos.push(no); mapa.set(chave(no.i, no.j), no);
      }
      // os lugares com espaço para a estrutura subir, perto da logo: é para eles que os pontos soltos caminham
      livres = nos.filter(n => n.teto >= 3 && n.vis > .85 && n.ql > 1.1 && n.ql < 2.1 && n.x > 24 && n.x < W - 24);
      if (livres.length < 2) livres = nos.filter(n => n.teto >= 2 && n.ql > 1.05);
      andam.forEach((w, k) => { const n = livres.length ? livres[Math.floor(livres.length * (k ? .82 : .3))] : null; w.x = w.tx = n ? n.x : L.cx; w.y = w.ty = n ? n.y : L.cy; w.t = 0; });
      nos.sort((p, q) => p.b - q.b || p.x - q.x);                    // de trás para a frente
      for (const n of nos) { n.d = mapa.get(chave(n.i + 1, n.j)) || null; n.e = mapa.get(chave(n.i, n.j + 1)) || null; n.o = mapa.get(chave(n.i + 1, n.j + 1)) || null; }
    }

    // um ponto da tela vira uma fonte de altura; se cair em cima da logo, escorrega para a borda dela
    const fonte = (x, y, amp, raio) => {
      const q = Math.hypot((x - L.cx) / L.rx, (y - L.cy) / L.ry);
      if (q < 1.04) { const k = 1.04 / Math.max(q, .05); x = L.cx + (x - L.cx) * k; y = L.cy + (y - L.cy) * k; }
      const a = (x - ox) / (COS * u), b = (y - oy) / (SEN * u);
      return [(a + b) / 2, (b - a) / 2, amp, raio];
    };
    const pilar = n => {
      const y1 = n.y - n.h * pe, v = n.vis * Math.min(1, n.h * 3);
      ctx.lineWidth = 1.25; ctx.strokeStyle = cor(240, 204, 92, v * .92);
      ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(n.x, y1); ctx.stroke();
      ctx.fillStyle = cor(247, 224, 106, v); ctx.fillRect(n.x - 1.5, y1 - 1.5, 3, 3);
    };
    const face = (p, q, z, r, g, b, a) => { ctx.fillStyle = cor(r, g, b, a); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.lineTo(q.x, q.y - z); ctx.lineTo(p.x, p.y - z); ctx.closePath(); ctx.fill(); };
    const bloco = (n, m) => {
      const z = m * pe, v = Math.min(n.vis, n.o.vis) * Math.min(1, m * 3), D = n.d, E = n.e, O = n.o;
      face(D, O, z, 66, 50, 12, .7 * v);                             // face da direita, mais clara
      face(E, O, z, 34, 26, 8, .74 * v);                               // face da esquerda
      if (m > 1.02) {                                                 // as lajes dos pavimentos aparecem nas faces
        ctx.lineWidth = 1; ctx.strokeStyle = cor(235, 193, 80, .5 * v); ctx.beginPath();
        for (let k = 1; k < m - .02; k++) { const q = k * pe; ctx.moveTo(E.x, E.y - q); ctx.lineTo(O.x, O.y - q); ctx.lineTo(D.x, D.y - q); }
        ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(n.x, n.y - z); ctx.lineTo(D.x, D.y - z); ctx.lineTo(O.x, O.y - z); ctx.lineTo(E.x, E.y - z); ctx.closePath();
      ctx.fillStyle = cor(112, 86, 22, .66 * v); ctx.fill();          // a laje de cima
      ctx.lineWidth = 4; ctx.strokeStyle = cor(247, 224, 106, .1 * v); ctx.stroke();
      ctx.lineWidth = 1.2; ctx.strokeStyle = cor(247, 224, 106, .96 * v); ctx.stroke();
    };

    function quadro(t, parado) {
      raf = 0;
      if (!nos.length) return;
      if (!parado && !pont.alvo && pont.f < .02 && (pula = !pula)) return pede();   // sem ponteiro, o passeio é lento: metade dos quadros basta
      const s = parado ? 21.5 : t / 1000, dt = parado ? 9 : Math.min(.05, Math.max(.001, s - ult));
      ult = s;
      pont.f += (pont.alvo - pont.f) * Math.min(1, dt * (pont.alvo > pont.f ? 9 : 2.2));
      // de onde vem a altura: o ponteiro e os dois pontos que passeiam sozinhos de um lugar livre a outro
      const solto = 1 - .7 * pont.f, F = [fonte(pont.x, pont.y, ALT * pont.f, 2.7)];
      for (const w of andam) {
        if (!parado && livres.length) {
          w.t -= dt;
          if (w.t <= 0 || Math.hypot(w.tx - w.x, w.ty - w.y) < 24) {   // chegou (ou passou o tempo): escolhe outro lugar, de preferência longe
            let n = livres[Math.floor(Math.random() * livres.length)];
            for (let k = 0; k < 4 && Math.hypot(n.x - w.x, n.y - w.y) < 180; k++) n = livres[Math.floor(Math.random() * livres.length)];
            w.tx = n.x; w.ty = n.y; w.t = 5 + Math.random() * 3;
          }
          const k = Math.min(1, dt * .7); w.x += (w.tx - w.x) * k; w.y += (w.ty - w.y) * k;
        }
        F.push(fonte(w.x, w.y, w.amp * solto * (.82 + .18 * Math.sin(s * .9 + w.fase)), w.raio));
      }
      const pa = (pont.x - ox) / (COS * u), pb = (pont.y - oy) / (SEN * u), pi = (pa + pb) / 2, pj = (pb - pa) / 2;
      let alto = null;
      for (const n of nos) {
        let alvo = 0;
        for (const f of F) { if (f[2] < .01) continue; const q = Math.hypot(n.i - f[0], n.j - f[1]) / f[3]; if (q < 1) alvo += f[2] * forma(q); }
        alvo = Math.min(alvo, ALT, n.teto);
        if (alvo > n.h) n.h += (alvo - n.h) * Math.min(1, dt * 7.5);   // sobe depressa
        else n.h = Math.max(alvo, n.h - (n.h - alvo) * Math.min(1, dt * 2.2) - dt * .55);   // desce devagar, sem deixar rastro baixo por muito tempo
        n.g = pont.f * sino(Math.hypot(n.i - pi, n.j - pj) / 7);       // o chão reluz perto do ponteiro
        if (n.h > 3.15 && (!alto || n.h > alto.h)) alto = n;
        n.tem = false;
      }
      // a altura de cada bloco é a do pilar mais baixo dos seus quatro cantos; pilar sem bloco nenhum não é desenhado
      for (const n of nos) {
        n.m = n.d && n.e && n.o ? Math.min(n.h, n.d.h, n.e.h, n.o.h) : 0;
        if (n.m > .04) n.tem = n.d.tem = n.e.tem = n.o.tem = true;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      // 1. a planta: os eixos no chão, mais vivos perto da logo e do ponteiro
      for (const B of baldes) B.length = 0;
      for (const n of nos) for (const v of [n.d, n.e]) {
        if (!v) continue;
        const k = Math.min(N, Math.round(Math.min(n.vis, v.vis) * (.035 + .11 * Math.max(n.perto, v.perto) + .5 * Math.max(n.g, v.g)) * N / .65));
        if (k > 0) baldes[k].push(n.x, n.y, v.x, v.y);
      }
      ctx.lineWidth = 1;
      for (let k = 1; k <= N; k++) {
        const B = baldes[k];
        if (!B.length) continue;
        ctx.strokeStyle = cor(235, 193, 80, k * .65 / N); ctx.beginPath();
        for (let p = 0; p < B.length; p += 4) { ctx.moveTo(B[p], B[p + 1]); ctx.lineTo(B[p + 2], B[p + 3]); }
        ctx.stroke();
      }
      // 2. os pilares em planta
      for (const n of nos) { const al = n.vis * (.1 + .22 * n.perto + .6 * n.g); if (al > .03) { ctx.fillStyle = cor(235, 193, 80, al); ctx.fillRect(n.x - 1.5, n.y - 1.5, 3, 3); } }
      // 3. a estrutura, de trás para a frente: o pilar e depois o bloco que nasce dele
      for (const n of nos) {
        if (n.tem) pilar(n);
        if (n.m > .04) bloco(n, n.m);
      }
      // 4. a cota de nível no ponto mais alto da estrutura que o ponteiro levantou (pavimentos de 2,80 m)
      if (alto && alto.tem) {
        const y1 = alto.y - alto.h * pe, al = alto.vis * Math.min(1, (alto.h - 3.15) * 3);
        const txt = '+' + (alto.h * 2.8).toFixed(2).replace('.', ',') + ' m';
        ctx.font = '600 11.5px Archivo, system-ui, sans-serif'; ctx.textBaseline = 'middle';
        ctx.fillStyle = cor(10, 10, 9, .78 * al); ctx.fillRect(alto.x + 31, y1 - 33, ctx.measureText(txt).width + 10, 18);   // fundo, para o número não se misturar com a estrutura
        ctx.strokeStyle = cor(243, 238, 226, .65 * al); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(alto.x + 3, y1 - 5); ctx.lineTo(alto.x + 16, y1 - 24); ctx.lineTo(alto.x + 31, y1 - 24); ctx.stroke();
        ctx.fillStyle = cor(243, 238, 226, .92 * al); ctx.fillText(txt, alto.x + 36, y1 - 24);
      }
      if (!parado) pede();
    }
    const pede = () => { if (!raf && ativo && !d.hidden) raf = requestAnimationFrame(quadro); };

    const refaz = () => { medir(); if (calmo) quadro(0, true); else pede(); };
    refaz();
    if ('ResizeObserver' in window) { let rz = 0; new ResizeObserver(() => { cancelAnimationFrame(rz); rz = requestAnimationFrame(refaz); }).observe(hero); }
    else addEventListener('resize', refaz);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(refaz);
    if (calmo) return;                                                // com menos movimento: um desenho parado, sem animação

    if (temIO) new IntersectionObserver(es => { ativo = es[0].isIntersecting; pede(); }).observe(hero);
    d.addEventListener('visibilitychange', pede);
    const pos = e => { const r = cv.getBoundingClientRect(); pont.x = e.clientX - r.left; pont.y = e.clientY - r.top; pont.alvo = 1; clearTimeout(solta); };
    hero.addEventListener('pointermove', pos, { passive: true });
    hero.addEventListener('pointerdown', pos, { passive: true });
    hero.addEventListener('pointerleave', () => { pont.alvo = 0; });
    // no toque, a estrutura fica de pé um instante depois que o dedo sai
    ['pointerup', 'pointercancel'].forEach(ev => hero.addEventListener(ev, e => { if (e.pointerType !== 'mouse') { clearTimeout(solta); solta = setTimeout(() => { pont.alvo = 0; }, 900); } }));
  }
})();

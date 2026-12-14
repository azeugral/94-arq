(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const NS = 'http://www.w3.org/2000/svg';
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- logo ---------- */
  const L = window.LOGO;
  const [vx, vy, vw, vh] = L.vb.split(' ').map(Number);
  const sym = $('#logo'); sym.setAttribute('viewBox', L.vb); $('#logoPath').setAttribute('d', L.n94 + L.arq);
  const lh = $('#logoHero'); lh.setAttribute('viewBox', L.vb); lh.style.setProperty('--lar', (vw / vh).toFixed(3));
  const peças = [L.n94, L.arq].map(d => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('fill-rule', 'evenodd'); lh.appendChild(p); return p; });

  /* ---------- planta do 94A ---------- */
  const planta = $('#planta'), paredes = $('#paredes');
  const FOTOS = {
    sala: [['080_CujqGhMutGf_1', 'Sala minimalista com painel amadeirado'], ['074_CwpnUySOyif_3', 'Ap 34, sala em azul e rosa'], ['067_C0MWHkqu546_2', 'Studio de 30 m² em tons neutros']],
    cozinha: [['094_Cq531VMOLYI_1', 'Cozinha C&J'], ['095_CqqcezEtnlT', 'Cozinha J&H em preto e madeira'], ['066_C0wjLcTRVoK_1', 'Studio de 30 m² com cor']],
    suite: [['006_DePJxxtoMA-_1', 'Quarto com sapateira do piso ao teto'], ['071_CyjKkSgOEgr_1', 'Suíte master J&H'], ['069_CzWo27huOiA_1', 'Suíte com painel amadeirado']],
    banho: [['083_Cs9H6laOjpM_1', 'Lavabo minimalista'], ['072_Cxv5LDrOXHW', 'Banheiro do Ap 34']],
    externa: [['075_CwDEzXqOMLB', 'Área gourmet com churrasqueira'], ['058_C4wCFduu3ZQ', 'Canto com jardim vertical'], ['059_C4qVZA0ulvk', 'Deck num canto sem uso']],
  };
  const FOCO = { '095_CqqcezEtnlT': '50% 60%', '072_Cxv5LDrOXHW': '50% 55%', '058_C4wCFduu3ZQ': '50% 62%', '059_C4qVZA0ulvk': '50% 70%', '083_Cs9H6laOjpM_1': '50% 62%' };
  const estado = {};
  $$('.comodo[data-k]').forEach(c => {
    const k = c.dataset.k; if (!FOTOS[k]) return;
    const caixa = $('.foto', c);
    const imgs = FOTOS[k].map(([id, t]) => {
      const im = new Image(); im.src = `img/f/${id}.webp`; im.alt = t; im.decoding = 'async'; im.draggable = false;
      if (FOCO[id]) im.style.objectPosition = FOCO[id];
      caixa.appendChild(im); return im;
    });
    estado[k] = { imgs, i: 0, leg: $('figcaption span', c) };
    estado[k].leg.textContent = FOTOS[k][0][1];
  });

  // portas e aberturas por par de cômodos (vale para qualquer arranjo da grade)
  const LIGA = {
    'cozinha|logo': 'porta', 'logo|suite': 'porta', 'logo|sala': 'livre', 'banho|sala': 'porta',
    'externa|sala': 'correr', 'cozinha|sala': 'livre', 'sala|suite': 'porta', 'banho|cozinha': 'nada', 'externa|suite': 'nada', 'banho|externa': 'nada'
  };
  function desenha() {
    const P = planta.getBoundingClientRect(); const W = P.width, H = P.height;
    paredes.setAttribute('viewBox', `0 0 ${W} ${H}`); paredes.innerHTML = '';
    const cel = $$('.comodo', planta).map(c => { const r = c.getBoundingClientRect(); return { k: c.dataset.k, l: r.left - P.left, t: r.top - P.top, r: r.right - P.left, b: r.bottom - P.top }; });
    const g = parseFloat(getComputedStyle(planta).gap) || 7;
    // aberturas: lista por cômodo e lado
    const ab = new Map(); const add = (k, lado, a, b) => { const key = k + lado; if (!ab.has(key)) ab.set(key, []); ab.get(key).push([a, b]); };
    const extras = [];
    for (let i = 0; i < cel.length; i++) for (let j = 0; j < cel.length; j++) {
      if (i === j) continue; const A = cel[i], B = cel[j];
      const tipo = LIGA[[A.k, B.k].sort().join('|')]; if (!tipo || tipo === 'nada') continue;
      // A à esquerda de B
      if (Math.abs(B.l - A.r - g) < 2) {
        const a = Math.max(A.t, B.t), b = Math.min(A.b, B.b), len = b - a; if (len < 40) continue;
        let w, s;
        if (tipo === 'livre') { w = len * .6; s = a + (len - w) / 2; }
        else if (tipo === 'correr') { w = Math.min(len * .55, 160); s = a + (len - w) / 2; }
        else { w = Math.max(30, Math.min(len * .24, 52)); s = a + Math.min(len * .18, 40); }
        add(A.k, 'r', s, s + w); add(B.k, 'l', s, s + w);
        if (tipo === 'porta') extras.push({ t: 'porta', x: B.l, y: s, w, dir: 'v' });
        if (tipo === 'correr') extras.push({ t: 'correr', x: A.r, y: s, w, g, dir: 'v' });
      }
      // A acima de B
      if (Math.abs(B.t - A.b - g) < 2) {
        const a = Math.max(A.l, B.l), b = Math.min(A.r, B.r), len = b - a; if (len < 40) continue;
        let w, s;
        if (tipo === 'livre') { w = len * .6; s = a + (len - w) / 2; }
        else if (tipo === 'correr') { w = Math.min(len * .55, 160); s = a + (len - w) / 2; }
        else { w = Math.max(30, Math.min(len * .24, 52)); s = a + Math.min(len * .18, 40); }
        add(A.k, 'b', s, s + w); add(B.k, 't', s, s + w);
        if (tipo === 'porta') extras.push({ t: 'porta', x: s, y: B.t, w, dir: 'h' });
        if (tipo === 'correr') extras.push({ t: 'correr', x: s, y: A.b, w, g, dir: 'h' });
      }
    }
    // entrada: no topo do hall (cômodo do logo), parede externa
    const hall = cel.find(c => c.k === 'logo');
    let ent = null;
    if (hall && hall.t < g + 2) { const hw = hall.r - hall.l, w = hw < 500 ? 34 : Math.min(52, hw * .16); const s = hall.r - w - (hw < 500 ? 6 : Math.min(26, hw * .08)); add('logo', 't', s, s + w); ent = [s, s + w]; extras.push({ t: 'porta', x: s, y: hall.t, w, dir: 'h', fora: true }); }
    // janelas na parede externa
    const jan = [];
    cel.forEach(c => {
      if (c.k === 'logo') return;
      if (c.l < g + 2) { const len = c.b - c.t, w = Math.min(len * .4, 120); const s = c.t + (len - w) / 2; add(c.k, 'l', s, s + w); jan.push({ dir: 'v', x: 0, x2: c.l, s, w }); }
      if (c.r > W - g - 2) { const len = c.b - c.t, w = Math.min(len * .4, 120); const s = c.t + (len - w) / 2; add(c.k, 'r', s, s + w); jan.push({ dir: 'v', x: c.r, x2: W, s, w }); }
      if (c.b > H - g - 2) { const len = c.r - c.l, w = Math.min(len * .36, 150); const s = c.l + (len - w) / 2; add(c.k, 'b', s, s + w); jan.push({ dir: 'h', y: c.b, y2: H, s, w }); }
    });
    // traça cada lado tirando as aberturas
    const seg = (x1, y1, x2, y2) => `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`;
    const lado = (fixo, a, b, horiz, cuts) => {
      cuts = (cuts || []).slice().sort((p, q) => p[0] - q[0]); let d = '', cur = a;
      for (const [s, e] of cuts) { if (s > cur) d += horiz ? seg(cur, fixo, s, fixo) : seg(fixo, cur, fixo, s); cur = Math.max(cur, e); }
      if (cur < b) d += horiz ? seg(cur, fixo, b, fixo) : seg(fixo, cur, fixo, b); return d;
    };
    let d = '';
    cel.forEach(c => {
      d += lado(c.t, c.l, c.r, true, ab.get(c.k + 't')) + lado(c.b, c.l, c.r, true, ab.get(c.k + 'b'));
      d += lado(c.l, c.t, c.b, false, ab.get(c.k + 'l')) + lado(c.r, c.t, c.b, false, ab.get(c.k + 'r'));
    });
    // contorno externo (a 2ª linha das paredes externas), com os vãos de janela e entrada
    const cutsTop = ent ? [ent] : [], cutsB = jan.filter(j => j.dir === 'h').map(j => [j.s, j.s + j.w]);
    const cutsL = jan.filter(j => j.dir === 'v' && j.x === 0).map(j => [j.s, j.s + j.w]);
    const cutsR = jan.filter(j => j.dir === 'v' && j.x2 === W).map(j => [j.s, j.s + j.w]);
    d += lado(0, 0, W, true, cutsTop) + lado(H, 0, W, true, cutsB) + lado(0, 0, H, false, cutsL) + lado(W, 0, H, false, cutsR);
    // fecha as bordas dos vãos (espessura da parede)
    let dj = '';
    jan.forEach(j => {
      if (j.dir === 'v') { dj += seg(j.x, j.s, j.x2, j.s) + seg(j.x, j.s + j.w, j.x2, j.s + j.w); const m = (j.x + j.x2) / 2; dj += seg(m, j.s, m, j.s + j.w); }
      else { dj += seg(j.s, j.y, j.s, j.y2) + seg(j.s + j.w, j.y, j.s + j.w, j.y2); const m = (j.y + j.y2) / 2; dj += seg(j.s, m, j.s + j.w, m); }
    });
    let dp = '';
    extras.forEach(e => {
      if (e.t === 'porta') {
        if (e.dir === 'v') { // dobradiça no topo do vão, folha abre para dentro do cômodo à direita
          dj += seg(e.x - g, e.y, e.x, e.y) + seg(e.x - g, e.y + e.w, e.x, e.y + e.w);
          dp += `M${e.x} ${e.y}L${e.x + e.w} ${e.y}` + `M${e.x + e.w} ${e.y}A${e.w} ${e.w} 0 0 1 ${e.x} ${e.y + e.w}`;
        } else {
          const y0 = e.fora ? e.y : e.y; const yy = e.fora ? 0 : e.y - g;
          dj += seg(e.x, yy, e.x, e.y) + seg(e.x + e.w, yy, e.x + e.w, e.y);
          dp += `M${e.x} ${y0}L${e.x} ${y0 + e.w}` + `M${e.x} ${y0 + e.w}A${e.w} ${e.w} 0 0 0 ${e.x + e.w} ${y0}`;
        }
      } else if (e.t === 'correr') {
        if (e.dir === 'v') { const m = e.x + e.g / 2; dj += seg(e.x, e.y, e.x + e.g, e.y) + seg(e.x, e.y + e.w, e.x + e.g, e.y + e.w); dp += seg(m - 1.5, e.y, m - 1.5, e.y + e.w * .55) + seg(m + 1.5, e.y + e.w * .45, m + 1.5, e.y + e.w); }
        else { const m = e.y + e.g / 2; dj += seg(e.x, e.y, e.x, e.y + e.g) + seg(e.x + e.w, e.y, e.x + e.w, e.y + e.g); dp += seg(e.x, m - 1.5, e.x + e.w * .55, m - 1.5) + seg(e.x + e.w * .45, m + 1.5, e.x + e.w, m + 1.5); }
      }
    });
    [[d, ''], [dj, 'janela'], [dp, 'porta']].forEach(([dd, cls], n) => {
      if (!dd) return; const p = document.createElementNS(NS, 'path'); p.setAttribute('d', dd); p.setAttribute('pathLength', '1');
      if (cls) p.setAttribute('class', cls); paredes.appendChild(p);
    });
    return paredes.querySelectorAll('path');
  }

  function anima() {
    const ps = desenha();
    if (reduz) { peças.forEach(p => p.style.fillOpacity = 1); planta.classList.add('pronta'); $('.hero').classList.add('ok'); Object.values(estado).forEach(s => s.imgs[0].classList.add('on')); return; }
    // paredes se desenham (1,1 s), portas logo depois
    ps.forEach((p, n) => {
      p.style.strokeDasharray = '1 1'; p.style.strokeDashoffset = '1';
      p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: n ? 600 : 1100, delay: n ? 800 : 0, easing: 'cubic-bezier(.16,.84,.32,1)', fill: 'forwards' });
    });
    // a logo se desenha em traço e ganha corpo
    peças.forEach((p, n) => {
      const len = p.getTotalLength(); p.style.strokeDasharray = `${len} ${len}`;
      p.animate([{ strokeDashoffset: len, fillOpacity: 0 }, { strokeDashoffset: 0, fillOpacity: 0, offset: .72 }, { strokeDashoffset: 0, fillOpacity: 1 }],
        { duration: 1500, delay: 150 + n * 250, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'forwards' });
    });
    setTimeout(() => $('.hero').classList.add('ok'), 300);
    // cômodos acendem um a um
    const ordem = ['sala', 'cozinha', 'suite', 'banho', 'externa'];
    ordem.forEach((k, n) => setTimeout(() => estado[k] && estado[k].imgs[0].classList.add('on'), 950 + n * 160));
    setTimeout(() => planta.classList.add('pronta'), 1500);
    // depois, um cômodo por vez troca de projeto
    let r = 0;
    setTimeout(() => setInterval(() => {
      if (document.hidden) return;
      const k = ordem[r++ % ordem.length], s = estado[k]; if (!s) return;
      s.imgs[s.i].classList.remove('on'); s.i = (s.i + 1) % s.imgs.length; s.imgs[s.i].classList.add('on');
      s.leg.style.opacity = 0; setTimeout(() => { s.leg.textContent = FOTOS[k][s.i][1]; s.leg.style.opacity = 1; }, 380);
    }, 2400), 3600);
  }
  const iniciar = () => requestAnimationFrame(anima);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(iniciar); else iniciar();
  let rz; let largura = innerWidth;
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (innerWidth === largura && innerWidth < 760) return; largura = innerWidth; const ps = desenha(); ps.forEach(p => { p.style.strokeDasharray = 'none'; }); }, 150); });

  /* ---------- nav ---------- */
  const nav = $('.nav'), btnMenu = $('#btnMenu');
  addEventListener('scroll', () => nav.classList.toggle('rolou', scrollY > 10), { passive: true });
  const menu = aberto => { nav.classList.toggle('menu-on', aberto); btnMenu.setAttribute('aria-expanded', aberto); btnMenu.textContent = aberto ? 'Fechar' : 'Menu'; };
  btnMenu.addEventListener('click', () => menu(!nav.classList.contains('menu-on')));
  $$('#menu a, .nav .btn-nav').forEach(a => a.addEventListener('click', () => menu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('menu-on')) { menu(false); btnMenu.focus(); } });
  document.addEventListener('click', e => { if (nav.classList.contains('menu-on') && !nav.contains(e.target)) menu(false); });
  // logo e "voltar ao topo": rolam até o início e limpam o # da barra
  $$('[data-topo]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); menu(false); scrollTo({ top: 0, behavior: reduz ? 'auto' : 'smooth' });
    history.replaceState(null, '', location.pathname + location.search);
  }));

  /* ---------- projetos ---------- */
  const grade = $('#grade'), OB = window.OBRAS || [];
  let filtro = 'todos', limite = 24, lista = [];
  function monta() {
    lista = OB.filter(o => filtro === 'todos' || o.cat === filtro);
    grade.innerHTML = '';
    lista.slice(0, limite).forEach((o, i) => {
      const b = document.createElement('button'); b.className = 'item'; b.type = 'button'; b.setAttribute('aria-label', 'Ampliar: ' + o.t);
      b.innerHTML = `<img src="img/g/${o.id}.webp" alt="${o.t}" width="720" height="900" draggable="false">`;
      b.addEventListener('click', () => abre(i)); grade.appendChild(b);
    });
    $('#verMais').parentElement.hidden = lista.length <= limite;
  }
  $$('.filtros button').forEach(b => b.addEventListener('click', () => {
    $$('.filtros button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); filtro = b.dataset.f; limite = 24; monta();
  }));
  $('#verMais').addEventListener('click', () => { limite += 24; monta(); });
  monta();

  /* lightbox */
  const lb = $('#lb'), lbImg = $('#lbImg'), lbT = $('#lbT'); let atual = 0;
  function mostra(i) { atual = (i + lista.length) % lista.length; const o = lista[atual]; lbImg.src = `img/f/${o.id}.webp`; lbImg.alt = o.t; lbImg.width = o.w; lbImg.height = o.h; lbT.textContent = o.t; }
  let volta = null;
  function abre(i) { volta = document.activeElement; mostra(i); lb.hidden = false; document.body.style.overflow = 'hidden'; $('#lbX').focus(); }
  function fecha(semFoco) { lb.hidden = true; document.body.style.overflow = ''; if (semFoco !== true && volta) volta.focus({ preventScroll: true }); }
  $('#lbX').addEventListener('click', () => fecha());
  $('#lbP').addEventListener('click', () => mostra(atual - 1));
  $('#lbS').addEventListener('click', () => mostra(atual + 1));
  lb.addEventListener('click', e => { if (e.target === lb) fecha(); });
  // Tab fica dentro do lightbox
  lb.addEventListener('keydown', e => { if (e.key !== 'Tab') return; const f = $$('button', lb), a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } });
  addEventListener('keydown', e => { if (lb.hidden) return; if (e.key === 'Escape') fecha(); if (e.key === 'ArrowLeft') mostra(atual - 1); if (e.key === 'ArrowRight') mostra(atual + 1); });
  let tx = 0; lb.addEventListener('touchstart', e => tx = e.touches[0].clientX, { passive: true });
  lb.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) mostra(atual + (dx < 0 ? 1 : -1)); });
  const TIPO = { interiores: 'Interiores residenciais', comercial: 'Comercial (loja, clínica, escritório)', fachadas: 'Fachada', externas: 'Área gourmet ou externa' };
  $('#lbQuero').addEventListener('click', () => {
    const o = lista[atual]; fecha(true);
    const r = $(`#orcamento input[name=tipo][value="${TIPO[o.cat]}"]`); if (r) r.checked = true;
    const ideia = $('#orcamento textarea[name=ideia]'); ideia.value = `Gostei do projeto “${o.t}” e quero algo nessa linha.`;
    // o foco só entra quando a rolagem termina: focar no meio interrompe a rolagem suave
    let feito = false; const foca = () => { if (feito) return; feito = true; $('#orcamento input[name=nome]').focus({ preventScroll: true }); };
    addEventListener('scrollend', foca, { once: true }); setTimeout(foca, 1400);
    $('#orcamento').scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
  });

  /* ---------- formulário ---------- */
  const NUM = { camila: ['5519998522526', 'Camila'], bruna: ['5519981788208', 'Bruna'] };
  $('#orcamento').addEventListener('submit', e => {
    e.preventDefault(); const f = e.target, v = n => (f.elements[n].value || '').trim();
    const nome = v('nome'), erro = $('.erro', f);
    if (!nome) { erro.hidden = false; f.elements.nome.focus(); return; } erro.hidden = true;
    const [num, quem] = NUM[v('arq')] || NUM.camila;
    const linhas = [`Olá, ${quem}! Sou *${nome}* e quero um orçamento.`, '', `*Projeto:* ${v('tipo')}`];
    if (v('ambientes')) linhas.push(`*Ambientes:* ${v('ambientes')}`);
    linhas.push(`*Metragem:* ${v('metragem')}`, `*Local:* ${v('cidade')}`, `*Quando:* ${v('quando')}`);
    if (v('ideia')) linhas.push(`*Ideia:* ${v('ideia')}`);
    linhas.push('', '(pedido enviado pelo site)');
    window.open(`https://wa.me/${num}?text=${encodeURIComponent(linhas.join('\n'))}`, '_blank', 'noopener');
  });
  $('#orcamento input[name=nome]').addEventListener('input', () => $('#orcamento .erro').hidden = true);

  /* ---------- entrada ao rolar ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rev').forEach(el => io.observe(el));
})();

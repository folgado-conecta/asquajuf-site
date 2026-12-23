/* Abertura do site da ASQUAJUF, versão "Estação Criativa".
   Blocos de cor chegam girando, a logo aparece, e o toque solta confete de formas. */
(function () {
  'use strict';
  var body = document.body, root = document.documentElement;
  root.classList.add('js');
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FORRO = document.documentElement.classList.contains('forro');
  var CORES = ['#F28B30', '#F2B632', '#0069A3', '#C8532B', '#2E7D4F', '#FFF6E6'];

  /* ---------- linha do tempo da abertura ---------- */
  var tempos = [['t1', 250], ['t2', 1700], ['t3', 2800], ['t4', 3500], ['pronto', 4200]];
  var timers = [];
  function pronto() { timers.forEach(clearTimeout); body.classList.remove('intro'); ['t1', 't2', 't3', 't4', 'pronto'].forEach(function (c) { body.classList.add(c); }); }
  if (reduz) pronto();
  else tempos.forEach(function (t) { timers.push(setTimeout(function () { body.classList.add(t[0]); if (t[0] === 'pronto') body.classList.remove('intro'); }, t[1])); });
  document.querySelector('.pular').addEventListener('click', pronto);

  /* ---------- parallax: os blocos se mexem com o dedo ou o mouse ---------- */
  var alvoX = 0, alvoY = 0, x = 0, y = 0;
  addEventListener('pointermove', function (e) { alvoX = (e.clientX / innerWidth - .5) * 2; alvoY = (e.clientY / innerHeight - .5) * 2; }, { passive: true });
  if (!reduz) (function loop() { x += (alvoX - x) * .07; y += (alvoY - y) * .07; root.style.setProperty('--px', x.toFixed(3)); root.style.setProperty('--py', y.toFixed(3)); requestAnimationFrame(loop); })();

  /* ---------- tocar num bloco: gira e troca de cor ---------- */
  document.querySelectorAll('.bloco').forEach(function (b, i) {
    var giro = 0, cor = 0;
    b.addEventListener('click', function () {
      if (!body.classList.contains('pronto')) return;
      giro += 90; b.style.setProperty('--g', giro);
      var atual = b.style.getPropertyValue('--c').trim().toLowerCase(), k = CORES.findIndex(function (c) { return c.toLowerCase() === atual; });
      do { k = (k + 1) % CORES.length; } while (b.dataset.forma === 'selo' && CORES[k] === '#FFF6E6');
      b.style.setProperty('--c', CORES[k]);
      var r = b.getBoundingClientRect(), o = document.getElementById('confete').getBoundingClientRect();
      confete(r.left - o.left + r.width / 2, r.top - o.top + r.height / 2, 14);
    });
  });

  /* Dia Nacional do Forró (13/12): faixa de homenagem, só aparece enquanto a classe .forro existir */
  if (FORRO) {
    var fx = document.createElement('div'); fx.className = 'forro-faixa'; fx.setAttribute('role', 'note');
    fx.innerHTML = '<span><b>13 de dezembro, Dia Nacional do Forró</b> Viva Luiz Gonzaga, o Rei do Baião!</span><button type="button" aria-label="Fechar aviso">×</button>';
    fx.querySelector('button').onclick = function () { fx.remove(); };
    document.body.appendChild(fx);
    var gl = document.createElement('div'); gl.className = 'forro-bandeirinhas'; gl.setAttribute('aria-hidden', 'true'); document.body.appendChild(gl);
  }

  /* ---------- confete de formas geométricas ---------- */
  var cv = document.getElementById('confete'), c = cv.getContext('2d'), W, H, pecas = [], rodando = false;
  function tamanho() { var d = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); }
  tamanho(); addEventListener('resize', tamanho);
  function confete(px, py, n) {
    if (reduz) return;
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 5;
      pecas.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, r: Math.random() * 6, vr: (Math.random() - .5) * .3, t: 6 + Math.random() * 8, f: FORRO && Math.random() < .7 ? 3 : (Math.random() * 3) | 0, cor: CORES[(Math.random() * 5) | 0], vida: 1 });
    }
    if (!rodando) { rodando = true; requestAnimationFrame(quadro); }
  }
  function quadro() {
    c.clearRect(0, 0, W, H);
    pecas = pecas.filter(function (p) {
      p.x += p.vx; p.y += p.vy; p.vx *= .985; p.vy = p.vy * .985 + .2; p.r += p.vr; p.vida -= .014;
      if (p.vida <= 0) return false;
      c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.globalAlpha = Math.min(1, p.vida * 1.6); c.fillStyle = p.cor; c.beginPath();
      if (p.f === 0) c.rect(-p.t / 2, -p.t / 2, p.t, p.t);
      else if (p.f === 3) { c.moveTo(-p.t / 2, -p.t / 2); c.lineTo(p.t / 2, -p.t / 2); c.lineTo(0, p.t * .7); c.closePath(); }
      else if (p.f === 1) { c.moveTo(0, -p.t / 2); c.lineTo(p.t / 2, p.t / 2); c.lineTo(-p.t / 2, p.t / 2); c.closePath(); }
      else c.arc(0, 0, p.t / 2, 0, Math.PI);
      c.fill(); c.restore(); return true;
    });
    if (pecas.length) requestAnimationFrame(quadro); else { rodando = false; c.clearRect(0, 0, W, H); }
  }
  // tocar no fundo (fora de links, botões e blocos)
  document.querySelector('.abertura').addEventListener('pointerdown', function (e) {
    if (e.target.closest('a,button,.bloco')) return;
    var r = cv.getBoundingClientRect(); confete(e.clientX - r.left, e.clientY - r.top, 22);
  });
  // um confete de boas-vindas quando a logo termina de aparecer
  if (!reduz) setTimeout(function () { confete(W / 2, H * .3, 36); }, 2900);

  /* ---------- anos e contagem regressiva ---------- */
  document.getElementById('anos').textContent = new Date().getFullYear() - 2009;
  /* Agenda única: o cartão da abertura, o destaque e o card do projeto leem desta lista */
  var OFICINAS = [
    { id:'producao', nome:'Produção Cultural', tema:'Elaboração de projetos culturais, captação de recursos e prestação de contas', quem:'Instrutor Allan Aquino', data:'2026-12-16T19:00:00-03:00', quando:'16 de dezembro, às 19h', img:'img/oficinas/producao', cor:'#F28B30' },
    { id:'adercos', nome:'Adereços e Cenografia', tema:'', quem:'Instrutor Suellyo Shayllon', data:'2026-12-18T14:00:00-03:00', quando:'18 de dezembro, às 14h', img:'img/oficinas/adercos', cor:'#0069A3' },
    { id:'midia', nome:'Mídia e Comunicação', tema:'', quem:'Instrutora Anizia Carvalho', data:'2027-01-08T14:00:00-03:00', quando:'8 de janeiro, às 14h', img:'img/oficinas/midia', cor:'#2E7D4F' }
  ];
  var AGENDA = [{ id: 'lancamento', rotulo: 'Lançamento', nome: 'Estação Criativa', data: '2026-12-15T19:00:00-03:00', quando: '15 de dezembro, às 19h' }]
    .concat(OFICINAS.map(function (o) { return { id: o.id, rotulo: 'Oficina', nome: o.nome, data: o.data, quando: o.quando }; }));
  var MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  /* Datas comemorativas: aparecem sozinhas só no dia (calendário de Brasília). Pra incluir outra, é só somar uma linha.
     m = mês, d = dia, t = texto ({anos} vira os anos desde 2009). Pra um período, use ate = [mês, dia]. */
  var DATAS = [
    { m: 12, d: 25, t: 'Feliz Natal! Que a paz e a alegria cheguem na sua casa. Um abraço da ASQUAJUF.' },
    { m: 12, d: 31, t: 'Que o ano novo venha cheio de dança, memória e festa. Feliz Ano Novo!' },
    { m: 1, d: 1, t: 'Feliz Ano Novo! Vamos juntos dançando e fazendo cultura.' },
    { m: 1, d: 6, t: 'Hoje é Dia de Reis. Viva a Folia de Reis e a cultura popular que a gente guarda.' },
    { m: 4, d: 30, t: 'Hoje a ASQUAJUF faz {anos} anos! Obrigado a todo mundo que dança com a gente.' },
    { m: 6, d: 13, t: 'Dia de Santo Antônio. O mês junino está no ar!' },
    { m: 6, d: 24, t: 'Viva São João! Hoje o arraiá é nosso.' },
    { m: 6, d: 29, t: 'Dia de São Pedro. Fecha o mês junino com festa!' },
    { m: 8, d: 22, t: 'Hoje é Dia do Folclore. Cultura popular a gente vive, guarda e passa pra frente.' },
    { m: 10, d: 19, t: 'Hoje é Dia do Piauí! Orgulho de dançar aqui.' }
  ];
  (function () {
    var el = document.getElementById('dataEsp'); if (!el) return;
    var br = new Date(Date.now() - 3 * 3600000), m = br.getUTCMonth() + 1, d = br.getUTCDate(), ano = br.getUTCFullYear();
    var x = DATAS.filter(function (z) { return z.m === m && z.d === d; })[0];
    if (!x) return;
    el.textContent = x.t.replace('{anos}', ano - 2009); el.hidden = false;
  })();
  // Abertura: mostra o evento de hoje; se não tem, o próximo que vem. Se não tem nenhum, esconde.
  var ev = document.getElementById('evento'), falta = document.getElementById('falta');
  (function () {
    var hoje = diaBR(Date.now()), agoraMs = Date.now(), hojeEv = null, prox = null;
    AGENDA.forEach(function (x) {
      var d = diaBR(new Date(x.data).getTime()) - hoje;
      if (d === 0 && !hojeEv) hojeEv = x;
      if (d > 0 && !prox) prox = x;
    });
    var x = hojeEv || prox;
    if (!x) { ev.style.display = 'none'; return; }
    var t = new Date(x.data).getTime(), d = diaBR(t) - hoje, hora = (x.quando.split('às ')[1] || '').trim();
    ev.dataset.data = x.data;
    ev.querySelector('.evento-data').innerHTML = '<b>' + parseInt(x.data.slice(8, 10), 10) + '</b>' + MESES[parseInt(x.data.slice(5, 7), 10) - 1];
    ev.querySelector('small').textContent = d === 0 ? 'Hoje · ' + x.rotulo : x.rotulo;
    ev.querySelector('strong').textContent = x.nome;
    ev.querySelector('em').textContent = 'Espaço Cultural Christino Castro · ' + hora;
    falta.textContent = d === 0 ? (agoraMs < t ? 'É hoje, às ' + hora + '!' : 'Está rolando agora!') : d === 1 ? 'É amanhã' : 'Faltam ' + d + ' dias';
  })();

  /* ---------- menu no celular ---------- */
  var btn = document.querySelector('.menu-btn'), menu = document.getElementById('menu');
  btn.addEventListener('click', function () { var a = menu.classList.toggle('aberto'); document.body.classList.toggle('menu-aberto', a); btn.setAttribute('aria-expanded', a); btn.textContent = a ? 'Fechar' : 'Menu'; });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) { menu.classList.remove('aberto'); document.body.classList.remove('menu-aberto'); btn.textContent = 'Menu'; btn.setAttribute('aria-expanded', false); } });

  /* =====================================================
     SEÇÃO QUEM SOMOS
     ===================================================== */

  /* --- DADOS DA LINHA DO TEMPO: é só editar esta lista (ou trocar por planilha depois) ---
     cor: cor do cartão | claro: true se o texto do ano precisa ser claro
     confirmar: true mostra a etiqueta "a confirmar" enquanto o site está em rascunho
     vazio: true cria um cartão pontilhado "espaço aberto" pra incluir uma conquista */
  var LINHA = [
    { ano: '2009', quando: 'Abril', titulo: 'Nasce a ASQUAJUF', cor: '#F28B30',
      texto: 'Em Floriano, no interior do Piauí, nasce a ideia de reunir quadrilhas juninas e grupos folclóricos numa associação.' },
    { ano: '2009', quando: '30 de abril', titulo: 'A associação é formalizada', cor: '#F2B632',
      texto: 'A ideia ganha forma: a ASQUAJUF é formalizada e passa a reunir os grupos pra conversar, levar suas demandas e buscar melhores condições.' },
    { ano: 'Com o tempo', quando: '', titulo: 'Mais diálogo', cor: '#0069A3', claro: true,
      texto: 'A associação amplia o diálogo com os grupos folclóricos e com outros profissionais da cultura.' },
    { ano: '2017', quando: 'Lei nº 798/2017', titulo: 'Utilidade Pública Municipal', cor: '#2E7D4F', claro: true,
      texto: 'A ASQUAJUF recebe o título de Utilidade Pública Municipal.' },
    { ano: '2025', quando: 'Edital Patrimônio Vivo João Herodino', titulo: 'Primeiro Patrimônio Vivo de Floriano', cor: '#C8532B', claro: true,
      texto: 'O Mestre Ademazinho (Aldemar José Soares) é reconhecido como Patrimônio Vivo do Piauí, o primeiro de Floriano.' },
    { ano: '2025', quando: 'Lei nº 8.647, de 11 de abril', titulo: 'Utilidade Pública Estadual', cor: '#F28B30',
      texto: 'A ASQUAJUF é reconhecida como entidade de Utilidade Pública Estadual.' },
    { ano: '2025', quando: 'Ministério da Cultura · ID 2426783', titulo: 'Ponto de Cultura', cor: '#0069A3', claro: true,
      texto: 'Reconhecida como Ponto de Cultura pelo Ministério da Cultura.' },
    { ano: '2025', quando: 'Secult-PI · via edital', titulo: 'Ponto de Cultura do Piauí', cor: '#F2B632',
      texto: 'Reconhecida também como Ponto de Cultura pela Secretaria de Estado da Cultura do Piauí, por meio de edital.' },
    { ano: '2026', quando: '15 de dezembro', titulo: 'Lançamento da Estação Criativa', cor: '#2E7D4F', claro: true,
      texto: 'Arte, Formação e Diálogo Comunitário, no Espaço Cultural Christino Castro.' },
    { vazio: true, titulo: 'Espaço aberto', texto: 'Aqui entram as próximas conquistas da associação.' }
  ];

  /* --- linha do tempo --- */
  var trilho = document.getElementById('trilho');
  function esc(t) { var d = document.createElement('div'); d.textContent = t; return d.innerHTML; }
  trilho.innerHTML = LINHA.map(function (m) {
    if (m.vazio) return '<article class="marco vazio"><span class="mais">+</span><h4>' + esc(m.titulo) + '</h4><p>' + esc(m.texto) + '</p></article>';
    return '<article class="marco" style="--c:' + m.cor + (m.claro ? ';--tx:#FFF6E6' : '') + '"><span class="ano-m">' + esc(m.ano) + '</span>' +
      (m.quando ? '<span class="quando">' + esc(m.quando) + '</span>' : '') + '<h4>' + esc(m.titulo) + '</h4><p>' + esc(m.texto) + '</p>' +
      (m.confirmar ? '<span class="tag-confirmar">data a confirmar</span>' : '') + '</article>';
  }).join('');
  var prog = document.getElementById('prog');
  function atualizaProg() { var max = trilho.scrollWidth - trilho.clientWidth; prog.style.width = (max > 0 ? 20 + 80 * trilho.scrollLeft / max : 100) + '%'; }
  trilho.addEventListener('scroll', atualizaProg, { passive: true }); addEventListener('resize', atualizaProg); atualizaProg();
  function passo(d) { var m = trilho.querySelector('.marco'); trilho.scrollBy({ left: d * (m.offsetWidth + 18), behavior: 'smooth' }); }
  document.getElementById('ant').addEventListener('click', function () { passo(-1); });
  document.getElementById('prox').addEventListener('click', function () { passo(1); });
  trilho.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') passo(1); if (e.key === 'ArrowLeft') passo(-1); });
  // arrastar com o mouse (no celular o dedo já arrasta)
  var down = false, sx = 0, sl = 0;
  trilho.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; sx = e.clientX; sl = trilho.scrollLeft; });
  addEventListener('pointermove', function (e) { if (!down) return; var d = e.clientX - sx; if (Math.abs(d) > 4) trilho.classList.add('arrasta'); trilho.scrollLeft = sl - d; });
  addEventListener('pointerup', function () { down = false; trilho.classList.remove('arrasta'); });

  /* --- missão, visão e valores --- */
  var mvv = document.getElementById('mvv'); mvv.dataset.k = 'missao';
  mvv.querySelectorAll('[role=tab]').forEach(function (t) {
    t.addEventListener('click', function () {
      mvv.querySelectorAll('[role=tab]').forEach(function (o) { o.setAttribute('aria-selected', o === t); });
      mvv.querySelectorAll('[data-p]').forEach(function (p) { p.hidden = p.dataset.p !== t.dataset.k; });
      mvv.style.setProperty('--c', t.dataset.c); mvv.style.setProperty('--tc', t.dataset.tc); mvv.dataset.k = t.dataset.k;
    });
  });

  /* --- o ano inteiro --- */
  var NOMES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  var COR_MES = ['#F28B30', '#F2B632', '#4FB0E8', '#C8532B', '#7FD08A', '#F2B632'];
  var meses = document.getElementById('meses');
  meses.innerHTML = NOMES.map(function (n, i) { return '<div class="mes' + (i === 5 ? ' sj on' : '') + '" style="--c:' + (i === 5 ? '#F2B632' : COR_MES[i % COR_MES.length]) + '">' + n + '</div>'; }).join('');
  var btnAno = document.getElementById('btnAno'), leg = document.getElementById('anoLeg'), todos = false;
  btnAno.addEventListener('click', function () {
    todos = !todos;
    meses.querySelectorAll('.mes').forEach(function (m, i) {
      var sj = i === 5;
      m.style.setProperty('--dl', todos ? (Math.abs(i - 5) * 0.09) + 's' : '0s');
      m.classList.toggle('on', todos || sj);
    });
    btnAno.setAttribute('aria-pressed', todos);
    btnAno.textContent = todos ? 'Voltar pro São João' : 'Acender o ano inteiro';
    leg.textContent = todos ? 'É isso que a gente luta pra ter: condições pra trabalhar o ano inteiro.' : 'Quase todo mundo enxerga o São João.';
  });

  /* --- lutas: tocar gira a forma --- */
  document.querySelectorAll('.lutas li').forEach(function (li) { li.addEventListener('click', function () { li.classList.toggle('gira'); }); });

  /* --- topo ganha fundo ao rolar --- */
  var topo = document.querySelector('.topo');
  function rolou() { topo.classList.toggle('solido', scrollY > 80); }
  addEventListener('scroll', rolou, { passive: true }); rolou();

  /* --- aparecer ao rolar --- */
  var rev = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduz) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vi'); io.unobserve(e.target); } }); }, { threshold: .15, rootMargin: '0px 0px -6% 0px' });
    rev.forEach(function (el, i) { el.style.transitionDelay = ((i % 4) * 70) + 'ms'; io.observe(el); });
  } else rev.forEach(function (el) { el.classList.add('vi'); });

  /* =====================================================
     CONTATO: formulário que abre o WhatsApp com a mensagem pronta
     ===================================================== */
  var ZAP = '5586995606327';
  var form = document.getElementById('form');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(form), nome = (f.get('nome') || '').trim(), campoNome = form.nome.closest('.campo');
    campoNome.classList.toggle('invalido', !nome); campoNome.querySelector('.erro').hidden = !!nome;
    if (!nome) { form.nome.focus(); return; }
    var grupo = (f.get('grupo') || '').trim(), msg = (f.get('msg') || '').trim();
    var t = 'Olá! Meu nome é ' + nome + '.\nAssunto: ' + f.get('assunto') + '.';
    if (grupo) t += '\nGrupo ou bairro: ' + grupo + '.';
    if (msg) t += '\n\n' + msg;
    t += '\n\nVim pelo site da ASQUAJUF.';
    window.open('https://wa.me/' + ZAP + '?text=' + encodeURIComponent(t), '_blank', 'noopener');
  });
  form.nome.addEventListener('input', function () { form.nome.closest('.campo').classList.remove('invalido'); form.nome.closest('.campo').querySelector('.erro').hidden = true; });

  var bc = document.getElementById('copiar');
  bc.addEventListener('click', function () {
    var txt = bc.dataset.txt, ok = function () { bc.textContent = 'Copiado!'; setTimeout(function () { bc.textContent = 'Copiar e-mail'; }, 1800); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, function () { prompt('Copie o e-mail:', txt); });
    else prompt('Copie o e-mail:', txt);
  });

  /* --- conquistas em números: contam de 0 até o valor quando aparecem --- */
  var anosConq = document.getElementById('anosConq'); anosConq.dataset.n = new Date().getFullYear() - 2009;
  function conta(el) {
    var alvo = +el.dataset.n, suf = el.dataset.suf || '', ini = performance.now(), dur = 1400;
    if (reduz) { el.textContent = alvo + suf; return; }
    (function passo(t) { var k = Math.min(1, (t - ini) / dur), v = Math.round(alvo * (1 - Math.pow(1 - k, 3))); el.textContent = v + suf; if (k < 1) requestAnimationFrame(passo); })(ini);
  }
  var conts = document.querySelectorAll('.cont');
  if ('IntersectionObserver' in window) {
    var ioc = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { conta(e.target); ioc.unobserve(e.target); } }); }, { threshold: .6 });
    conts.forEach(function (c) { ioc.observe(c); });
  } else conts.forEach(function (c) { c.textContent = c.dataset.n + (c.dataset.suf || ''); });

  /* ===== BRINCADEIRAS (opcional): se apagar a seção do HTML, este bloco simplesmente não roda ===== */
  if (document.getElementById('brinque')) (function () {
    var ZAPNUM = '5586995606327';
    function ir(raiz, nome) { raiz.querySelectorAll('.tela').forEach(function (t) { t.hidden = t.dataset.t !== nome; }); }
    function zap(txt) { return 'https://wa.me/?text=' + encodeURIComponent(txt); }
    function sorte(a) { return a[(Math.random() * a.length) | 0]; }
    var site = /^https?:/.test(location.href) ? '\n' + location.href.split('#')[0] : '';

    /* ---------- JOGO: ensaio do marcador ---------- */
    var jogo = document.getElementById('jogo'), fala = document.getElementById('fala'), fb = document.getElementById('jFb'), barra = document.getElementById('jBarra');
    var CMD = [
      { t: 'Anarriê!', k: 'anarrie' }, { t: 'Balancê!', k: 'balance' }, { t: 'Caminho da roça!', k: 'caminho' },
      { t: 'Olha a cobra!', k: 'mentira' }, { t: 'Olha a chuva!', k: 'mentira' }
    ];
    var RODADAS = 10, J = { n: 0, ok: 0, k: '', trava: true, timer: 0, ult: '', rep: 0 };
    var RESULT = [
      { de: 0, ate: 3, t: 'Pisou no pé de todo mundo!', x: ['Calma, o par ainda tá sorrindo. Respira e tenta de novo.', 'O marcador já pediu pra você dançar mais devagar.'] },
      { de: 4, ate: 6, t: 'Dançante de primeira viagem', x: ['Já dá pra rodar o salão sem derrubar o chapéu de ninguém.', 'Tá quase lá. Mais um ensaio e o par nem reclama.'] },
      { de: 7, ate: 9, t: 'Brincante de respeito', x: ['O marcador já tá de olho em você pra ensaiar com a turma.', 'Poucos escapam da cobra desse jeito. Bom demais.'] },
      { de: 10, ate: 10, t: 'Marcador oficial!', x: ['Pode assumir o microfone. Ninguém passa a cobra em você.', 'Perfeito! Até o sanfoneiro ficou de pé pra aplaudir.'] }
    ];
    var FATOS = [
      'Você sabia? "Anarriê" vem do francês "en arrière", que quer dizer "pra trás".',
      'Você sabia? "Balancê" vem do francês "balancez", que quer dizer "balance".',
      'Você sabia? A quadrilha junina descende das quadrilhas de salão da França e virou a cara das festas de São João.',
      'Você sabia? "Olha a cobra!" e "Olha a chuva!" são avisos do marcador. A turma responde: "É mentira!"'
    ];
    function mostra(msg, cls) { fb.textContent = msg; fb.className = 'fb ' + cls; }
    function travaBotoes(v) { jogo.querySelectorAll('.respostas button').forEach(function (b) { b.disabled = v; }); }
    function rodada() {
      if (J.n >= RODADAS) return fimJogo();
      J.n++; J.trava = false; travaBotoes(false); mostra('', '');
      var c; do { c = Math.random() < .32 ? sorte(CMD.slice(3)) : sorte(CMD.slice(0, 3)); } while (c.t === J.ult && J.rep >= 1);
      J.rep = c.t === J.ult ? J.rep + 1 : 0; J.ult = c.t; J.k = c.k;
      fala.textContent = c.t; fala.style.animation = 'none'; void fala.offsetWidth; fala.style.animation = '';
      document.getElementById('jRod').textContent = 'Rodada ' + J.n + ' de ' + RODADAS;
      document.getElementById('jPts').textContent = J.ok + (J.ok === 1 ? ' acerto' : ' acertos');
      var lim = Math.max(1500, 2800 - (J.n - 1) * 140);
      barra.style.transition = 'none'; barra.style.width = '100%'; void barra.offsetWidth;
      barra.style.transition = 'width ' + lim + 'ms linear'; barra.style.width = '0%';
      clearTimeout(J.timer); J.timer = setTimeout(function () { resolve(null); }, lim);
    }
    function resolve(r) {
      if (J.trava) return; J.trava = true; clearTimeout(J.timer); travaBotoes(true);
      var certo = r === J.k;
      if (certo) { J.ok++; mostra(sorte(['Boa!', 'Na batida!', 'Certinho!', 'Isso!']), 'ok'); }
      else if (r === null) mostra('Demorou! O par já foi embora.', 'erro');
      else if (J.k === 'mentira') mostra('Caiu na cobra! Era mentira.', 'erro');
      else if (r === 'mentira') mostra('Não era mentira, não!', 'erro');
      else { mostra('Pisou no pé do par!', 'erro'); if (navigator.vibrate) navigator.vibrate(60); }
      document.getElementById('jPts').textContent = J.ok + (J.ok === 1 ? ' acerto' : ' acertos');
      setTimeout(rodada, 800);
    }
    function fimJogo() {
      var rs = RESULT.filter(function (r) { return J.ok >= r.de && J.ok <= r.ate; })[0];
      document.getElementById('jPlacar').textContent = J.ok + ' de ' + RODADAS;
      document.getElementById('jTitulo').textContent = rs.t; document.getElementById('jTexto').textContent = sorte(rs.x);
      document.getElementById('jFato').textContent = sorte(FATOS);
      document.getElementById('jZap').href = zap('Fiz ' + J.ok + ' de ' + RODADAS + ' no Ensaio do marcador da ASQUAJUF: "' + rs.t + '" Será que você aguenta?' + site);
      ir(jogo, 'fim');
    }
    function comecaJogo() { J.n = 0; J.ok = 0; J.ult = ''; J.rep = 0; ir(jogo, 'jogo'); fala.textContent = 'Prepara!'; travaBotoes(true); J.trava = true; mostra('', ''); barra.style.transition = 'none'; barra.style.width = '100%'; clearTimeout(J.timer); J.timer = setTimeout(rodada, 900); }
    jogo.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'comecar') comecaJogo();
      else if (b.dataset.r) resolve(b.dataset.r);
    });
    addEventListener('keydown', function (e) { var m = { 1: 'anarrie', 2: 'balance', 3: 'caminho', 4: 'mentira' }[e.key]; if (m && !jogo.querySelector('[data-t=jogo]').hidden) resolve(m); });

    /* ---------- QUIZ: qual é o seu papel na quadrilha? ---------- */
    var quiz = document.getElementById('quiz');
    var PAPEIS = {
      marcador: { n: 'Marcador', c: '#F28B30', x: 'Todo mundo obedece você, mesmo sem querer. Só cuidado com a cobra: ela também grita na sua direção.' },
      noiva: { n: 'Noiva', c: '#C8532B', x: 'Entrada triunfal, passo certo e olhar de quem já escolheu o par. O salão inteiro olha, e você sabe disso.' },
      noivo: { n: 'Noivo', c: '#0069A3', x: 'Diz que tá tranquilo, mas o chapéu não para de tremer. No fim, é por você que todo mundo torce.' },
      padre: { n: 'Padre', c: '#2E7D4F', x: 'Fala pouco, abençoa tudo e ainda dá um jeito da festa não acabar cedo. Paz e muito forró.' },
      delegado: { n: 'Delegado', c: '#F2B632', x: 'Chega com cara de sério, faz a ronda e jura que não tá gostando. Mas no fundo também quer dançar.' }
    };
    var PERG = [
      ['Você chega na festa junina. O que faz primeiro?', [['Pego o microfone e organizo todo mundo', 'marcador'], ['Entro devagar pra todo mundo me ver chegar', 'noiva'], ['Disfarço o nervosismo e vou atrás de uma pamonha', 'noivo'], ['Dou uma olhada geral pra ver se tá tudo em ordem', 'delegado']]],
      ['Começou uma confusão no meio da dança. E você?', [['Aviso no grito: "Olha a cobra!"', 'marcador'], ['Vou lá resolver com toda a autoridade', 'delegado'], ['Chamo todo mundo pra respirar e conversar', 'padre'], ['Finjo que não vi e continuo dançando', 'noivo']]],
      ['Que roupa você escolhe?', [['A mais bonita da festa, com fita e tudo', 'noiva'], ['Chapéu de palha e camisa xadrez, sem pensar muito', 'noivo'], ['Algo calmo, que passe paz', 'padre'], ['Qualquer uma, desde que dê pra falar alto', 'marcador']]],
      ['Qual frase mais parece com você?', [['"Deixa comigo, eu organizo."', 'marcador'], ['"Calma, tudo se resolve."', 'padre'], ['"Eu vi tudo, hein."', 'delegado'], ['"Hoje eu tô arrasando, pode olhar."', 'noiva']]],
      ['Fim da noite. Onde você está?', [['Rodando no meio do salão', 'noiva'], ['Ainda no microfone, chamando a última dança', 'marcador'], ['Fazendo a ronda pra todo mundo chegar bem em casa', 'delegado'], ['Perto da comida, esperando passar o nervoso', 'noivo']]]
    ];
    var Q = { i: 0, pts: {}, ordem: [] };
    function pergunta() {
      var p = PERG[Q.i];
      document.getElementById('qPontos').innerHTML = PERG.map(function (_, k) { return '<i class="' + (k <= Q.i ? 'on' : '') + '"></i>'; }).join('');
      document.getElementById('qPergunta').textContent = p[0];
      var box = document.getElementById('qOpcoes'); box.innerHTML = '';
      p[1].forEach(function (o) { var b = document.createElement('button'); b.type = 'button'; b.textContent = o[0]; b.dataset.p = o[1]; box.appendChild(b); });
      ir(quiz, 'pergunta');
    }
    function resultado() {
      var melhor = null;
      Q.ordem.slice().reverse().forEach(function (k) { if (melhor === null || Q.pts[k] > Q.pts[melhor]) melhor = k; }); // empate: vale o último que você escolheu
      var p = PAPEIS[melhor];
      document.getElementById('qPapel').textContent = p.n; document.getElementById('qTexto').textContent = p.x;
      document.getElementById('qForma').style.setProperty('--c', p.c);
      document.getElementById('qZap').href = zap('Fiz o quiz da ASQUAJUF e meu papel na quadrilha é: ' + p.n + '! E o seu?' + site);
      document.getElementById('qQuero').href = 'https://wa.me/' + ZAPNUM + '?text=' + encodeURIComponent('Olá! Fiz o quiz do site e meu papel é ' + p.n + '. Quero dançar quadrilha com vocês!');
      ir(quiz, 'resultado');
    }
    function comecaQuiz() { Q = { i: 0, pts: {}, ordem: [] }; pergunta(); }
    quiz.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a) return comecaQuiz();
      if (b.dataset.p) { Q.pts[b.dataset.p] = (Q.pts[b.dataset.p] || 0) + 1; Q.ordem.push(b.dataset.p); Q.i++; Q.i < PERG.length ? pergunta() : resultado(); }
    });
  })();

  /* --- contato: os quadradinhos de e-mail e endereço mostram o painel embaixo --- */
  var tilesBtn = document.querySelectorAll('.tile[data-info]');
  tilesBtn.forEach(function (t) {
    t.addEventListener('click', function () {
      tilesBtn.forEach(function (o) { var on = o === t; o.classList.toggle('on', on); o.setAttribute('aria-expanded', on); });
      document.querySelectorAll('#info [data-i]').forEach(function (p) { p.hidden = p.dataset.i !== t.dataset.info; });
      document.getElementById('info').style.borderLeftColor = getComputedStyle(t).getPropertyValue('--c');
    });
  });

  /* --- Como foi: vídeo e fotos de cada evento da Estação Criativa ---
     Pra abrir um evento novo: ponha as fotos em img/estacao/<evento>/ (grande e -mini), crie o item em EVENTOS
     e, nas oficinas, use o mesmo id no campo id de OFICINAS. O botão "Ver como foi" aparece sozinho. */
  // Dia do calendário em Brasília (UTC-3). Use SEMPRE isto pra comparar datas, nunca horas arredondadas.
  function diaBR(t) { return Math.floor((t - 3 * 3600000) / 864e5); }
  var CRED_FOTOS = 'Fotos: Moisés Lucas';
  var VIDEO_ABERTURA = { titulo: 'Abertura da Estação Criativa', sub: '15 de dezembro · 1min52', arquivo: 'video/abertura-estacao-criativa.mp4', capa: 'img/estacao/abertura/capa-video.jpg' };
  var FOTOS_ABERTURA = [
    ['01-danca', 'Dança na abertura'],
    ['02-entrada', 'A entrada do espaço'],
    ['03-espaco', 'O espaço da abertura'],
    ['04-fala-1', 'Fala na abertura'],
    ['05-fala-2', 'Fala na abertura'],
    ['06-plateia-brincantes', 'Plateia com brincantes de figurino'],
    ['07-fala-4', 'Fala na abertura'],
    ['08-plateia-1', 'Plateia'],
    ['09-plateia-2', 'Plateia'],
    ['10-plateia-3', 'Plateia'],
    ['11-documentario-1', 'Lançamento do documentário'],
    ['12-documentario-2', 'Lançamento do documentário'],
    ['13-documentario-3', 'Documentário na tela'],
    ['14-plateia-4', 'Plateia com a camiseta da Estação Criativa'],
    ['15-plateia-5', 'Plateia'],
    ['16-camiseta', 'Camiseta da Estação Criativa'],
    ['17-todos', 'Foto de todos']
  ].map(function (f) { return { src: 'img/estacao/abertura/' + f[0] + '.jpg', mini: 'img/estacao/abertura/' + f[0] + '-mini.jpg', legenda: f[1] }; });
  var VIDEO_MEMORIAS = { titulo: 'Memórias do São João · Episódio 01', sub: 'Documentário · 1min44', arquivo: 'video/memorias-sao-joao-ep01.mp4', capa: 'img/memoria/capa-ep01.jpg', larga: true };
  var VIDEO_ADERCOS = { titulo: 'Oficina de Adereços e Cenografia', sub: '18 de dezembro · 28s', arquivo: 'video/oficina-adercos.mp4', capa: 'img/estacao/adercos/capa-video.jpg' };
  var EVENTOS = {
    lancamento: {
      titulo: 'Lançamento da Estação Criativa', quando: '15 de dezembro de 2026 · Espaço Cultural Christino Castro',
      texto: 'A abertura da Estação Criativa teve atrações artísticas, o lançamento do documentário “Memórias do São João” e do site da ASQUAJUF, e a apresentação do projeto.',
      video: VIDEO_ABERTURA, fotos: FOTOS_ABERTURA, credito: CRED_FOTOS
    },
    memorias: {
      titulo: 'Memórias do São João · Episódio 01', quando: 'Documentário · Floriano, Piauí',
      texto: 'Toda grande história merece ser contada, registrada e preservada!\n\nEstá no ar o primeiro episódio do documentário Memórias do São João, um projeto que nasce do desejo de resgatar, valorizar e eternizar as histórias, os personagens e as experiências que construíram a grandiosidade da cultura junina de Floriano.\n\nSão lembranças, trajetórias, encontros e emoções que fazem parte da identidade cultural do nosso povo. E este é apenas o começo!\n\nNosso agradecimento especial ao vereador Marcony Alisson, em nome da secretária Elineuza Ramos, a todos que fazem parte da pasta da cultura, à Prefeitura Municipal de Floriano e a todos os profissionais envolvidos direta e indiretamente nesse projeto. Agradecemos por acreditarem, contribuírem e apoiarem para que esse projeto começasse a sair do papel e se transformasse em realidade.',
      resumo: 'Toda grande história merece ser contada, registrada e preservada!\n\nEstá no ar o primeiro episódio do documentário Memórias do São João.',
      video: VIDEO_MEMORIAS, fotos: []
    },
    adercos: {
      titulo: 'Oficina de Adereços e Cenografia', quando: '18 de dezembro de 2026 · Espaço Cultural Christino Castro',
      texto: 'A turma colocou a mão na massa com o instrutor Suellyo Shayllon, criando adereços e cenografia.',
      video: VIDEO_ADERCOS, fotos: []
    }
  };
  var PLAY_SVG = '<span class="play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4l14 8-14 8z" fill="currentColor"/></svg></span>';
  // O vídeo só é baixado quando a pessoa toca no play. Antes disso só a capa (uns 60 KB) aparece.
  function montaVideo(box, v) {
    box.classList.toggle('larga', !!v.larga);
    box.innerHTML = '<button type="button" class="vid-play" aria-label="Assistir: ' + esc(v.titulo) + '"><img loading="lazy" decoding="async" width="' + (v.larga ? 960 : 540) + '" height="' + (v.larga ? 528 : 960) + '" src="' + esc(v.capa) + '" alt="">' + PLAY_SVG + '<b>' + esc(v.titulo) + '</b><small>' + esc(v.sub || '') + '</small></button>';
    box.firstChild.onclick = function () {
      var vd = document.createElement('video');
      vd.controls = true; vd.setAttribute('playsinline', ''); vd.preload = 'auto'; vd.poster = v.capa; vd.src = v.arquivo;
      box.innerHTML = ''; box.appendChild(vd);
      var pr = vd.play(); if (pr && pr.catch) pr.catch(function () {});
    };
  }
  var cfAberto = false, pjAberto = false;
  (function () { var b = document.getElementById('cartaMem'); if (b) b.onclick = function () { abreComoFoi('memorias'); }; })();
  function travaRolagem() { var lbx = document.getElementById('lightbox'); document.body.style.overflow = (cfAberto || pjAberto || (lbx && !lbx.hidden)) ? 'hidden' : ''; }
  function abreComoFoi(id) {
    var e = EVENTOS[id], m = document.getElementById('comoFoi'); if (!e || !m) return;
    document.getElementById('cfData').textContent = e.quando || '';
    document.getElementById('cfTitulo').textContent = e.titulo;
    var tx = document.getElementById('cfTexto'), mais = document.getElementById('cfMais');
    tx.textContent = e.resumo || e.texto || '';
    mais.hidden = !e.resumo; mais.textContent = 'Ler mais'; mais.setAttribute('aria-expanded', 'false');
    mais.onclick = function () { var abre = mais.getAttribute('aria-expanded') !== 'true'; tx.textContent = abre ? e.texto : e.resumo; mais.textContent = abre ? 'Ler menos' : 'Ler mais'; mais.setAttribute('aria-expanded', abre ? 'true' : 'false'); };
    var vb = document.getElementById('cfVideo'); vb.innerHTML = ''; vb.classList.toggle('larga', !!(e.video && e.video.larga));
    document.getElementById('cfCorpo').classList.toggle('video-largo', !!(e.video && e.video.larga));
    document.getElementById('cfCorpo').classList.toggle('sem-video', !e.video);
    if (e.video) montaVideo(vb, e.video);
    var ul = document.getElementById('cfFotos'); ul.innerHTML = '';
    var lista = (e.fotos || []).map(function (f) { return { src: f.src, legenda: f.legenda + (e.credito ? ' · ' + e.credito : '') }; });
    (e.fotos || []).forEach(function (f, i) {
      var li = document.createElement('li');
      li.innerHTML = '<button type="button" data-i="' + i + '" aria-label="Ampliar foto: ' + esc(f.legenda) + '"><img loading="lazy" decoding="async" src="' + esc(f.mini) + '" alt="' + esc(f.legenda) + '"></button>';
      ul.appendChild(li);
    });
    ul.onclick = function (ev) { var b = ev.target.closest('button[data-i]'); if (b) abreLista(lista, +b.dataset.i); };
    document.getElementById('cfCredito').textContent = e.credito || '';
    m.hidden = false; cfAberto = true; travaRolagem(); m.scrollTop = 0;
    document.getElementById('cfFechar').focus();
  }
  function fechaComoFoi() {
    var m = document.getElementById('comoFoi'); if (!m) return;
    m.hidden = true; cfAberto = false; document.getElementById('cfVideo').innerHTML = ''; travaRolagem();
  }
  (function () {
    var m = document.getElementById('comoFoi'); if (!m) return;
    document.getElementById('cfFechar').onclick = fechaComoFoi;
    m.addEventListener('click', function (e) { if (e.target === m) fechaComoFoi(); });
  })();

  /* --- projetos: contagem do evento em destaque e cartas que viram --- */
  var dst = document.getElementById('destaque');
  if (dst) {
    var dq = document.getElementById('destFalta'), alvo = new Date(dst.dataset.data).getTime(), agora = Date.now();
    var BR = 3 * 3600000; // horário de Brasília (UTC-3)
    var dia = diaBR;
    var dd = dia(alvo) - dia(agora), sp = dst.querySelector('.selo-prox'), tag = document.getElementById('docTag');
    var fotos = document.getElementById('destFotos'), prog = document.getElementById('destProg'), pos = dd < 0;
    if (dd > 1) dq.textContent = 'Faltam ' + dd + ' dias';
    else if (dd === 1) dq.textContent = 'É amanhã!';
    else if (dd === 0) {
      dq.textContent = agora < alvo ? 'É hoje, às 19h!' : 'Está rolando agora!';
      document.getElementById('destSite').hidden = false;
      if (sp) sp.textContent = 'Hoje';
    } else {
      dq.textContent = 'Foi lindo! Veja como foi';
      if (sp) sp.textContent = 'Já aconteceu';
      dst.querySelector('.dest-acoes').hidden = true;
      dst.classList.add('passado');
      document.getElementById('destProgTit').textContent = 'Programação do dia';
      var ev = EVENTOS.lancamento;
      if (ev && ev.fotos.length) {
        var fu = fotos.querySelector('ul'), vr = document.getElementById('destVer'), ps = [0, 10, ev.fotos.length - 1];
        fu.innerHTML = ''; fotos.hidden = false; fotos.querySelector('p').textContent = 'Fotos e vídeo da abertura';
        ps.forEach(function (i) {
          var li = document.createElement('li'); li.className = 'tem';
          li.innerHTML = '<button type="button" aria-label="Ver como foi o lançamento"><img loading="lazy" decoding="async" src="' + esc(ev.fotos[i].mini) + '" alt="' + esc(ev.fotos[i].legenda) + '"></button>';
          li.firstChild.onclick = function () { abreComoFoi('lancamento'); };
          fu.appendChild(li);
        });
        var nb = document.createElement('button'); nb.type = 'button'; nb.className = 'btn primario claro'; nb.id = 'destVer'; nb.textContent = 'Ver como foi';
        nb.onclick = function () { abreComoFoi('lancamento'); }; vr.replaceWith(nb);
      }
    }
    if (tag) tag.textContent = pos ? 'Documentário lançado em 15 de dezembro' : dd === 0 ? 'Estreia hoje, às 19h' : 'Documentário estreia dia 15';
    var pbt = document.getElementById('destProgBt'), plista = document.getElementById('destProgLista');
    function progAbre(v) { plista.hidden = !v; pbt.setAttribute('aria-expanded', v ? 'true' : 'false'); pbt.querySelector('i').textContent = v ? '−' : '+'; }
    pbt.onclick = function () { progAbre(plista.hidden); };
    progAbre(window.matchMedia('(min-width:701px)').matches);
  }
  document.querySelectorAll('button.carta:not(.abre)').forEach(function (c) {
    c.addEventListener('click', function () { c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') !== 'true'); });
  });

  /* =====================================================================
     CONTEÚDO PRA PREENCHER (fotos, vídeos, documentos, apoiadores)
     Quando a cliente mandar o material, é só completar as listas abaixo.
     Fotos ficam na pasta img/memoria/. PDFs na pasta docs/.
     ===================================================================== */
  // Fotos: { src:'img/memoria/nome.jpg', legenda:'Quadrilha tal, 2012', epoca:'antiga' ou 'recente' }
  var FOTOS = [
    { src:'img/memoria/boi-brincantes-2.jpg', legenda:'Brincante com figurino de boi', epoca:'recente' },
    { src:'img/memoria/boi-brincantes-1.jpg', legenda:'Brincantes e o boi', epoca:'recente' },
    { src:'img/memoria/casal-quadrilha-1.jpg', legenda:'Casal de quadrilha junina', epoca:'recente' },
    { src:'img/memoria/casal-quadrilha-2.jpg', legenda:'Casal de quadrilha junina', epoca:'recente' },
    { src:'img/memoria/secult-grupo.jpg', legenda:'Cerimônia da Secult-PI', epoca:'recente' },
    { src:'img/memoria/secult-certificado.jpg', legenda:'Cerimônia da Secult-PI', epoca:'recente' }
  ];
  // Vídeos: { titulo:'Nome do vídeo', link:'https://...', capa:'img/memoria/capa.jpg' (opcional), sub:'Instagram' }
  var VIDEOS = [VIDEO_MEMORIAS, VIDEO_ABERTURA, VIDEO_ADERCOS];
  // Documentos: { t:'Título', d:'Descrição', ano:'2017', cat:'rec'|'inst'|'cont', pdf:'docs/arquivo.pdf' (vazio = em breve) }
  var DOCS = [
    { t:'Utilidade Pública Municipal', d:'Lei nº 798/2017, de 3 de abril de 2017. Reconhece a associação como de utilidade pública no município.', ano:'2017', cat:'rec', pdf:'', img:'img/docs/lei-798', botao:'Ver documento' },
    { t:'Utilidade Pública Estadual', d:'Lei nº 8.647, de 11 de abril de 2025. Publicada no Diário Oficial do Estado do Piauí.', ano:'2025', cat:'rec', pdf:'', img:'img/docs/lei-8647', botao:'Ver documento' },
    { t:'Ponto de Cultura (Ministério da Cultura)', d:'Certificado pelo Ministério da Cultura, ID 2426783. Certificação em 03/12/2025.', ano:'2025', cat:'rec', pdf:'', img:'img/docs/certificado', botao:'Ver certificado' },
    { t:'Ponto de Cultura (Secult-PI)', d:'Reconhecimento estadual, por edital', ano:'2025', cat:'rec', pdf:'' },
    { t:'Uso de espaços escolares', d:'Lei nº 1110/2021, de 20 de outubro de 2021. Permite que quadrilhas juninas e grupos culturais usem prédios da rede municipal de ensino.', ano:'2021', cat:'inst', pdf:'', img:'img/docs/lei-1110', pags:['img/docs/lei-1110-1.jpg','img/docs/lei-1110-2.jpg'], botao:'Ver lei (2 páginas)' },
    { t:'Estatuto social', d:'As regras da associação.', ano:'', cat:'inst', pdf:'', vaga:true },
    { t:'Documentos de fundação', d:'Registro da formalização, em 30 de abril de 2009.', ano:'2009', cat:'inst', pdf:'', vaga:true },
    { t:'CNPJ e certidões', d:'Situação cadastral e certidões em dia.', ano:'', cat:'inst', pdf:'', vaga:true },
    { t:'Prestação de contas', d:'Relatório do que foi feito com os recursos.', ano:'', cat:'cont', pdf:'', vaga:true }
  ];
  // Apoiadores: { nome:'Nome', sub:'Como apoia', logo:'img/apoio/logo.png' (opcional), site:'https://...' (opcional), cor:'#0069A3' }
  var APOIO = [
    { nome:'Instituto Equatorial', sub:'Patrocínio da Estação Criativa', cor:'#0069A3' },
    { nome:'Grupo Equatorial', sub:'Patrocínio da Estação Criativa', cor:'#2E7D4F' },
    { nome:'PNAB', sub:'Recursos da Estação Criativa', cor:'#C8532B' },
    { nome:'Cultura Viva', sub:'Recursos da Estação Criativa', cor:'#F28B30', tx:'#06223b' },
    { nome:'Secult-PI', sub:'Recursos da Estação Criativa', cor:'#06384f' },
    { nome:'Prefeitura de Floriano', sub:'Prefeitura de Floriano', cor:'#2E7D4F', logo:'img/apoio/prefeitura-floriano.png', alto:true },
    { nome:'Secretaria de Cultura de Floriano', sub:'Apoio', cor:'#C8532B', logo:'img/apoio/prefeitura-floriano.png', par:true },
    { nome:'Vereador Marcony Alisson, Presidente da Câmara Municipal de Floriano', sub:'Apoio', cor:'#F2B632', tx:'#06223b', logo:'img/apoio/vereador-marcony.png', largo:true }
  ];

  function esc(t) { var d = document.createElement('div'); d.textContent = t == null ? '' : t; return d.innerHTML; }
  function mostraAoRolar(lista) { lista.querySelectorAll('.reveal').forEach(function (e) { e.classList.add('vi'); }); }

  /* --- fotos nas pessoas (Quem somos): é só pôr o caminho em data-foto --- */
  document.querySelectorAll('.avatar[data-foto]').forEach(function (a) {
    var f = a.getAttribute('data-foto');
    if (!f) return;
    var im = new Image(); im.alt = ''; im.src = f; a.classList.add('tem-foto'); a.textContent = ''; a.appendChild(im);
  });

  /* --- imagem ampliada (serve pra fotos, cartazes e documentos) --- */
  var lb = document.getElementById('lightbox'), lbImg = document.getElementById('lbImg'), lbLeg = document.getElementById('lbLeg');
  var lbLista = [], lbPos = 0;
  function abreLista(lista, i) {
    if (!lb || !lista.length) return;
    lbLista = lista; lbPos = (i + lista.length) % lista.length;
    var f = lista[lbPos];
    lbImg.src = f.src; lbImg.alt = f.legenda || ''; lbLeg.textContent = f.legenda || '';
    document.getElementById('lbAnt').hidden = document.getElementById('lbProx').hidden = lista.length < 2;
    lb.hidden = false; document.body.style.overflow = 'hidden';
  }
  function fechaLb() { lb.hidden = true; travaRolagem(); }
  if (lb) {
    document.getElementById('lbFechar').onclick = fechaLb;
    document.getElementById('lbAnt').onclick = function () { abreLista(lbLista, lbPos - 1); };
    document.getElementById('lbProx').onclick = function () { abreLista(lbLista, lbPos + 1); };
    lb.addEventListener('click', function (e) { if (e.target === lb) fechaLb(); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) { if (e.key === 'Escape') { if (cfAberto) fechaComoFoi(); else if (pjAberto) fechaProjeto(); } return; }
      if (e.key === 'Escape') fechaLb(); else if (e.key === 'ArrowLeft') abreLista(lbLista, lbPos - 1); else if (e.key === 'ArrowRight') abreLista(lbLista, lbPos + 1);
    });
  }

  /* --- oficinas --- */
  var ofUl = document.getElementById('oficinas');
  if (ofUl) {
    var agora = Date.now(), proxima = -1;
    OFICINAS.forEach(function (o, i) { if (proxima < 0 && diaBR(new Date(o.data).getTime()) >= diaBR(agora)) proxima = i; });
    var cartazes = OFICINAS.map(function (o) { return { src: o.img + '.jpg', legenda: 'Oficina ' + o.nome + ', ' + o.quando }; });
    OFICINAS.forEach(function (o, i) {
      var t = new Date(o.data).getTime(), faz = '', dd = diaBR(t) - diaBR(agora), hora = (o.quando.split('às ')[1] || '').trim();
      if (dd < 0) faz = 'Já aconteceu';
      else if (dd === 0) faz = agora < t ? 'É hoje, às ' + hora : 'Está rolando hoje';
      else if (dd === 1) faz = 'É amanhã';
      else if (i === proxima) faz = 'Faltam ' + dd + ' dias';
      var li = document.createElement('li');
      li.className = 'reveal vi';
      li.innerHTML = '<article class="oficina' + (dd < 0 ? ' passou' : '') + '" style="--c:' + o.cor + '">' +
        '<button type="button" class="of-img" data-i="' + i + '" aria-label="Ampliar cartaz da oficina ' + esc(o.nome) + '"><img loading="lazy" width="360" height="360" src="' + o.img + '-mini.jpg" alt="Cartaz da oficina ' + esc(o.nome) + '"></button>' +
        '<div class="of-corpo">' + (faz ? '<p class="of-falta' + (i === proxima ? ' prox' : '') + '">' + faz + '</p>' : '') +
        '<h4>' + esc(o.nome) + '</h4>' + (o.tema ? '<p class="of-tema">' + esc(o.tema) + '</p>' : '') +
        '<p class="of-info">' + esc(o.quando) + '<br>' + esc(o.quem) + '</p>' +
        (dd >= 0 ? '<a class="btn primario" target="_blank" rel="noopener" href="https://wa.me/5586995606327?text=' + encodeURIComponent('Quero participar da oficina ' + o.nome + '! Vim pelo site da ASQUAJUF.') + '">Quero participar</a>' : '') +
        (EVENTOS[o.id] ? '<button type="button" class="btn verfoi" data-ev="' + o.id + '">Ver como foi</button>' : '') +
        '</div></article>';
      ofUl.appendChild(li);
    });
    if (proxima < 0) { var sa = document.getElementById('semAgenda'); if (sa) sa.hidden = false; }
    ofUl.addEventListener('click', function (e) { var v = e.target.closest('button.verfoi'); if (v) { abreComoFoi(v.dataset.ev); return; } var b = e.target.closest('button.of-img'); if (b) abreLista(cartazes, +b.dataset.i); });
  }

  /* --- projeto Estação Criativa: cada encontro vira um card; os que aconteceram abrem "Ver como foi" --- */
  var EC_ENCONTROS = AGENDA.map(function (x) { return { id: x.id, titulo: x.id === 'lancamento' ? 'Lançamento da Estação Criativa' : 'Oficina de ' + x.nome, data: x.data, quando: x.quando }; });
  function ecAcabou() { var u = EC_ENCONTROS[EC_ENCONTROS.length - 1]; return diaBR(new Date(u.data).getTime()) < diaBR(Date.now()); }
  function fechaProjeto() { var m = document.getElementById('projModal'); if (!m) return; m.hidden = true; pjAberto = false; travaRolagem(); }
  (function () {
    var m = document.getElementById('projModal'), bt = document.getElementById('cartaEC'); if (!m || !bt) return;
    var tag = document.getElementById('ecTag'), ul = document.getElementById('pjLista'), st = document.getElementById('pjStatus');
    function monta() {
      var hoje = diaBR(Date.now()), fim = ecAcabou();
      var feitos = EC_ENCONTROS.filter(function (x) { return diaBR(new Date(x.data).getTime()) < hoje; }).length;
      var txt = fim ? 'Projeto encerrado' : 'Em andamento';
      if (tag) tag.textContent = txt + ' · ' + feitos + ' de ' + EC_ENCONTROS.length;
      st.textContent = txt + ' · ' + feitos + ' de ' + EC_ENCONTROS.length + ' encontros';
      ul.innerHTML = '';
      EC_ENCONTROS.forEach(function (x) {
        var t = new Date(x.data).getTime(), dd = diaBR(t) - hoje, tem = !!EVENTOS[x.id];
        var s = dd < 0 ? 'Já aconteceu' : dd === 0 ? (Date.now() < t ? 'É hoje' : 'Está rolando hoje') : dd === 1 ? 'É amanhã' : 'Em breve';
        var li = document.createElement('li'); li.className = 'pj-card' + (dd < 0 ? ' feito' : '');
        li.innerHTML = '<p class="pj-quando">' + esc(x.quando) + '</p><h4>' + esc(x.titulo) + '</h4><p class="pj-st">' + s + '</p>' +
          (dd < 0 ? (tem ? '<button type="button" class="btn primario" data-ev="' + x.id + '">Ver como foi</button>' : '<p class="pj-vazio">Fotos e vídeos em breve.</p>') : '');
        ul.appendChild(li);
      });
    }
    monta();
    bt.onclick = function () { monta(); m.hidden = false; pjAberto = true; travaRolagem(); m.scrollTop = 0; document.getElementById('pjFechar').focus(); };
    document.getElementById('pjFechar').onclick = fechaProjeto;
    m.addEventListener('click', function (e) { if (e.target === m) fechaProjeto(); });
    ul.addEventListener('click', function (e) { var b = e.target.closest('button[data-ev]'); if (b) abreComoFoi(b.dataset.ev); });
  })();

  /* --- memória: galeria com filtro e foto ampliada --- */
  var gal = document.getElementById('galeria');
  if (gal) {
    var IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="9" cy="10.5" r="2" fill="currentColor"/><path d="M4 17l5-4.5 4 3 3-2.5 4 3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
    var CORES_FOTO = [['#F28B30', '#06223b'], ['#0069A3', '#FFF6E6'], ['#C8532B', '#FFF6E6'], ['#2E7D4F', '#FFF6E6'], ['#F2B632', '#06223b'], ['#4FB0E8', '#06223b']];
    var itens = FOTOS.length ? FOTOS : [
      { epoca: 'antiga' }, { epoca: 'antiga' }, { epoca: 'antiga' }, { epoca: 'recente' }, { epoca: 'recente' }, { epoca: 'recente' }
    ];
    var filtro = 'todas', abertas = [];
    function desenha() {
      gal.innerHTML = ''; abertas = [];
      var lista = itens;
      if (filtro !== 'todas' && !itens.some(function (x) { return x.epoca === filtro; })) lista = [{ epoca: filtro }, { epoca: filtro }, { epoca: filtro }];
      lista.forEach(function (it, i) {
        if (lista === itens && filtro !== 'todas' && it.epoca !== filtro) return;
        var li = document.createElement('li'), c = CORES_FOTO[i % CORES_FOTO.length];
        if (it.src) {
          li.innerHTML = '<button type="button" class="foto" data-i="' + abertas.length + '"><img loading="lazy" src="' + esc(it.src) + '" alt="' + esc(it.legenda) + '">' + (it.legenda ? '<span class="leg">' + esc(it.legenda) + '</span>' : '') + '</button>';
          abertas.push(it);
        } else {
          li.innerHTML = '<div class="foto vaga" style="--c:' + c[0] + ';--tx:' + c[1] + '">' + IC + '<b>' + (it.epoca === 'antiga' ? 'Foto antiga' : 'Foto recente') + '</b><small>em breve</small></div>';
        }
        gal.appendChild(li);
      });
    }
    gal.addEventListener('click', function (e) { var b = e.target.closest('button.foto'); if (b) abreLista(abertas, +b.dataset.i); });
    document.getElementById('filtroFotos').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      this.querySelectorAll('button').forEach(function (o) { o.classList.toggle('on', o === b); });
      filtro = b.dataset.f; desenha();
    });
    desenha();

    var vd = document.getElementById('videos');
    var vv = VIDEOS.length ? VIDEOS : [{}, {}];
    var PLAY = '<span class="play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4l14 8-14 8z" fill="currentColor"/></svg></span>';
    vv.forEach(function (v) {
      var li = document.createElement('li');
      if (v.arquivo) { li.className = 'video-arq' + (v.larga ? ' video-larga' : ''); var bx = document.createElement('div'); bx.className = 'vid-box'; montaVideo(bx, v); li.appendChild(bx); }
      else if (v.link) li.innerHTML = '<a class="video" target="_blank" rel="noopener" href="' + esc(v.link) + '"' + (v.capa ? ' style="background-image:linear-gradient(transparent 40%,rgba(6,34,59,.8)),url(' + esc(v.capa) + ')"' : '') + '>' + PLAY + '<b>' + esc(v.titulo) + '</b><small>' + esc(v.sub || 'Assistir') + '</small></a>';
      else li.innerHTML = '<div class="video vaga">' + PLAY + '<b>Vídeo em breve</b></div>';
      vd.appendChild(li);
    });
  }

  /* --- transparência: cartões de documentos com filtro --- */
  var docsUl = document.getElementById('docs');
  if (docsUl) {
    var ICD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h7l5 5v13H7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M14 3v5h5M10 13h6M10 17h6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
    var CAT = { rec: ['#0069A3', '#FFF6E6'], inst: ['#F28B30', '#06223b'], cont: ['#2E7D4F', '#FFF6E6'] };
    var publicados = DOCS.filter(function (d) { return d.pdf || d.img; }).length;
    document.getElementById('docConta').textContent = publicados + ' de ' + DOCS.length + ' documentos com arquivo publicado';
    document.getElementById('docBarra').style.width = Math.round(publicados / DOCS.length * 100) + '%';
    function desenhaDocs(f) {
      docsUl.innerHTML = '';
      DOCS.forEach(function (d) {
        if (f !== 'todos' && d.cat !== f) return;
        var c = CAT[d.cat] || CAT.inst, li = document.createElement('li');
        li.innerHTML = '<article class="doc' + (d.pdf || d.img ? '' : ' vaga') + '" style="--c:' + c[0] + ';--tx:' + c[1] + '"><div class="doc-topo"><span class="doc-ico">' + ICD + '</span><span class="doc-ano">' + esc(d.ano) + '</span></div><h3>' + esc(d.t) + '</h3>' + (d.img ? '<button type="button" class="doc-img" data-img="' + d.img + '" aria-label="Ampliar ' + esc(d.t) + '"><img loading="lazy" src="' + d.img + '-mini.jpg" alt="Prévia de ' + esc(d.t) + '"></button>' : '') + '<p>' + esc(d.d) + '</p>' +
          (d.img ? '<button type="button" class="btn primario doc-ver" data-img="' + d.img + '">' + esc(d.botao || 'Ver documento') + '</button>' : d.pdf ? '<a class="btn primario" target="_blank" rel="noopener" href="' + esc(d.pdf) + '">Abrir PDF</a>' : '<span class="btn off">Documento em breve</span>') + '</article>';
        docsUl.appendChild(li);
      });
    }
    docsUl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-img]'); if (!b) return;
      var tit = b.closest('.doc').querySelector('h3').textContent;
      var d = DOCS.filter(function (x) { return x.img === b.dataset.img; })[0];
      var pg = d && d.pags ? d.pags : [b.dataset.img + '.jpg'];
      abreLista(pg.map(function (s, i) { return { src: s, legenda: tit + (pg.length > 1 ? ', página ' + (i + 1) + ' de ' + pg.length : '') }; }), 0);
    });
    document.getElementById('filtroDocs').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      this.querySelectorAll('button').forEach(function (o) { o.classList.toggle('on', o === b); });
      desenhaDocs(b.dataset.f);
    });
    desenhaDocs('todos');
  }

  /* --- apoiadores --- */
  var apUl = document.getElementById('apoiadores');
  if (apUl) {
    APOIO.forEach(function (a) {
      var li = document.createElement('li'), tag = a.site ? 'a' : 'div';
      li.innerHTML = '<' + tag + ' class="apoiador" style="--c:' + (a.cor || '#0069A3') + ';--tx:' + (a.tx || '#FFF6E6') + '"' + (a.site ? ' target="_blank" rel="noopener" href="' + esc(a.site) + '"' : '') + '>' +
        (a.par ? '<span class="par"><img src="' + esc(a.logo) + '" alt="Prefeitura de Floriano"><i aria-hidden="true"></i><b>' + esc(a.nome) + '</b></span>' : a.logo ? '<img' + (a.alto ? ' class="alto"' : a.largo ? ' class="largo"' : '') + ' src="' + esc(a.logo) + '" alt="' + esc(a.nome) + '">' : '<b>' + esc(a.nome) + '</b>') + '<small>' + esc(a.sub) + '</small></' + tag + '>';
      apUl.appendChild(li);
    });
    var v = document.createElement('li');
    v.innerHTML = '<div class="apoiador vaga"><b>Seu nome aqui</b><small>Apoie a cultura de Floriano</small></div>';
    apUl.appendChild(v);
  }
})();

/* Abertura, cabeçalho e movimentos da página. */
(function () {
  'use strict';
  var raiz = document.documentElement, parado = SJ.movimentoReduzido || !window.gsap;

  /* ---------- cabeçalho ---------- */
  var cab = document.querySelector('.cabecalho');
  function aoRolar() { cab.classList.toggle('rolado', scrollY > 24); girar(); }

  /* ---------- a peça que gira: arte na frente, MDF no verso ---------- */
  var palco = document.querySelector('.giro'), peca = document.querySelector('.giro-peca'), manual = false;
  function girar() {
    if (parado || manual || !palco) return;
    var r = palco.getBoundingClientRect(), alt = innerHeight;
    if (r.bottom < 0 || r.top > alt) return;
    var t = (alt * .8 - r.top) / (alt * .55);            /* chega no MDF cru (verso) e vira para a arte */
    t = Math.max(0, Math.min(1, t)); t = t * t * (3 - 2 * t);
    peca.style.setProperty('--giro', (180 - t * 180).toFixed(1) + 'deg');
    palco.classList.toggle('no-verso', t < .5);
  }
  palco.querySelector('button').addEventListener('click', function () {
    manual = true;
    var verso = !palco.classList.contains('no-verso');
    palco.classList.add('manual'); palco.classList.toggle('no-verso', verso);
    peca.style.setProperty('--giro', verso ? '180deg' : '0deg');
  });

  addEventListener('scroll', aoRolar, { passive: true }); addEventListener('resize', girar); aoRolar();

  /* ---------- entradas ---------- */
  function entrarTopo() {
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .from('.topo-cena img', { scale: 1.08, duration: 1.8 }, 0)
      .from('.topo-texto h1 .linha > span', { yPercent: 105, duration: 1.1, stagger: .1 }, .1)
      .from('.topo-texto .sobretitulo, .topo-texto .abre, .topo-texto .grupo-botoes', { opacity: 0, y: 18, duration: .8, stagger: .1, clearProps: 'opacity,transform' }, .45);
  }
  if (!parado) {
    SJ.revelar('.categorias h2, .catalogo > header > *, .celebracoes-texto > *, .celebracoes li, .sobre-texto > :not(.pilares), .pilares li, .convite h2, .convite p, .convite .grupo-botoes');
    SJ.revelar('.rodape-grade > *, .rodape-fim', '.rodape');
  }

  /* ---------- abertura: o carpinteiro é desenhado a traço ---------- */
  var ab = document.getElementById('abertura');
  if (!raiz.classList.contains('com-abertura') || parado) { raiz.classList.remove('com-abertura'); ab.remove(); if (!parado) entrarTopo(); return; }
  var tracos = ab.querySelectorAll('.ab-emblema path'), fim = false;
  tracos.forEach(function (p) { var t = p.getTotalLength(); p.style.strokeDasharray = t; p.style.strokeDashoffset = t; });
  function sair() {
    if (fim) return; fim = true; tl.kill(); entrarTopo();
    gsap.to(ab, { yPercent: -100, duration: .75, ease: 'expo.inOut', onComplete: function () { ab.remove(); raiz.classList.remove('com-abertura'); } });
  }
  var tl = gsap.timeline({ onComplete: sair })
    .to(tracos, { strokeDashoffset: 0, duration: 1.3, stagger: { amount: .35 }, ease: 'power2.inOut' })
    .to(tracos, { fillOpacity: 1, duration: .4 }, '-=.35')
    .from('.ab-nome', { opacity: 0, y: 10, duration: .5, ease: 'power2.out' }, '-=.35')
    .to({}, { duration: .3 });
  ab.addEventListener('click', sair);
  addEventListener('keydown', function k(e) { if (e.key === 'Escape' || e.key === 'Tab') { sair(); removeEventListener('keydown', k); } });
})();

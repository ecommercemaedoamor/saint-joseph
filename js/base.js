/* Utilidades usadas por todos os componentes. */
(function () {
  'use strict';
  var C = SJ.CONFIG;
  var real = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

  SJ.movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  SJ.preco = function (v) { return real.format(v); };
  SJ.precoFinal = function (p) { return SJ.emPromocao(p) ? p.precoPromocional : p.preco; };
  SJ.emPromocao = function (p) { return typeof p.precoPromocional === 'number' && p.precoPromocional < p.preco; };
  SJ.linkWhats = function (texto) { return 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(texto); };
  SJ.categoria = function (id) { return SJ.CATEGORIAS.find(function (c) { return c.id === id; }); };
  SJ.normalizar = function (t) {
    return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
      .replace(/\bn\.?\s?s\.?(?=\s|$)/g, 'nossa senhora').replace(/\bsta\.?(?=\s|$)/g, 'santa').replace(/\bsto\.?(?=\s|$)/g, 'santo')
      .replace(/(\d)\s*x\s*(?=\d)/g, '$1x').replace(/[^a-z0-9]+/g, ' ').trim();
  };

  /* links de contato: <a data-link="whatsapp" data-mensagem="comercial"> */
  document.querySelectorAll('[data-link]').forEach(function (a) {
    var t = a.dataset.link;
    a.href = t === 'whatsapp' ? SJ.linkWhats(C.mensagens[a.dataset.mensagem || 'geral']) : t === 'instagram' ? C.instagram : C.siteMaeDoAmor;
    a.target = '_blank'; a.rel = 'noopener';
  });
  document.querySelectorAll('[data-texto]').forEach(function (e) { e.textContent = C[e.dataset.texto]; });

  /* logos vetoriais: <svg data-marca="emblema"> */
  document.querySelectorAll('svg[data-marca]').forEach(function (s) {
    var m = SJ.MARCAS[s.dataset.marca];
    s.setAttribute('viewBox', '0 0 ' + m.w + ' ' + m.h);
    s.innerHTML = m.paths.map(function (p) { return '<path fill-rule="evenodd" transform="translate(' + p.t[0] + ' ' + p.t[1] + ')" d="' + p.d + '"/>'; }).join('');
  });

  /* Entrada ao rolar, igual em todas as seções. O que aparece junto entra em sequência.
     Com "gatilho", o grupo inteiro entra quando aquele elemento aparece (rodapé). */
  var olho, fila = new Map();
  function entrar(els, ja) {
    gsap.to(els, { opacity: 1, y: 0, duration: ja ? 0 : .8, stagger: ja ? 0 : .07, ease: 'power3.out', overwrite: true, clearProps: 'opacity,transform' });
  }
  SJ.revelar = function (alvo, gatilho) {
    if (SJ.movimentoReduzido || !window.gsap || !('IntersectionObserver' in window)) return;
    var els = typeof alvo === 'string' ? Array.prototype.slice.call(document.querySelectorAll(alvo)) : alvo;
    if (!els.length) return;
    olho = olho || new IntersectionObserver(function (lista) {
      var agora = [], passou = [];
      lista.forEach(function (e) {
        var acima = e.boundingClientRect.bottom < 0;
        if (!e.isIntersecting && !acima) return;
        olho.unobserve(e.target);
        (acima ? passou : agora).push.apply(acima ? passou : agora, fila.get(e.target) || []);
        fila.delete(e.target);
      });
      if (passou.length) entrar(passou, true);
      if (agora.length) entrar(agora);
    }, { rootMargin: '0px 0px -7% 0px' });
    gsap.killTweensOf(els); gsap.set(els, { opacity: 0, y: 32 });
    if (gatilho) { var g = document.querySelector(gatilho); fila.set(g, els); olho.observe(g); }
    else els.forEach(function (el) { olho.unobserve(el); fila.set(el, [el]); olho.observe(el); });
  };
})();

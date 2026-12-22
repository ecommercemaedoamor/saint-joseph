/* Catálogo: busca, filtro, ordenação e "carregar mais". */
(function () {
  'use strict';
  var h = React.createElement, useState = React.useState, useEffect = React.useEffect,
      useLayoutEffect = React.useLayoutEffect, useMemo = React.useMemo, useRef = React.useRef, useCallback = React.useCallback;
  var POR_PAGINA = SJ.CONFIG.porPagina;

  SJ.PRODUTOS.forEach(function (p) {
    p._busca = ' ' + SJ.normalizar([p.nome, p.devocao, SJ.categoria(p.categoria).nome, p.dimensoes, p.id].join(' '));
  });
  var base = SJ.PRODUTOS.slice().sort(function (a, b) { return (b.destaque ? 1 : 0) - (a.destaque ? 1 : 0); });
  var totais = { todos: base.length };
  SJ.CATEGORIAS.forEach(function (c) { if (c.id !== 'todos') totais[c.id] = base.filter(function (p) { return p.categoria === c.id; }).length; });

  var ORDENS = {
    colecao: ['Ordem da coleção', null],
    menor: ['Menor preço', function (a, b) { return SJ.precoFinal(a) - SJ.precoFinal(b); }],
    maior: ['Maior preço', function (a, b) { return SJ.precoFinal(b) - SJ.precoFinal(a); }],
    nome: ['Nome, de A a Z', function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR'); }]
  };
  function categoriaDoEndereco() {
    var c = new URLSearchParams(location.search).get('categoria');
    return SJ.categoria(c) ? c : 'todos';
  }

  function Catalogo() {
    var a = useState(categoriaDoEndereco), cat = a[0], setCat = a[1];
    var b = useState(''), termo = b[0], setTermo = b[1];
    var c = useState('colecao'), ordem = c[0], setOrdem = c[1];
    var d = useState(POR_PAGINA), limite = d[0], setLimite = d[1];
    var e = useState(null), aberta = e[0], setAberta = e[1];
    var grade = useRef(null), mostrados = useRef(0);

    var escolher = useCallback(function (id, rolar) {
      setCat(id); setLimite(POR_PAGINA);
      try { history.replaceState(null, '', id === 'todos' ? location.pathname : '?categoria=' + id); } catch (x) { /* arquivo local */ }
      if (rolar) document.getElementById('produtos').scrollIntoView({ behavior: SJ.movimentoReduzido ? 'auto' : 'smooth' });
    }, []);

    /* links de categoria fora do React (rodapé) */
    useEffect(function () {
      function clique(ev) {
        var l = ev.target.closest && ev.target.closest('a[data-categoria]');
        if (l) { ev.preventDefault(); setTermo(''); escolher(l.dataset.categoria, true); }
      }
      document.addEventListener('click', clique);
      return function () { document.removeEventListener('click', clique); };
    }, []);

    var lista = useMemo(function () {
      var palavras = SJ.normalizar(termo).split(' ').filter(Boolean);
      var r = base.filter(function (p) {
        return (cat === 'todos' || p.categoria === cat) && palavras.every(function (w) { return p._busca.indexOf(' ' + w) > -1; });
      });
      if (ORDENS[ordem][1]) r.sort(ORDENS[ordem][1]);
      return r;
    }, [cat, termo, ordem]);

    useLayoutEffect(function () { SJ.revelar('.card-categoria, .barra-catalogo, .contagem'); }, []);

    /* só os cartões novos entram em cena; na troca de filtro, todos */
    var chave = cat + '|' + termo + '|' + ordem, chaveAnterior = useRef(chave);
    useLayoutEffect(function () {
      var cartoes = Array.prototype.slice.call(grade.current.querySelectorAll('.cartao'));
      var trocou = chaveAnterior.current !== chave;
      var novos = trocou ? cartoes : cartoes.slice(mostrados.current);
      chaveAnterior.current = chave; mostrados.current = cartoes.length;
      if (!window.gsap || SJ.movimentoReduzido || !novos.length) return;
      SJ.revelar(novos);
    }, [chave, limite]);

    function mais() {
      var i = limite; setLimite(i + POR_PAGINA);
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        var n = grade.current.querySelectorAll('.cartao-foto')[i]; if (n) n.focus({ preventScroll: true });
      }); });
    }

    var visiveis = lista.slice(0, limite);
    var nomeCat = SJ.categoria(cat).nome;
    return h(React.Fragment, null,
      ReactDOM.createPortal(h(SJ.Categorias, { ativa: cat, totais: totais, escolher: escolher }), document.getElementById('categorias-app')),
      h('div', { className: 'barra-catalogo' },
        h('label', { className: 'campo busca' }, h('span', null, 'Buscar'),
          h('input', { type: 'search', value: termo, placeholder: 'Santo, devoção ou peça', onChange: function (ev) { setTermo(ev.target.value); setLimite(POR_PAGINA); } })),
        h('label', { className: 'campo' }, h('span', null, 'Categoria'),
          h('select', { value: cat, onChange: function (ev) { escolher(ev.target.value); } }, SJ.CATEGORIAS.map(function (k) { return h('option', { key: k.id, value: k.id }, k.nome); }))),
        h('label', { className: 'campo' }, h('span', null, 'Ordenar'),
          h('select', { value: ordem, onChange: function (ev) { setOrdem(ev.target.value); setLimite(POR_PAGINA); } }, Object.keys(ORDENS).map(function (k) { return h('option', { key: k, value: k }, ORDENS[k][0]); })))),
      h('p', { className: 'contagem', 'aria-live': 'polite' }, h('b', null, nomeCat), ' ', lista.length + (lista.length === 1 ? ' peça' : ' peças') + (termo.trim() ? ' para “' + termo.trim() + '”' : '')),
      h('div', { ref: grade, className: 'grade' }, visiveis.map(function (p) { return h(SJ.Cartao, { key: p.id, produto: p, abrir: setAberta }); })),
      !lista.length && h('div', { className: 'vazio' },
        h('h3', null, 'Nenhuma peça encontrada'),
        h('p', null, cat === 'todos' ? 'Tente só o nome do santo, como “Bento” ou “Fátima”, ou pergunte à nossa equipe.' : 'Tente outro nome ou procure em todas as categorias.'),
        h('div', { className: 'grupo-botoes' },
          h('button', { type: 'button', className: 'botao cheio', onClick: function () { if (cat === 'todos') setTermo(''); else escolher('todos'); } }, cat === 'todos' ? 'Limpar busca' : 'Buscar em todas'),
          h('a', { className: 'botao linha', target: '_blank', rel: 'noopener', href: SJ.linkWhats('Olá! Vim pela página da Saint Joseph e procuro uma peça: ' + termo.trim()) }, 'Perguntar no WhatsApp'))),
      lista.length > limite && h('div', { className: 'mais' },
        h('p', null, 'Você viu ' + visiveis.length + ' de ' + lista.length + ' peças'),
        h('button', { type: 'button', className: 'botao cheio', onClick: mais }, 'Carregar mais')),
      h(SJ.Ficha, { produto: aberta ? SJ.PRODUTOS.find(function (p) { return p.id === aberta; }) : null, fechar: function () { setAberta(null); } }));
  }
  ReactDOM.createRoot(document.getElementById('catalogo-app')).render(h(Catalogo));
})();

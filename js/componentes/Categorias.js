/* Cards de categoria: um toque filtra o catálogo. O card escolhido fica escuro. */
(function () {
  'use strict';
  var h = React.createElement;
  SJ.Categorias = function (props) {
    return h('div', { className: 'cards-categoria', role: 'group', 'aria-label': 'Categorias' },
      SJ.CATEGORIAS.map(function (c) {
        return h('button', {
          key: c.id, type: 'button', className: 'card-categoria' + (c.id === 'todos' ? ' largo' : ''),
          'aria-pressed': props.ativa === c.id, 'data-categoria': c.id,
          onClick: function () { props.escolher(c.id, true); }
        },
          h('span', { className: 'card-foto' }, (c.imagens || [c.imagem]).map(function (src) {
            return h('img', { key: src, src: 'imagens/categorias/' + src, alt: '', loading: 'lazy', decoding: 'async' });
          })),
          h('span', { className: 'card-nome' }, c.nome),
          h('span', { className: 'card-total' }, props.totais[c.id] + (props.totais[c.id] === 1 ? ' peça' : ' peças')));
      }));
  };
})();

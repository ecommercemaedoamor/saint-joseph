/* Cartão de produto. No computador, passar o mouse mostra a segunda foto (lado ou verso). */
(function () {
  'use strict';
  var h = React.createElement, useState = React.useState;

  SJ.Preco = function (props) {
    var p = props.produto;
    return h('p', { className: 'preco' },
      SJ.emPromocao(p) && h('s', null, h('span', { className: 'so-leitor' }, 'De '), SJ.preco(p.preco)),
      h('strong', null, SJ.emPromocao(p) && h('span', { className: 'so-leitor' }, 'por '), SJ.preco(SJ.precoFinal(p))));
  };

  SJ.Foto = function (props) {
    var p = props.produto, i = props.indice || 0;
    if (!p.imagens[i]) return h('span', { className: 'sem-foto' }, 'Foto em breve');
    return h('img', {
      src: (props.grande ? SJ.CONFIG.pastaFotosGrandes : SJ.CONFIG.pastaFotos) + p.imagens[i],
      alt: props.alt || '', width: props.grande ? 900 : 460, height: props.grande ? 900 : 460,
      loading: props.grande ? 'eager' : 'lazy', decoding: 'async', className: props.className,
      onLoad: function (e) { e.target.classList.add('pronta'); }
    });
  };

  SJ.Cartao = React.memo(function (props) {
    var p = props.produto;
    var v = useState(false), querVerso = v[0], setQuerVerso = v[1];
    return h('article', { className: 'cartao' + (p.disponivel ? '' : ' esgotado') },
      h('button', {
        type: 'button', className: 'cartao-foto', 'aria-label': 'Ver detalhes de ' + p.nome,
        onClick: function () { props.abrir(p.id); },
        onPointerEnter: function (e) { if (e.pointerType === 'mouse') setQuerVerso(true); }
      },
        h(SJ.Foto, { produto: p, className: 'frente' }),
        p.imagens[1] && querVerso && h(SJ.Foto, { produto: p, indice: 1, className: 'verso' }),
        SJ.emPromocao(p) ? h('span', { className: 'selo promo' }, 'Promoção') : p.lancamento ? h('span', { className: 'selo' }, 'Lançamento') : null),
      h('div', { className: 'cartao-texto' },
        h('p', { className: 'cartao-categoria' }, SJ.categoria(p.categoria).singular),
        h('h3', null, p.nome),
        h('p', { className: 'cartao-medida' }, p.dimensoes || '\u00a0'),
        h(SJ.Preco, { produto: p }),
        h('div', { className: 'cartao-acoes' },
          p.disponivel
            ? h('a', { className: 'botao cheio', href: p.linkCompra, target: '_blank', rel: 'noopener', 'aria-label': 'Comprar ' + p.nome + ' no site da Mãe do Amor' }, 'Comprar')
            : h('span', { className: 'aviso-esgotado' }, 'Esgotado'),
          h('button', { type: 'button', className: 'botao simples', onClick: function () { props.abrir(p.id); } }, 'Detalhes'))));
  });
})();

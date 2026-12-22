/* Janela de detalhes da peça. */
(function () {
  'use strict';
  var h = React.createElement, useState = React.useState, useEffect = React.useEffect, useRef = React.useRef;
  SJ.Ficha = function (props) {
    var p = props.produto, ref = useRef(null);
    var f = useState(0), foto = f[0], setFoto = f[1];
    useEffect(function () {
      var d = ref.current;
      if (p && !d.open) {
        d.showModal(); document.documentElement.classList.add('com-ficha');
        /* animação nativa: o GSAP tira o <dialog> da página por um instante e ele deixa de ser modal */
        if (d.animate && !SJ.movimentoReduzido) d.animate([{ transform: 'translateY(36px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.16, 1, .3, 1)' });
      }
      if (!p && d.open) d.close();
      setFoto(0);
    }, [p && p.id]);
    function aoFechar() { document.documentElement.classList.remove('com-ficha'); props.fechar(); }
    return h('dialog', {
      ref: ref, className: 'ficha', 'aria-label': p ? p.nome : 'Detalhes da peça', onClose: aoFechar,
      onClick: function (e) { if (e.target === ref.current) ref.current.close(); }
    }, p && h('div', { className: 'ficha-corpo' },
      h('button', { type: 'button', className: 'ficha-fechar', onClick: function () { ref.current.close(); } }, 'Fechar'),
      h('div', { className: 'ficha-fotos' },
        h('div', { className: 'ficha-foto' }, h(SJ.Foto, { key: p.id + foto, produto: p, indice: foto, grande: true, alt: p.nome })),
        p.imagens.length > 1 && h('div', { className: 'ficha-miniaturas' }, p.imagens.map(function (src, i) {
          return h('button', { key: src, type: 'button', 'aria-label': 'Foto ' + (i + 1), 'aria-current': i === foto, onClick: function () { setFoto(i); } },
            h('img', { src: SJ.CONFIG.pastaFotos + src, alt: '', width: 72, height: 72 }));
        }))),
      h('div', { className: 'ficha-texto' },
        h('p', { className: 'cartao-categoria' }, SJ.categoria(p.categoria).singular),
        h('h2', null, p.nome),
        h(SJ.Preco, { produto: p }),
        p.descricao && h('p', { className: 'ficha-descricao' }, p.descricao),
        h('dl', null,
          p.dimensoes && h('div', null, h('dt', null, 'Medidas'), h('dd', null, p.dimensoes)),
          p.devocao && h('div', null, h('dt', null, 'Tema'), h('dd', null, p.devocao)),
          h('div', null, h('dt', null, 'Código'), h('dd', null, p.id))),
        h('div', { className: 'ficha-acoes' },
          p.disponivel ? h('a', { className: 'botao cheio', href: p.linkCompra, target: '_blank', rel: 'noopener' }, 'Comprar no site') : h('span', { className: 'aviso-esgotado' }, 'Esgotado no momento'),
          h('a', { className: 'botao linha', target: '_blank', rel: 'noopener', href: SJ.linkWhats('Olá! Vim pela página da Saint Joseph e quero saber mais sobre: ' + p.nome + ' (cód. ' + p.id + '). ' + p.linkCompra) }, 'Perguntar no WhatsApp')),
        p.disponivel && h('p', { className: 'ficha-nota' }, 'A compra é finalizada na loja Mãe do Amor.'))));
  };
})();

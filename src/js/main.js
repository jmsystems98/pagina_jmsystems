/* JMSYSTEMS – interacciones. El sitio funciona completo sin JavaScript; esto solo mejora la experiencia. */
(function () {
  'use strict';
  var WA = '573105996075';

  /* Menú móvil */
  var burger = document.querySelector('.burger');
  var nav = document.getElementById('nav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    });
  }

  /* Formulario "Cotiza en un minuto" → WhatsApp */
  var form = document.getElementById('ticket');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = form.querySelector('.ticket-err');
      var ok = true;
      form.querySelectorAll('[required]').forEach(function (f) {
        var bad = !f.value.trim();
        f.classList.toggle('is-invalid', bad);
        if (bad) ok = false;
      });
      if (err) err.hidden = ok;
      if (!ok) return;
      var d = new FormData(form);
      var text = 'Hola JMSYSTEMS, soy ' + d.get('nombre').trim() + '.\n' +
        'Necesito: ' + d.get('tipo') + '\n' +
        'Zona: ' + d.get('zona') + '\n' +
        'Detalle: ' + d.get('detalle').trim();
      window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
    });
  }

  /* Galería de fotos del producto (deslizar o usar flechas) */
  document.querySelectorAll('[data-gallery]').forEach(function (g) {
    var track = g.querySelector('.gtrack');
    var slides = track.children;
    if (slides.length < 2) return;
    var prev = g.querySelector('.prev');
    var next = g.querySelector('.next');
    var dots = g.querySelectorAll('.gdots i');
    var count = g.querySelector('.gcount');
    if (prev) prev.hidden = false;
    if (next) next.hidden = false;
    var index = function () { return Math.round(track.scrollLeft / track.clientWidth); };
    var update = function () {
      var i = Math.max(0, Math.min(slides.length - 1, index()));
      dots.forEach(function (d, n) { d.classList.toggle('on', n === i); });
      if (count) count.textContent = (i + 1) + ' / ' + slides.length;
      if (prev) prev.disabled = i === 0;
      if (next) next.disabled = i === slides.length - 1;
    };
    var go = function (n) { track.scrollTo({ left: n * track.clientWidth, behavior: 'smooth' }); };
    if (prev) prev.addEventListener('click', function () { go(index() - 1); });
    if (next) next.addEventListener('click', function () { go(index() + 1); });
    track.addEventListener('scroll', function () { window.requestAnimationFrame(update); }, { passive: true });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(index() + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(index() - 1); }
    });
    update();
  });

  /* Compartir: menú nativo del celular si existe; si no, un menú con WhatsApp, Facebook, correo y copiar enlace */
  var closePop = function () {
    document.querySelectorAll('.share-pop').forEach(function (p) { p.remove(); });
  };
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.share-wrap')) closePop();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePop(); });

  document.querySelectorAll('[data-share]').forEach(function (btn) {
    btn.hidden = false;
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var title = btn.dataset.title;
      var url = btn.dataset.url;
      var text = title + ' – JMSYSTEMS';
      if (navigator.share) {
        navigator.share({ title: title, text: text, url: url }).catch(function () {});
        return;
      }
      var wrap = btn.closest('.share-wrap');
      var open = wrap.querySelector('.share-pop');
      closePop();
      if (open) return;
      var pop = document.createElement('div');
      pop.className = 'share-pop';
      pop.setAttribute('role', 'menu');
      var enc = encodeURIComponent;
      var links = [
        ['WhatsApp', 'https://wa.me/?text=' + enc(text + '\n' + url)],
        ['Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + enc(url)],
        ['Correo', 'mailto:?subject=' + enc(text) + '&body=' + enc(url)]
      ];
      links.forEach(function (l) {
        var a = document.createElement('a');
        a.textContent = l[0];
        a.href = l[1];
        a.setAttribute('role', 'menuitem');
        if (l[1].indexOf('http') === 0) { a.target = '_blank'; a.rel = 'noopener'; }
        pop.appendChild(a);
      });
      var copy = document.createElement('button');
      copy.type = 'button';
      copy.textContent = 'Copiar enlace';
      copy.addEventListener('click', function () {
        var done = function () { copy.textContent = '¡Enlace copiado!'; setTimeout(closePop, 1200); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(done, function () { window.prompt('Copia este enlace:', url); });
        } else {
          window.prompt('Copia este enlace:', url);
        }
      });
      pop.appendChild(copy);
      wrap.appendChild(pop);
    });
  });

  /* Si abren un enlace compartido (#producto), lleva a esa tarjeta y la resalta */
  var focusHash = function () {
    if (!location.hash || location.hash.length < 2) return;
    var el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!el || !el.classList.contains('pcard')) return;
    el.scrollIntoView({ block: 'center' });
    el.classList.add('flash');
    setTimeout(function () { el.classList.remove('flash'); }, 3500);
  };
  window.addEventListener('load', focusHash);
  window.addEventListener('hashchange', focusHash);

  /* Catálogo: búsqueda, filtro y orden (sin cambiar la URL) */
  var grid = document.querySelector('[data-grid]');
  if (grid) {
    var toolbar = document.querySelector('[data-toolbar]');
    var q = document.querySelector('[data-q]');
    var sort = document.querySelector('[data-sort]');
    var count = document.querySelector('[data-count]');
    var empty = document.querySelector('[data-empty]');
    var cards = Array.prototype.slice.call(grid.children);
    cards.forEach(function (c, i) { c.dataset.i = i; });
    var tag = '';
    if (toolbar) toolbar.hidden = false;

    var render = function () {
      var term = (q && q.value || '').trim().toLowerCase();
      var order = cards.slice();
      var mode = sort ? sort.value : '';
      if (mode === 'asc') order.sort(function (a, b) { return a.dataset.price - b.dataset.price; });
      else if (mode === 'desc') order.sort(function (a, b) { return b.dataset.price - a.dataset.price; });
      else if (mode === 'name') order.sort(function (a, b) { return a.dataset.name.localeCompare(b.dataset.name, 'es'); });
      else order.sort(function (a, b) { return a.dataset.i - b.dataset.i; });
      var shown = 0;
      order.forEach(function (c) {
        var match = (!tag || c.dataset.tag === tag) && (!term || c.dataset.name.indexOf(term) > -1);
        c.hidden = !match;
        if (match) shown++;
        grid.appendChild(c);
      });
      if (count) count.textContent = shown;
      if (empty) empty.hidden = shown !== 0;
    };
    if (q) q.addEventListener('input', render);
    if (sort) sort.addEventListener('change', render);
    document.querySelectorAll('button[data-tag]').forEach(function (b) {
      b.addEventListener('click', function () {
        tag = b.dataset.tag;
        document.querySelectorAll('button[data-tag]').forEach(function (x) { x.classList.toggle('on', x === b); });
        render();
      });
    });
  }
})();

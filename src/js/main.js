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
      var fields = form.querySelectorAll('[required]');
      var ok = true;
      fields.forEach(function (f) {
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
    document.querySelectorAll('[data-tag]').forEach(function (b) {
      if (b.tagName !== 'BUTTON') return;
      b.addEventListener('click', function () {
        tag = b.dataset.tag;
        document.querySelectorAll('button[data-tag]').forEach(function (x) { x.classList.toggle('on', x === b); });
        render();
      });
    });
  }
})();

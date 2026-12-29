/* JMSYSTEMS – generador de sitio estático (sin dependencias).
   Uso: node build.js   →  genera la carpeta /dist
   Edita los datos en /data y las guías en /content/blog. */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');
const readJSON = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'));

const site = readJSON('site.json');
const SV = readJSON('services.json');
const groups = SV.groups;
const services = SV.items;
// Los archivos editables desde el panel guardan su lista dentro de { "items": [...] }
const readList = (f) => { const d = readJSON(f); return Array.isArray(d) ? d : d.items || []; };
const products = readList('products.json');
const categories = readList('categories.json');
const zones = readList('zones.json');
const trabajos = readList('trabajos.json');
const testimonios = readList('testimonios.json');

/* ---------- utilidades ---------- */
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const money = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const abs = (p) => (p.startsWith('http') ? p : site.url + p);
const wa = (text) => `https://wa.me/${site.wa}?text=${encodeURIComponent(text)}`;
const slugify = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const ld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;
const fmtDate = (d) => new Date(d + 'T12:00:00').toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' });
const fileHash = (f) => crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0, 8);

const svcBySlug = Object.fromEntries(services.map((s) => [s.slug, s]));
const catBySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));
const prodsOf = (slug) => products.filter((p) => p.cat === slug);

const ICONS = {
  wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
  network: '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>',
  camera: '<path d="M3 8h3l2-3h8l2 3h3v11H3z"/><circle cx="12" cy="13" r="3.5"/>',
  bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  laptop: '<rect x="5" y="5" width="14" height="10" rx="1"/><path d="M2 19h20"/>',
  keyboard: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
  mouse: '<rect x="7" y="3" width="10" height="18" rx="5"/><path d="M12 3v6"/>',
  combo: '<rect x="2" y="12" width="13" height="7" rx="1.5"/><rect x="17" y="8" width="5" height="11" rx="2.5"/><path d="M5 15h.01M8 15h.01M11 15h.01"/>',
  fan: '<circle cx="12" cy="12" r="2"/><path d="M12 10c0-4 1-6 3-6s2 3-1 5M14 12c4 0 6 1 6 3s-3 2-5-1M12 14c0 4-1 6-3 6s-2-3 1-5M10 12c-4 0-6-1-6-3s3-2 5 1"/>',
  whatsapp: '<path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z"/><path d="M8.5 8.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-2-1-.8.8a4 4 0 0 1-1.6-1.6l.8-.8-1-2z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pin: '<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  truck: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
  share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
  prev: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
};
const icon = (n, cls = '') =>
  `<svg class="ic ${cls}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;

/* ---------- markdown mínimo para el blog ---------- */
function inline(t) {
  return esc(t)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/(^|[\s(])_(.+?)_(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (m, a, h) => `<a href="${h}">${a}</a>`);
}
function md(src) {
  const lines = src.replace(/\r/g, '').split('\n');
  let out = '', list = null, para = [];
  const flushP = () => { if (para.length) { out += `<p>${inline(para.join(' '))}</p>\n`; para = []; } };
  const flushL = () => { if (list) { out += `</${list}>\n`; list = null; } };
  for (const raw of lines) {
    const l = raw.trimEnd();
    let m;
    if (!l.trim()) { flushP(); flushL(); continue; }
    if ((m = l.match(/^(#{2,3})\s+(.*)/))) { flushP(); flushL(); out += `<h${m[1].length}>${inline(m[2])}</h${m[1].length}>\n`; continue; }
    if ((m = l.match(/^[-*]\s+(.*)/))) { flushP(); if (list !== 'ul') { flushL(); out += '<ul>'; list = 'ul'; } out += `<li>${inline(m[1])}</li>`; continue; }
    if ((m = l.match(/^\d+\.\s+(.*)/))) { flushP(); if (list !== 'ol') { flushL(); out += '<ol>'; list = 'ol'; } out += `<li>${inline(m[1])}</li>`; continue; }
    flushL(); para.push(l.trim());
  }
  flushP(); flushL();
  return out;
}
/* Encabezado tipo YAML simple: clave: valor, con comillas y líneas continuadas (como las escribe el panel). */
function parseFrontMatter(src) {
  const meta = {};
  let key = null;
  const unquote = (v) => {
    v = v.trim();
    if (v.startsWith('"') && v.endsWith('"') && v.length > 1) { try { return JSON.parse(v); } catch { return v.slice(1, -1); } }
    if (v.startsWith("'") && v.endsWith("'") && v.length > 1) return v.slice(1, -1).replace(/''/g, "'");
    return v;
  };
  const raw = {};
  for (const ln of src.split('\n')) {
    if (/^\s+\S/.test(ln) && key) { raw[key] += ' ' + ln.trim(); continue; }
    const i = ln.indexOf(':');
    if (i > 0) { key = ln.slice(0, i).trim(); raw[key] = ln.slice(i + 1).trim(); }
  }
  for (const k of Object.keys(raw)) meta[k] = unquote(raw[k].replace(/^[>|][+-]?\s*/, ''));
  return meta;
}
function loadPosts() {
  const dir = path.join(ROOT, 'content', 'blog');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => {
    const raw = fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r/g, '');
    const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (!m) throw new Error(`Falta el encabezado (---) en ${f}`);
    const meta = parseFrontMatter(m[1]);
    ['title', 'date', 'description'].forEach((k) => { if (!meta[k]) throw new Error(`Falta "${k}" en ${f}`); });
    const body = m[2].trim();
    return { slug: f.replace(/\.md$/, ''), ...meta, html: md(body), words: body.split(/\s+/).length };
  }).sort((a, b) => b.date.localeCompare(a.date));
}
const posts = loadPosts();

/* ---------- salida y sitemap ---------- */
const pages = []; // páginas indexables para el sitemap
function emit(urlPath, html, { index = true, lastmod = site.updated } = {}) {
  const file = urlPath === '/' ? 'index.html' : path.join(urlPath.replace(/^\//, ''), 'index.html');
  const full = path.join(DIST, file);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html);
  if (index) pages.push({ loc: abs(urlPath), lastmod });
}

/* ---------- piezas de plantilla ---------- */
const BUSINESS_ID = site.url + '/#negocio';
const businessLD = () => ({
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  '@id': BUSINESS_ID,
  name: site.name,
  url: site.url + '/',
  image: abs(site.logo),
  logo: abs(site.logo),
  telephone: site.phone,
  description: 'Soporte técnico, mantenimiento de computadores, redes, cámaras de seguridad y venta de computadores y accesorios en Medellín, Valle de Aburrá y Oriente antioqueño.',
  priceRange: '$$',
  address: { '@type': 'PostalAddress', addressLocality: site.city, addressRegion: site.region, addressCountry: site.country },
  areaServed: [
    { '@type': 'City', name: 'Medellín' },
    { '@type': 'AdministrativeArea', name: 'Valle de Aburrá' },
    { '@type': 'AdministrativeArea', name: 'Oriente antioqueño' },
  ],
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:00', closes: '17:00' }],
  ...(site.social && site.social.length ? { sameAs: site.social.map((s) => s.url) } : {}),
});
const crumbsLD = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c[0], item: abs(c[1]) })),
});
const faqLD = (faq) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});
const crumbsHTML = (items) =>
  `<nav class="crumbs" aria-label="Ruta de navegación"><ol>${items
    .map((c, i) => (i === items.length - 1 ? `<li aria-current="page">${esc(c[0])}</li>` : `<li><a href="${c[1]}">${esc(c[0])}</a></li>`))
    .join('')}</ol></nav>`;
const faqHTML = (faq, title = 'Preguntas frecuentes') =>
  faq && faq.length
    ? `<section class="section" aria-labelledby="faq-h"><div class="container narrow"><h2 id="faq-h">${esc(title)}</h2><div class="faq">${faq
        .map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`)
        .join('')}</div></div></section>`
    : '';
const waBtn = (label, text, cls = '') =>
  `<a class="btn btn-wa ${cls}" href="${wa(text)}" target="_blank" rel="noopener">${icon('whatsapp')}<span>${esc(label)}</span></a>`;
const ctaBand = (title, text = 'Hola JMSYSTEMS, quiero más información.') =>
  `<section class="cta-band"><div class="container cta-inner"><h2>${esc(title)}</h2>${waBtn('Escribir por WhatsApp', text, 'btn-lg')}</div></section>`;

/* Botón "Compartir": el JS lo muestra (usa el menú nativo del celular o un menú propio). */
const shareBtn = (title, urlPath, cls = 'btn-ghost') =>
  `<span class="share-wrap"><button type="button" class="btn ${cls}" data-share data-title="${esc(title)}" data-url="${esc(abs(urlPath))}" hidden>${icon('share')}<span>Compartir</span></button></span>`;

const productImages = (p) => [...new Set([p.img, ...(p.gallery || [])].filter(Boolean))];
const productId = (p) => slugify(p.name);

function productCard(p) {
  const pagePath = `/catalogo/${p.cat}/`; // el enlace para compartir apunta a la tarjeta dentro de su categoría
  const price = `$ ${money(p.price)}`;
  const specs = p.specs && p.specs.length ? `<ul class="chips">${p.specs.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>` : '';
  const imgs = productImages(p);
  const slides = imgs.length
    ? imgs.map((src, i) => `<div class="gslide"><img src="${esc(src)}" alt="${esc(p.name)}${imgs.length > 1 ? ` – foto ${i + 1} de ${imgs.length}` : ''}" loading="lazy" decoding="async" width="400" height="400"></div>`).join('')
    : `<div class="gslide"><span class="pimg-empty">${icon(catBySlug[p.cat].icon, 'ic-xl')}</span></div>`;
  const nav = imgs.length > 1
    ? `<button type="button" class="gnav prev" aria-label="Foto anterior" hidden>${icon('prev')}</button><button type="button" class="gnav next" aria-label="Foto siguiente" hidden>${icon('next')}</button><span class="gcount" aria-hidden="true">1 / ${imgs.length}</span><div class="gdots" aria-hidden="true">${imgs.map((_, i) => `<i${i === 0 ? ' class="on"' : ''}></i>`).join('')}</div>`
    : '';
  const id = productId(p);
  return `<article class="pcard" id="${id}" data-name="${esc(p.name.toLowerCase())}" data-tag="${esc(p.tag || '')}" data-price="${p.price}">
<div class="gallery" data-gallery><div class="gtrack" tabindex="0" role="group" aria-label="Fotos de ${esc(p.name)}">${slides}</div>${nav}</div>
<div class="pbody"><h3>${esc(p.name)}</h3>${specs}<p class="pdesc">${esc(p.desc)}</p>
<div class="pfoot"><strong class="price">${price}</strong><div class="pact">${shareBtn(p.name, `${pagePath}#${id}`, 'btn-line btn-sm')}<a class="btn btn-wa btn-sm" href="${wa(`Hola JMSYSTEMS, quiero cotizar: ${p.name} (${price})`)}" target="_blank" rel="noopener" aria-label="Cotizar ${esc(p.name)} por WhatsApp">${icon('whatsapp')}<span>Cotizar</span></a></div></div></div></article>`;
}

function svcLink(s) { return `<li><a href="/servicios/${s.slug}/">${esc(s.name)}</a></li>`; }

function header() {
  const svcMenu = groups
    .map((g) => `<div><p class="sub-h">${esc(g.name)}</p><ul>${services.filter((s) => s.group === g.id).map(svcLink).join('')}</ul></div>`)
    .join('');
  const catMenu = `<div><p class="sub-h">Tienda</p><ul>${categories.map((c) => `<li><a href="/catalogo/${c.slug}/">${esc(c.name)}</a></li>`).join('')}</ul></div>`;
  const zoneMenu = `<div><p class="sub-h">Dónde atendemos</p><ul>${zones.map((z) => `<li><a href="/zonas/${z.slug}/">${esc(z.name)}</a></li>`).join('')}</ul></div>`;
  return `<a class="skip" href="#contenido">Saltar al contenido</a>
<header class="hdr"><div class="container hdr-in">
<a class="brand" href="/" aria-label="${esc(site.name)} – inicio"><img src="${site.logo}" alt="Logo ${esc(site.name)}" width="160" height="44"></a>
<button class="burger" type="button" aria-expanded="false" aria-controls="nav" aria-label="Abrir menú">${icon('menu')}</button>
<nav id="nav" class="nav" aria-label="Principal"><ul>
<li class="has-sub"><a href="/servicios/">Servicios</a><div class="sub sub-wide">${svcMenu}</div></li>
<li class="has-sub"><a href="/catalogo/">Catálogo</a><div class="sub">${catMenu}</div></li>
<li class="has-sub"><a href="/zonas/medellin/">Zonas</a><div class="sub">${zoneMenu}</div></li>
${posts.length ? '<li><a href="/blog/">Guías</a></li>' : ''}
<li><a href="/nosotros/">Nosotros</a></li>
<li><a href="/contacto/">Contacto</a></li>
</ul>
<a class="btn btn-wa btn-sm nav-cta" href="${wa('Hola JMSYSTEMS, quiero más información.')}" target="_blank" rel="noopener">${icon('whatsapp')}<span>Escríbenos</span></a>
</nav></div></header>`;
}

function footer() {
  return `<footer class="ftr"><div class="container">
<div class="ftr-top">
<div class="ftr-brand"><a href="/"><img src="${site.logo}" alt="Logo ${esc(site.name)}" width="160" height="44" loading="lazy"></a>
<p>${esc(site.tagline)} Soporte técnico en Medellín, Valle de Aburrá y Oriente antioqueño. Venta de computadores y accesorios con envíos a toda Colombia.</p>
<p class="ftr-contact"><strong>${esc(site.phoneDisplay)}</strong><br>${esc(site.city)}, ${esc(site.region)}<br>${esc(site.hours)}</p></div>
<div class="ftr-cols">
${groups.map((g) => `<div><h3>${esc(g.name)}</h3><ul>${services.filter((s) => s.group === g.id).map(svcLink).join('')}</ul></div>`).join('')}
<div><h3>Catálogo</h3><ul><li><a href="/catalogo/">Todo el catálogo</a></li>${categories.map((c) => `<li><a href="/catalogo/${c.slug}/">${esc(c.name)}</a></li>`).join('')}</ul>
<h3>Zonas</h3><ul>${zones.map((z) => `<li><a href="/zonas/${z.slug}/">${esc(z.name)}</a></li>`).join('')}</ul>
<h3>Empresa</h3><ul><li><a href="/nosotros/">Nosotros</a></li><li><a href="/contacto/">Contacto</a></li>${posts.length ? '<li><a href="/blog/">Guías y consejos</a></li>' : ''}${trabajos.length ? '<li><a href="/trabajos/">Trabajos realizados</a></li>' : ''}<li><a href="/servicios/">Todos los servicios</a></li></ul></div>
</div></div>
<p class="ftr-bot">© ${new Date().getFullYear()} ${esc(site.name)}. Todos los derechos reservados. Los precios son de referencia y pueden variar según disponibilidad.</p>
</div></footer>
<a class="wa-float" href="${wa('Hola JMSYSTEMS, quiero más información.')}" target="_blank" rel="noopener" aria-label="Escribir por WhatsApp">${icon('whatsapp', 'ic-lg')}</a>`;
}

const ASSET_V = {
  css: fileHash(path.join(ROOT, 'src/css/styles.css')),
  js: fileHash(path.join(ROOT, 'src/js/main.js')),
};

function layout({ path: p, title, desc, ogImage, ld: lds = [], body, noindex = false, type = 'website', extraHead = '' }) {
  const canonical = abs(p);
  const img = abs(ogImage || site.logo);
  return `<!doctype html>
<html lang="es-CO">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}">
<meta name="theme-color" content="#0A1A3F">
${site.googleVerification ? `<meta name="google-site-verification" content="${esc(site.googleVerification)}">` : ''}
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:locale" content="es_CO">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${img}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${site.logo}" type="image/png">
<link rel="apple-touch-icon" href="${site.logo}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Instrument+Sans:wght@400;500;600&display=swap">
<link rel="stylesheet" href="/css/styles.css?v=${ASSET_V.css}">
${extraHead}
${lds.map(ld).join('\n')}
</head>
<body>
${header()}
<main id="contenido">
${body}
</main>
${footer()}
<script src="/js/main.js?v=${ASSET_V.js}" defer></script>
</body>
</html>
`;
}

/* ---------- páginas ---------- */
function hero({ crumbs, kicker, h1, lead, ctas = '', aside = '' }) {
  return `<section class="page-hero"><div class="container">${crumbs ? crumbsHTML(crumbs) : ''}
<div class="ph-grid"><div>${kicker ? `<p class="kicker">${esc(kicker)}</p>` : ''}<h1>${esc(h1)}</h1><p class="lead">${esc(lead)}</p>${ctas ? `<div class="btn-row">${ctas}</div>` : ''}</div>${aside}</div></div></section>`;
}

/* Home */
function buildHome() {
  const featured = products.filter((p) => p.featured);
  const ticket = `<form class="ticket" id="ticket" action="${wa('Hola JMSYSTEMS')}" method="get" novalidate>
<div class="ticket-head"><p class="ticket-title">Cotiza en un minuto</p><p class="ticket-sub">Te llega todo armado a nuestro WhatsApp.</p></div>
<label>¿Qué necesitas?<select name="tipo" required><option value="">Elige una opción</option><option value="Un servicio técnico">Un servicio técnico</option><option value="Comprar un producto">Comprar un producto</option></select></label>
<label>Tu zona<select name="zona" required><option value="">Elige tu zona</option><option>Medellín</option><option>Valle de Aburrá</option><option>Oriente antioqueño</option><option>Otra zona de Colombia</option></select></label>
<label>Tu nombre<input type="text" name="nombre" autocomplete="name" required></label>
<label>Cuéntanos qué pasa o qué buscas<textarea name="detalle" rows="3" required></textarea></label>
<button class="btn btn-wa btn-lg" type="submit">${icon('whatsapp')}<span>Enviar por WhatsApp</span></button>
<p class="ticket-err" role="alert" hidden>Completa todos los campos para enviar.</p>
</form>`;

  const facts = [
    ['clock', 'Lunes a viernes', '8:00 a. m. a 5:00 p. m.'],
    ['shield', 'Garantía', '15 días en reparaciones, 3 meses o más en productos'],
    ['pin', 'Cobertura', 'Medellín, Valle de Aburrá y Oriente antioqueño'],
    ['truck', 'Envíos', 'Accesorios y computadores a toda Colombia'],
  ];

  const svcGroups = groups.map((g) => {
    const list = services.filter((s) => s.group === g.id);
    return `<div class="sgroup"><div class="sg-head">${icon(g.icon, 'ic-lg')}<div><h3>${esc(g.name)}</h3><p>${esc(g.blurb)}</p></div></div><ul>${list
      .map((s) => `<li><a href="/servicios/${s.slug}/"><span>${esc(s.name)}</span>${icon('arrow')}</a></li>`)
      .join('')}</ul></div>`;
  }).join('');

  const catTiles = categories.map((c) => `<a class="ctile" href="/catalogo/${c.slug}/"><span class="ct-img"><img src="${c.ogImage}" alt="" loading="lazy" decoding="async" width="300" height="300"></span><span class="ct-txt"><strong>${esc(c.name)}</strong><small>${prodsOf(c.slug).length} referencias · desde $ ${money(Math.min(...prodsOf(c.slug).map((p) => p.price)))}</small></span></a>`).join('');

  const steps = [
    ['Escríbenos', 'Cuéntanos por WhatsApp qué falla o qué necesitas. Te responde el técnico, no un sistema automático.'],
    ['Diagnóstico', 'Revisamos tu caso en casa, en la oficina o de forma remota, sin compromiso.'],
    ['Cotización clara', 'Te damos el valor antes de empezar. Si decides hacer el trabajo con nosotros, no cobramos el desplazamiento.'],
    ['Servicio y garantía', 'Resolvemos y probamos. Las reparaciones tienen 15 días de garantía.'],
  ];

  const test = testimonios.length
    ? `<section class="section alt"><div class="container"><h2>Lo que dicen nuestros clientes</h2><div class="tgrid">${testimonios.map((t) => `<figure class="quote"><blockquote>${esc(t.texto)}</blockquote><figcaption>${esc(t.nombre)}${t.detalle ? ` · ${esc(t.detalle)}` : ''}</figcaption></figure>`).join('')}</div></div></section>`
    : '';
  const works = trabajos.length
    ? `<section class="section"><div class="container"><div class="sec-head"><h2>Trabajos recientes</h2><a class="more" href="/trabajos/">Ver todos</a></div><div class="wgrid">${trabajos.slice(0, 3).map(workCard).join('')}</div></div></section>`
    : '';
  const blog = posts.length
    ? `<section class="section ${test || works ? 'alt' : ''}"><div class="container"><div class="sec-head"><h2>Guías para cuidar y elegir tu tecnología</h2><a class="more" href="/blog/">Ver todas</a></div><div class="bgrid">${posts.slice(0, 3).map(postCard).join('')}</div></div></section>`
    : '';

  const faq = [
    { q: '¿Cuánto cuesta y cuánto tarda un mantenimiento?', a: 'Un mantenimiento tarda aproximadamente 1 hora, aunque depende del estado del equipo y de si hay que cambiar piezas. Los mantenimientos parten desde $80.000. Escríbenos por WhatsApp y te damos el valor exacto.' },
    { q: '¿Dan garantía en las reparaciones y en los productos?', a: 'Sí. Las reparaciones tienen 15 días de garantía. En los productos la garantía varía según cada uno, pero es de 3 meses en adelante. Te confirmamos el tiempo exacto al cotizar.' },
    { q: '¿Atienden a domicilio en Medellín y el Valle de Aburrá?', a: 'Sí, vamos a tu casa u oficina en Medellín y el Valle de Aburrá, de lunes a viernes de 8:00 a. m. a 5:00 p. m. Si es solo para cotizar, el desplazamiento tiene un costo de $20.000. Si decides hacer el trabajo con nosotros, no lo cobramos.' },
    { q: '¿Atienden en el Oriente antioqueño?', a: 'Sí, con servicio agendado. Si es un trabajo confirmado, vamos hasta el lugar y no cobramos el desplazamiento. Si la visita es solo para cotizar un servicio, tiene una tarifa de $50.000.' },
    { q: '¿Qué formas de pago aceptan?', a: 'Aceptamos transferencia y efectivo.' },
    { q: '¿Cuál es el horario de atención?', a: 'Atendemos de lunes a viernes, de 8:00 a. m. a 5:00 p. m. Puedes escribirnos por WhatsApp y te respondemos lo más rápido posible.' },
    { q: '¿Hacen soporte técnico remoto?', a: 'Sí. Te ayudamos por videollamada o acceso remoto, sin que tengas que moverte de tu sitio.' },
    { q: '¿Hacen envíos de productos?', a: 'Sí, enviamos accesorios a toda Colombia. Escríbenos para confirmar disponibilidad y tiempo de entrega.' },
  ];
  HOME_FAQ = faq;

  const body = `
<section class="hero"><div class="container hero-grid">
<div class="hero-copy"><p class="brandline">${esc(site.tagline)}</p>
<h1>Soporte técnico y venta de computadores en Medellín</h1>
<p class="lead">Reparamos, mantenemos y conectamos los equipos de tu casa o empresa, y te vendemos computadores y accesorios, sin vueltas. Todo a una respuesta de WhatsApp.</p>
<div class="btn-row">${waBtn('Escríbenos por WhatsApp', 'Hola JMSYSTEMS, quiero más información.', 'btn-lg')}<a class="btn btn-ghost btn-lg" href="/catalogo/">Ver catálogo</a></div>
<img class="hero-img" src="${site.heroImage}" alt="Técnico reparando un computador portátil – servicio técnico ${esc(site.name)}" width="640" height="420" fetchpriority="high">
</div>${ticket}</div></section>

<section class="facts"><div class="container"><ul>${facts.map((f) => `<li>${icon(f[0], 'ic-lg')}<div><strong>${esc(f[1])}</strong><span>${esc(f[2])}</span></div></li>`).join('')}</ul></div></section>

<section class="section" id="servicios"><div class="container">
<div class="sec-head"><div><h2>Servicios técnicos</h2><p class="sec-lead">De un mantenimiento preventivo a una red completa para tu empresa. Elige lo que necesitas y coordinamos por WhatsApp.</p></div><a class="more" href="/servicios/">Ver todos los servicios</a></div>
<div class="sgrid">${svcGroups}</div></div></section>

<section class="section alt" id="catalogo"><div class="container">
<div class="sec-head"><div><h2>Catálogo de productos</h2><p class="sec-lead">Computadores y accesorios tecnológicos, con envíos a toda Colombia. Los precios son de referencia: confirma el final por WhatsApp.</p></div><a class="more" href="/catalogo/">Ver todo el catálogo</a></div>
<div class="ctiles">${catTiles}</div>
<h3 class="sub-title">Productos destacados</h3>
<div class="pgrid">${featured.map(productCard).join('')}</div></div></section>

<section class="section"><div class="container"><h2>Así trabajamos</h2>
<ol class="steps">${steps.map((s, i) => `<li><span class="step-n">${i + 1}</span><h3>${esc(s[0])}</h3><p>${esc(s[1])}</p></li>`).join('')}</ol></div></section>

<section class="section alt" id="nosotros"><div class="container why">
<div><h2>Cercanos, directos y técnicos</h2><p class="sec-lead">Somos un negocio local de servicios tecnológicos. Hablas directo con quien te va a atender, sin intermediarios ni líneas de espera.</p><a class="more" href="/nosotros/">Conoce más sobre nosotros</a></div>
<ul class="why-list">
<li><h3>Contacto directo</h3><p>Escribes por WhatsApp y te responde el técnico, no un sistema automático.</p></li>
<li><h3>Servicio a domicilio</h3><p>Atendemos en Medellín, Valle de Aburrá y Oriente antioqueño, en tu casa u oficina, y enviamos accesorios a toda Colombia.</p></li>
<li><h3>Soporte y venta en un solo lugar</h3><p>Diagnosticamos el problema y, si necesitas una pieza o accesorio, te la conseguimos.</p></li>
</ul></div></section>

${works}${test}
<section class="section" id="cobertura"><div class="container cover">
<div><h2>Zona de cobertura</h2><p class="sec-lead">Atendemos en Medellín, el Valle de Aburrá y el Oriente antioqueño. Escoge tu zona para ver municipios, tarifas y condiciones.</p>
<ul class="zone-links">${zones.map((z) => `<li><a href="/zonas/${z.slug}/">${icon('pin')}<span>${esc(z.name)}</span></a></li>`).join('')}</ul></div>
<img src="${site.mapImage}" alt="Mapa de cobertura de ${esc(site.name)}: Medellín, Valle de Aburrá y Oriente antioqueño" loading="lazy" decoding="async" width="560" height="400"></div></section>

${blog}
${faqHTML(faq)}
${ctaBand('¿Tienes un equipo fallando o necesitas un accesorio? Cuéntanos qué pasó.')}`;

  emit('/', layout({
    path: '/',
    title: 'JMSYSTEMS | Soporte técnico y venta de tecnología en Medellín',
    desc: 'Soporte técnico, mantenimiento de computadores, redes y cámaras, y venta de computadores y accesorios en Medellín, Valle de Aburrá y Oriente. Cotiza por WhatsApp.',
    ogImage: site.logo,
    ld: [
      businessLD(),
      { '@context': 'https://schema.org', '@type': 'WebSite', '@id': site.url + '/#sitio', url: site.url + '/', name: site.name, inLanguage: 'es-CO', publisher: { '@id': BUSINESS_ID } },
      faqLD(faq),
    ],
    body,
  }));
}
let HOME_FAQ = [];

function workCard(t) {
  return `<article class="wcard">${t.img ? `<img src="${esc(t.img)}" alt="${esc(t.titulo)}" loading="lazy" decoding="async" width="480" height="320">` : ''}<div><p class="meta">${esc(t.zona || '')}${t.fecha ? ` · ${esc(fmtDate(t.fecha))}` : ''}</p><h3>${esc(t.titulo)}</h3><p>${esc(t.descripcion)}</p></div></article>`;
}
function postCard(p) {
  return `<article class="bcard"><p class="meta">${esc(fmtDate(p.date))}</p><h3><a href="/blog/${p.slug}/">${esc(p.title)}</a></h3><p>${esc(p.description)}</p><a class="more" href="/blog/${p.slug}/">Leer guía</a></article>`;
}

/* Hub de servicios */
function buildServicesHub() {
  const crumbs = [['Inicio', '/'], ['Servicios', '/servicios/']];
  const body = `${hero({
    crumbs, kicker: 'Qué hacemos', h1: 'Servicios técnicos en Medellín y el Valle de Aburrá',
    lead: 'Soporte, mantenimiento, redes y seguridad electrónica a domicilio. En el Oriente antioqueño, servicio agendado. Lunes a viernes, de 8:00 a. m. a 5:00 p. m.',
    ctas: waBtn('Cotizar por WhatsApp', 'Hola JMSYSTEMS, necesito soporte técnico.'),
  })}
<section class="section"><div class="container">${groups.map((g) => `<div class="hub-group"><div class="sg-head">${icon(g.icon, 'ic-lg')}<div><h2>${esc(g.name)}</h2><p>${esc(g.blurb)}</p></div></div>
<div class="hub-grid">${services.filter((s) => s.group === g.id).map((s) => `<a class="hub-card" href="/servicios/${s.slug}/"><h3>${esc(s.name)}</h3><p>${esc(s.short)}</p><span class="more">Ver servicio</span></a>`).join('')}</div></div>`).join('')}</div></section>
${ctaBand('¿No encuentras lo que buscas? Cuéntanos tu caso.', 'Hola JMSYSTEMS, necesito soporte técnico.')}`;
  emit('/servicios/', layout({
    path: '/servicios/',
    title: 'Servicios técnicos en Medellín | JMSYSTEMS',
    desc: 'Soporte técnico, mantenimiento de computadores, redes y cámaras de seguridad a domicilio en Medellín y el Valle de Aburrá. Oriente antioqueño con servicio agendado.',
    ld: [crumbsLD(crumbs), { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Servicios técnicos en Medellín', url: abs('/servicios/'), mainEntity: { '@type': 'ItemList', itemListElement: services.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/servicios/${s.slug}/`), name: s.name })) } }],
    body,
  }));
}

/* Página de servicio */
function buildService(s) {
  const g = groups.find((x) => x.id === s.group);
  const crumbs = [['Inicio', '/'], ['Servicios', '/servicios/'], [s.name, `/servicios/${s.slug}/`]];
  const msg = `Hola JMSYSTEMS, quiero cotizar: ${s.name}`;
  const related = s.related.map((r) => svcBySlug[r]).filter(Boolean);
  const cats = (s.cats || []).map((c) => catBySlug[c]).filter(Boolean);
  const body = `${hero({
    crumbs, kicker: g.name, h1: s.h1, lead: s.short,
    ctas: waBtn('Cotizar por WhatsApp', msg) + shareBtn(s.name, `/servicios/${s.slug}/`) + `<a class="btn btn-ghost" href="/catalogo/">Ver catálogo</a>`,
  })}
<section class="section"><div class="container svc-layout">
<div class="svc-main">
<p class="svc-intro">${esc(s.intro)}</p>
<h2>¿Cuándo lo necesitas?</h2><ul class="ticks">${s.when.map((w) => `<li>${icon('check')}<span>${esc(w)}</span></li>`).join('')}</ul>
<h2>Qué incluye</h2><ul class="ticks">${s.includes.map((w) => `<li>${icon('check')}<span>${esc(w)}</span></li>`).join('')}</ul>
</div>
<aside class="svc-side" aria-label="Condiciones del servicio">
<h2>Cómo te atendemos</h2>
<ul><li>${icon('pin')}<span>A domicilio en Medellín y el Valle de Aburrá. En el Oriente antioqueño, servicio agendado.</span></li>
<li>${icon('clock')}<span>${esc(site.hours)}</span></li>
<li>${icon('shield')}<span>Reparaciones con 15 días de garantía.</span></li></ul>
${waBtn('Cotizar por WhatsApp', msg, 'btn-block')}
<div class="side-share">${shareBtn(s.name, `/servicios/${s.slug}/`, 'btn-line btn-block')}</div>
<p class="side-links"><a href="/zonas/medellin/">Zona Medellín</a> · <a href="/zonas/valle-de-aburra/">Valle de Aburrá</a> · <a href="/zonas/oriente-antioqueno/">Oriente</a></p>
</aside></div></section>
${faqHTML(s.faq, `Preguntas sobre ${s.name.charAt(0).toLowerCase()}${s.name.slice(1)}`)}
${cats.length ? `<section class="section alt"><div class="container"><h2>Productos relacionados</h2><div class="ctiles">${cats.map((c) => `<a class="ctile" href="/catalogo/${c.slug}/"><span class="ct-img"><img src="${c.ogImage}" alt="" loading="lazy" decoding="async" width="300" height="300"></span><span class="ct-txt"><strong>${esc(c.name)}</strong><small>${prodsOf(c.slug).length} referencias</small></span></a>`).join('')}</div></div></section>` : ''}
<section class="section"><div class="container"><h2>Otros servicios que pueden interesarte</h2><div class="hub-grid">${related.map((r) => `<a class="hub-card" href="/servicios/${r.slug}/"><h3>${esc(r.name)}</h3><p>${esc(r.short)}</p><span class="more">Ver servicio</span></a>`).join('')}</div>
<p class="back"><a href="/servicios/">← Ver todos los servicios</a></p></div></section>
${ctaBand(`¿Quieres cotizar ${s.name.charAt(0).toLowerCase()}${s.name.slice(1)}?`, msg)}`;
  emit(`/servicios/${s.slug}/`, layout({
    path: `/servicios/${s.slug}/`, title: s.title, desc: s.desc, ogImage: '/assets/img/servicios/tecnico.webp',
    ld: [
      crumbsLD(crumbs),
      { '@context': 'https://schema.org', '@type': 'Service', name: s.name, serviceType: s.name, description: s.desc, url: abs(`/servicios/${s.slug}/`), provider: { '@id': BUSINESS_ID, '@type': 'LocalBusiness', name: site.name }, areaServed: [{ '@type': 'City', name: 'Medellín' }, { '@type': 'AdministrativeArea', name: 'Valle de Aburrá' }, { '@type': 'AdministrativeArea', name: 'Oriente antioqueño' }] },
      faqLD(s.faq),
    ],
    body,
  }));
}

/* Hub de catálogo */
function buildCatalogHub() {
  const crumbs = [['Inicio', '/'], ['Catálogo', '/catalogo/']];
  const body = `${hero({
    crumbs, kicker: 'Qué vendemos', h1: 'Catálogo de computadores y accesorios en Medellín',
    lead: 'Elige una categoría para ver las referencias disponibles y su precio de referencia. Confirmamos el valor final, la disponibilidad y el tiempo de entrega por WhatsApp. Envíos a toda Colombia.',
    ctas: waBtn('Preguntar por un producto', 'Hola JMSYSTEMS, quiero preguntar por un producto.'),
  })}
<section class="section"><div class="container"><div class="hub-grid">${categories.map((c) => {
    const ps = prodsOf(c.slug);
    return `<a class="hub-card cat-card" href="/catalogo/${c.slug}/"><span class="cc-img"><img src="${c.ogImage}" alt="${esc(c.name)} en Medellín" loading="lazy" decoding="async" width="400" height="400"></span><h2>${esc(c.name)}</h2><p>${esc(c.kicker)} · ${ps.length} referencias desde $ ${money(Math.min(...ps.map((p) => p.price)))}</p><span class="more">Ver ${esc(c.name.toLowerCase())}</span></a>`;
  }).join('')}</div></div></section>
<section class="section alt"><div class="container narrow"><h2>Compra con respaldo</h2>
<p>En JMSYSTEMS vendemos computadores portátiles ASUS, Dell, HP y Lenovo, y accesorios como teclados, mouse, combos y bases refrigerantes. Cada categoría muestra las referencias con sus características y un precio de referencia en pesos colombianos. Antes de comprar, te confirmamos por WhatsApp el precio final, la disponibilidad y el tiempo de entrega, y si lo necesitas te asesoramos para que elijas el producto que mejor se ajusta a tu uso y presupuesto.</p>
<ul class="ticks">
<li>${icon('check')}<span>Garantía desde 3 meses, según el producto.</span></li>
<li>${icon('check')}<span>Envíos a toda Colombia y entrega en Medellín, Valle de Aburrá y Oriente antioqueño.</span></li>
<li>${icon('check')}<span>Pago por transferencia o efectivo.</span></li>
<li>${icon('check')}<span>Soporte técnico después de la compra: <a href="/servicios/">mira nuestros servicios</a>.</span></li></ul></div></section>
${ctaBand('¿No sabes cuál elegir? Te asesoramos.', 'Hola JMSYSTEMS, necesito ayuda para elegir un producto.')}`;
  emit('/catalogo/', layout({
    path: '/catalogo/', title: 'Catálogo de tecnología en Medellín | JMSYSTEMS',
    desc: 'Catálogo de portátiles, teclados, mouse, combos y bases refrigerantes en Medellín. Precios de referencia, garantía y envíos a toda Colombia.',
    ogImage: '/assets/img/productos/laptop.webp',
    ld: [crumbsLD(crumbs), { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Catálogo JMSYSTEMS', url: abs('/catalogo/'), mainEntity: { '@type': 'ItemList', itemListElement: categories.map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/catalogo/${c.slug}/`), name: c.name })) } }],
    body,
  }));
}

/* Categoría */
function buildCategory(c) {
  const ps = prodsOf(c.slug);
  const crumbs = [['Inicio', '/'], ['Catálogo', '/catalogo/'], [c.name, `/catalogo/${c.slug}/`]];
  const tags = [...new Set(ps.map((p) => p.tag).filter(Boolean))];
  const toolbar = `<div class="toolbar" data-toolbar hidden>
<label class="search">${icon('search')}<span class="sr">Buscar en ${esc(c.name)}</span><input type="search" placeholder="Buscar en ${esc(c.name.toLowerCase())}" data-q></label>
<label class="sort"><span class="sr">Ordenar</span><select data-sort><option value="">Ordenar: destacados</option><option value="asc">Precio: menor a mayor</option><option value="desc">Precio: mayor a menor</option><option value="name">Nombre (A–Z)</option></select></label>
${tags.length > 1 ? `<div class="filters" role="group" aria-label="Filtrar"><button type="button" class="chip on" data-tag="">Todos</button>${tags.map((t) => `<button type="button" class="chip" data-tag="${esc(t)}">${esc(t)}</button>`).join('')}</div>` : ''}
</div>`;
  const otherCats = categories.filter((x) => x.slug !== c.slug);
  const svc = (c.services || []).map((x) => svcBySlug[x]).filter(Boolean);
  const body = `${hero({
    crumbs, kicker: c.kicker, h1: c.h1, lead: c.intro,
    ctas: waBtn('Preguntar por WhatsApp', `Hola JMSYSTEMS, quiero información sobre: ${c.name}`) + shareBtn(c.h1, `/catalogo/${c.slug}/`),
  })}
<section class="section"><div class="container">
${toolbar}
<p class="count"><span data-count>${ps.length}</span> referencias · Precios de referencia en pesos colombianos</p>
<div class="pgrid" data-grid>${ps.map(productCard).join('')}</div>
<p class="empty" data-empty hidden>No encontramos productos con esa búsqueda. Escríbenos por WhatsApp y te ayudamos a conseguirlo.</p>
<p class="note">Los precios mostrados son de referencia y pueden variar según disponibilidad. Escríbenos por WhatsApp para confirmar el precio final y el tiempo de entrega.</p>
</div></section>
<section class="section alt"><div class="container"><h2>${esc(c.guideTitle)}</h2><div class="guide">${c.guide.map((g) => `<div><h3>${esc(g.titulo)}</h3><p>${esc(g.texto)}</p></div>`).join('')}</div></div></section>
${faqHTML(c.faq, `Preguntas frecuentes sobre ${c.name.toLowerCase()}`)}
<section class="section ${c.faq && c.faq.length ? 'alt' : ''}"><div class="container">
${svc.length ? `<h2>Servicios relacionados</h2><div class="hub-grid">${svc.map((r) => `<a class="hub-card" href="/servicios/${r.slug}/"><h3>${esc(r.name)}</h3><p>${esc(r.short)}</p><span class="more">Ver servicio</span></a>`).join('')}</div>` : ''}
<h2 class="mt">Otras categorías</h2><p class="pills">${otherCats.map((o) => `<a class="pill" href="/catalogo/${o.slug}/">${esc(o.name)}</a>`).join('')}<a class="pill" href="/catalogo/">Todo el catálogo</a></p></div></section>
${ctaBand(`¿Quieres cotizar ${c.name.toLowerCase()}?`, `Hola JMSYSTEMS, quiero cotizar: ${c.name}`)}`;
  emit(`/catalogo/${c.slug}/`, layout({
    path: `/catalogo/${c.slug}/`, title: c.title, desc: c.desc, ogImage: c.ogImage,
    ld: [
      crumbsLD(crumbs),
      { '@context': 'https://schema.org', '@type': 'CollectionPage', name: c.h1, url: abs(`/catalogo/${c.slug}/`), description: c.desc, isPartOf: { '@id': site.url + '/#sitio' } },
      { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: ps.map((p, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'Product', name: p.name, description: p.desc, ...(p.img ? { image: productImages(p).map(abs) } : {}), brand: { '@type': 'Brand', name: p.tag && c.slug === 'computadores' ? p.tag : p.name.split(' ')[0] }, offers: { '@type': 'Offer', url: abs(`/catalogo/${c.slug}/`), priceCurrency: 'COP', price: p.price, seller: { '@id': BUSINESS_ID, '@type': 'LocalBusiness', name: site.name } } } })) },
      faqLD(c.faq),
    ],
    body,
  }));
}

/* Zonas */
function buildZone(z) {
  const crumbs = [['Inicio', '/'], ['Zonas', '/zonas/medellin/'], [z.name, `/zonas/${z.slug}/`]];
  const topSvc = ['soporte-tecnico-presencial', 'mantenimiento-preventivo', 'reparacion-de-computadores', 'instalacion-de-redes', 'instalacion-de-camaras-de-seguridad', 'planes-de-soporte-tecnico-para-empresas'].map((x) => svcBySlug[x]);
  const body = `${hero({
    crumbs, kicker: 'Cobertura', h1: z.h1, lead: z.intro,
    ctas: waBtn('Cotizar por WhatsApp', `Hola JMSYSTEMS, necesito servicio en ${z.name}.`) + `<a class="btn btn-ghost" href="/catalogo/">Ver catálogo</a>`,
  })}
<section class="section"><div class="container two">
<div><h2>${esc(z.placesTitle)}</h2><ul class="pills pills-ul">${z.places.map((p) => `<li class="pill">${esc(p)}</li>`).join('')}</ul>
<p class="note">¿No ves tu zona? Escríbenos por WhatsApp y confirmamos si podemos atenderte.</p></div>
<div class="panel"><h2>Condiciones de atención</h2><ul class="ticks">${z.conditions.map((x) => `<li>${icon('check')}<span>${esc(x)}</span></li>`).join('')}</ul></div></div></section>
<section class="section alt"><div class="container"><h2>Servicios que prestamos en ${esc(z.name)}</h2><div class="hub-grid">${topSvc.map((r) => `<a class="hub-card" href="/servicios/${r.slug}/"><h3>${esc(r.name)}</h3><p>${esc(r.short)}</p><span class="more">Ver servicio</span></a>`).join('')}</div>
<p class="back"><a href="/servicios/">Ver los 20 servicios →</a></p></div></section>
<section class="section"><div class="container"><h2>Compra computadores y accesorios en ${esc(z.name)}</h2><p class="sec-lead">Cotiza por WhatsApp y coordinamos la entrega. Enviamos a toda Colombia.</p>
<p class="pills">${categories.map((o) => `<a class="pill" href="/catalogo/${o.slug}/">${esc(o.name)}</a>`).join('')}</p></div></section>
${faqHTML(z.faq)}
<section class="section"><div class="container"><h2>Otras zonas</h2><p class="pills">${zones.filter((o) => o.slug !== z.slug).map((o) => `<a class="pill" href="/zonas/${o.slug}/">${esc(o.name)}</a>`).join('')}</p></div></section>
${ctaBand(`¿Necesitas servicio técnico en ${z.name}?`, `Hola JMSYSTEMS, necesito servicio en ${z.name}.`)}`;
  emit(`/zonas/${z.slug}/`, layout({
    path: `/zonas/${z.slug}/`, title: z.title, desc: z.desc, ogImage: site.mapImage,
    ld: [crumbsLD(crumbs), faqLD(z.faq)], body,
  }));
}

/* Nosotros y contacto */
function buildAbout() {
  const crumbs = [['Inicio', '/'], ['Nosotros', '/nosotros/']];
  const body = `${hero({
    crumbs, kicker: 'Quiénes somos', h1: 'Sobre JMSYSTEMS: soporte técnico y tecnología en Medellín',
    lead: 'Somos un negocio local de servicios tecnológicos. Hablas directo con quien te va a atender, sin intermediarios ni líneas de espera.',
    ctas: waBtn('Escríbenos por WhatsApp', 'Hola JMSYSTEMS, quiero más información.'),
  })}
<section class="section"><div class="container narrow prose">
<h2>Qué hacemos</h2>
<p>JMSYSTEMS ofrece soporte técnico, mantenimiento y reparación de computadores, instalación de redes y cámaras de seguridad, y venta de computadores y accesorios tecnológicos. Atendemos hogares y empresas en Medellín, el Valle de Aburrá y el Oriente antioqueño, de forma presencial y remota.</p>
<h2>Cómo trabajamos</h2>
<ul><li><strong>Contacto directo:</strong> escribes por WhatsApp y te responde el técnico, no un sistema automático.</li>
<li><strong>Precios claros:</strong> te damos el valor antes de empezar y no cobramos el desplazamiento si haces el trabajo con nosotros.</li>
<li><strong>Garantía:</strong> 15 días en reparaciones y 3 meses o más en productos, según la referencia.</li>
<li><strong>Soporte y venta en un solo lugar:</strong> diagnosticamos el problema y, si necesitas una pieza o un accesorio, te lo conseguimos.</li></ul>
<h2>Dónde atendemos</h2>
<p>Vamos a tu casa u oficina en <a href="/zonas/medellin/">Medellín</a> y el <a href="/zonas/valle-de-aburra/">Valle de Aburrá</a>, y con servicio agendado en el <a href="/zonas/oriente-antioqueno/">Oriente antioqueño</a>. Enviamos accesorios y computadores a toda Colombia.</p>
<h2>Para hogares, emprendedores y empresas</h2>
<p>Trabajamos con familias que necesitan que su computador vuelva a funcionar, con emprendedores que están montando su negocio y con empresas que buscan un soporte técnico continuo. Si no sabes por dónde empezar, cuéntanos tu situación por WhatsApp y te orientamos sin compromiso.</p>
<h2>Conoce lo que ofrecemos</h2>
<p>Mira todos nuestros <a href="/servicios/">servicios técnicos</a> o explora el <a href="/catalogo/">catálogo de productos</a>${posts.length ? ' y nuestras <a href="/blog/">guías para cuidar y elegir tu tecnología</a>' : ''}.</p>
</div></section>
${ctaBand('¿Hablamos? Cuéntanos qué necesitas.')}`;
  emit('/nosotros/', layout({
    path: '/nosotros/', title: 'Nosotros | JMSYSTEMS, soporte técnico en Medellín',
    desc: 'Conoce JMSYSTEMS: negocio local de soporte técnico y venta de tecnología en Medellín, Valle de Aburrá y Oriente antioqueño. Contacto directo por WhatsApp.',
    ld: [crumbsLD(crumbs), { '@context': 'https://schema.org', '@type': 'AboutPage', name: 'Nosotros', url: abs('/nosotros/'), about: { '@id': BUSINESS_ID } }], body,
  }));
}
function buildContact() {
  const crumbs = [['Inicio', '/'], ['Contacto', '/contacto/']];
  const body = `${hero({
    crumbs, kicker: 'Hablemos', h1: 'Contacto',
    lead: 'Escríbenos y cuéntanos qué necesitas. Respondemos por WhatsApp lo más rápido posible.',
    ctas: waBtn('Escribir por WhatsApp', 'Hola JMSYSTEMS, quiero más información.', 'btn-lg'),
  })}
<section class="section"><div class="container two">
<div class="panel"><h2>Escríbenos directamente</h2><p>El canal más rápido para cotizar un servicio o preguntar por un producto es WhatsApp.</p>
<ul class="ticks"><li>${icon('whatsapp')}<span><strong>${esc(site.phoneDisplay)}</strong></span></li><li>${icon('pin')}<span>${esc(site.city)}, ${esc(site.region)}</span></li><li>${icon('clock')}<span>${esc(site.hours)}</span></li></ul>
<p>Pagos por transferencia o efectivo.</p></div>
<div><h2>Zona de cobertura</h2><p>Medellín, Valle de Aburrá y Oriente antioqueño.</p>
<img class="map" src="${site.mapImage}" alt="Zona de cobertura ${esc(site.name)}" loading="lazy" decoding="async" width="560" height="400">
<p class="pills">${zones.map((z) => `<a class="pill" href="/zonas/${z.slug}/">${esc(z.name)}</a>`).join('')}</p></div></div></section>
${faqHTML(HOME_FAQ.slice(0, 5))}`;
  emit('/contacto/', layout({
    path: '/contacto/', title: 'Contacto | JMSYSTEMS en Medellín',
    desc: 'Contacta a JMSYSTEMS por WhatsApp para cotizar soporte técnico o productos en Medellín, Valle de Aburrá y Oriente antioqueño. Lunes a viernes, 8 a. m. a 5 p. m.',
    ld: [crumbsLD(crumbs), { '@context': 'https://schema.org', '@type': 'ContactPage', name: 'Contacto', url: abs('/contacto/'), about: { '@id': BUSINESS_ID } }], body,
  }));
}

/* Blog */
function buildBlog() {
  if (!posts.length) return;
  const crumbs = [['Inicio', '/'], ['Guías', '/blog/']];
  emit('/blog/', layout({
    path: '/blog/', title: 'Guías y consejos de tecnología | JMSYSTEMS',
    desc: 'Guías prácticas para cuidar, reparar y elegir tus computadores y accesorios, escritas por técnicos en Medellín.',
    ld: [crumbsLD(crumbs)],
    body: `${hero({ crumbs, kicker: 'Aprende con nosotros', h1: 'Guías y consejos de tecnología', lead: 'Consejos prácticos para cuidar, reparar y elegir tus computadores y accesorios.' })}
<section class="section"><div class="container"><p class="sec-lead blog-intro">Escribimos estas guías a partir de lo que vemos cada semana en el servicio técnico: fallas frecuentes, mantenimiento, cómo elegir un portátil y qué accesorios comprar. Si después de leerlas sigues con dudas, escríbenos por WhatsApp y te ayudamos con tu caso.</p><div class="bgrid">${posts.map(postCard).join('')}</div></div></section>${ctaBand('¿Tienes una duda técnica? Escríbenos.')}`,
  }));
  posts.forEach((p, i) => {
    const pc = [['Inicio', '/'], ['Guías', '/blog/'], [p.title, `/blog/${p.slug}/`]];
    const more = posts.filter((x) => x.slug !== p.slug).slice(0, 3);
    emit(`/blog/${p.slug}/`, layout({
      path: `/blog/${p.slug}/`, title: `${p.title} | JMSYSTEMS`.length > 62 ? `${p.title}` : `${p.title} | JMSYSTEMS`, desc: p.description, type: 'article',
      ld: [crumbsLD(pc), { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.description, datePublished: p.date, dateModified: p.date, inLanguage: 'es-CO', mainEntityOfPage: abs(`/blog/${p.slug}/`), image: abs(site.logo), author: { '@id': BUSINESS_ID, '@type': 'LocalBusiness', name: site.name }, publisher: { '@id': BUSINESS_ID, '@type': 'LocalBusiness', name: site.name } }],
      body: `<section class="page-hero"><div class="container narrow">${crumbsHTML(pc)}<p class="kicker">${esc(fmtDate(p.date))}</p><h1>${esc(p.title)}</h1><p class="lead">${esc(p.description)}</p><div class="btn-row">${shareBtn(p.title, `/blog/${p.slug}/`)}</div></div></section>
<article class="section"><div class="container narrow prose">${p.html}</div></article>
<section class="section alt"><div class="container"><h2>Más guías</h2><div class="bgrid">${more.map(postCard).join('')}</div></div></section>${ctaBand('¿Necesitas ayuda con tu equipo?')}`,
    }), { lastmod: p.date });
  });
}

/* Trabajos (solo si hay entradas) */
function buildWorks() {
  if (!trabajos.length) return;
  const crumbs = [['Inicio', '/'], ['Trabajos realizados', '/trabajos/']];
  emit('/trabajos/', layout({
    path: '/trabajos/', title: 'Trabajos realizados | JMSYSTEMS',
    desc: 'Ejemplos de trabajos de soporte técnico, redes y cámaras realizados por JMSYSTEMS en Medellín y el Valle de Aburrá.',
    ld: [crumbsLD(crumbs)],
    body: `${hero({ crumbs, kicker: 'Casos reales', h1: 'Trabajos realizados', lead: 'Algunos de los trabajos que hemos hecho para hogares y empresas.' })}
<section class="section"><div class="container"><div class="wgrid">${trabajos.map(workCard).join('')}</div></div></section>${ctaBand('¿Tienes un proyecto parecido? Cuéntanos.')}`,
  }));
}

/* 404, robots, sitemap, headers */
function buildExtras() {
  fs.writeFileSync(path.join(DIST, '404.html'), layout({
    path: '/404.html', title: 'Página no encontrada | JMSYSTEMS', desc: 'La página que buscas no existe.', noindex: true,
    body: `<section class="page-hero"><div class="container narrow"><h1>No encontramos esa página</h1><p class="lead">Puede que el enlace haya cambiado. Estos son los caminos más usados:</p>
<p class="pills"><a class="pill" href="/">Inicio</a><a class="pill" href="/servicios/">Servicios</a><a class="pill" href="/catalogo/">Catálogo</a><a class="pill" href="/contacto/">Contacto</a></p></div></section>`,
  }));
  fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${site.url}/sitemap.xml\n`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
    .map((p) => `  <url><loc>${p.loc}</loc><lastmod>${p.lastmod}</lastmod></url>`).join('\n')}\n</urlset>\n`;
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), xml);
  fs.writeFileSync(path.join(DIST, '_headers'), `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN
  Permissions-Policy: camera=(), microphone=(), geolocation=()

/css/*
  Cache-Control: public, max-age=31536000, immutable
/js/*
  Cache-Control: public, max-age=31536000, immutable
/assets/*
  Cache-Control: public, max-age=604800
`);
}

/* ---------- ejecución ---------- */
function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dest, e.name);
    e.isDirectory() ? copyDir(s, d) : fs.copyFileSync(s, d);
  }
}
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
copyDir(path.join(ROOT, 'assets'), path.join(DIST, 'assets'));
copyDir(path.join(ROOT, 'src', 'css'), path.join(DIST, 'css'));
copyDir(path.join(ROOT, 'src', 'js'), path.join(DIST, 'js'));
copyDir(path.join(ROOT, 'admin'), path.join(DIST, 'admin')); // panel de edición (Decap CMS)

buildHome();
buildServicesHub();
services.forEach(buildService);
buildCatalogHub();
categories.forEach(buildCategory);
zones.forEach(buildZone);
buildAbout();
buildContact();
buildBlog();
buildWorks();
buildExtras();

console.log(`✔ Sitio generado en /dist: ${pages.length} páginas indexables (sitemap.xml).`);

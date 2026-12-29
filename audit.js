/* Auditoría SEO del sitio generado. Uso: node build.js && node audit.js
   Revisa: enlaces rotos, páginas huérfanas, profundidad de clics, títulos/descripciones,
   H1, canonical, JSON-LD, imágenes sin alt, contenido escaso y coherencia del sitemap. */
const fs = require('fs');
const path = require('path');
const DIST = path.join(__dirname, 'dist');
const site = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'site.json'), 'utf8'));

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const htmlFiles = walk(DIST).filter((f) => f.endsWith('.html') && !f.includes(path.join(DIST, 'admin')));
const toUrl = (f) => '/' + path.relative(DIST, f).replace(/index\.html$/, '').replace(/\\/g, '/');

const pages = {};
for (const f of htmlFiles) {
  const url = toUrl(f);
  const html = fs.readFileSync(f, 'utf8');
  const get = (re) => (html.match(re) || [])[1] || '';
  const main = get(/<main[^>]*>([\s\S]*?)<\/main>/);
  const text = main.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const links = [...html.matchAll(/<a [^>]*href="([^"#?]+)(?:[#?][^"]*)?"/g)].map((m) => m[1]).filter((h) => h.startsWith('/') && !h.startsWith('//'));
  pages[url] = {
    file: f, html, url, text,
    title: get(/<title>([^<]*)<\/title>/),
    desc: get(/<meta name="description" content="([^"]*)"/),
    canonical: get(/<link rel="canonical" href="([^"]*)"/),
    robots: get(/<meta name="robots" content="([^"]*)"/),
    h1s: (main.match(/<h1[\s>]/g) || []).length,
    words: text.split(' ').length,
    links: [...new Set(links)],
    noalt: (html.match(/<img(?![^>]*\balt=)[^>]*>/g) || []).length,
    jsonld: [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]),
  };
}

const errors = [], warns = [];
const err = (u, m) => errors.push(`${u}  →  ${m}`);
const warn = (u, m) => warns.push(`${u}  →  ${m}`);
const exists = (u) => pages[u] || pages[u.endsWith('/') ? u : u + '/'] || fs.existsSync(path.join(DIST, u));

// BFS desde la home
const depth = { '/': 0 };
const queue = ['/'];
while (queue.length) {
  const u = queue.shift();
  for (const l of pages[u]?.links || []) {
    if (pages[l] && depth[l] === undefined) { depth[l] = depth[u] + 1; queue.push(l); }
  }
}
// Cuántas páginas enlazan a cada una (sin contar header/footer repetidos: se cuenta cada página origen una vez)
const inbound = {};
for (const p of Object.values(pages)) for (const l of p.links) if (pages[l] && l !== p.url) inbound[l] = (inbound[l] || 0) + 1;

const titles = {}, descs = {};
for (const p of Object.values(pages)) {
  const indexable = !/noindex/.test(p.robots);
  for (const l of p.links) if (!exists(l)) err(p.url, `enlace roto: ${l}`);
  if (!indexable) continue;
  if (!p.title) err(p.url, 'sin <title>');
  else {
    if (p.title.length > 65) warn(p.url, `título largo (${p.title.length}): "${p.title}"`);
    (titles[p.title] ||= []).push(p.url);
  }
  if (!p.desc) err(p.url, 'sin meta description');
  else {
    if (p.desc.length > 165) warn(p.url, `descripción larga (${p.desc.length})`);
    if (p.desc.length < 70) warn(p.url, `descripción corta (${p.desc.length})`);
    (descs[p.desc] ||= []).push(p.url);
  }
  if (p.h1s !== 1) err(p.url, `debe tener 1 H1 y tiene ${p.h1s}`);
  if (p.canonical !== site.url + p.url) err(p.url, `canonical incorrecto: ${p.canonical}`);
  if (p.noalt) err(p.url, `${p.noalt} imagen(es) sin atributo alt`);
  if (p.words < 250 && p.url !== '/') warn(p.url, `poco contenido (${p.words} palabras)`);
  if (depth[p.url] === undefined) err(p.url, 'PÁGINA HUÉRFANA: no se llega desde la home');
  else if (depth[p.url] > 2) err(p.url, `a ${depth[p.url]} clics de la home (máximo recomendado: 2)`);
  if ((inbound[p.url] || 0) < 3 && p.url !== '/') warn(p.url, `solo ${inbound[p.url] || 0} páginas enlazan aquí`);
  for (const j of p.jsonld) { try { JSON.parse(j); } catch { err(p.url, 'JSON-LD inválido'); } }
}
for (const [t, us] of Object.entries(titles)) if (us.length > 1) err(us.join(', '), `título duplicado: "${t}"`);
for (const [d, us] of Object.entries(descs)) if (us.length > 1) err(us.join(', '), 'descripción duplicada');

// Sitemap vs páginas indexables
const sm = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
const smUrls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(site.url, ''));
const idx = Object.values(pages).filter((p) => !/noindex/.test(p.robots)).map((p) => p.url);
for (const u of idx) if (!smUrls.includes(u)) err(u, 'indexable pero NO está en el sitemap');
for (const u of smUrls) { if (!pages[u]) err(u, 'está en el sitemap pero no existe'); else if (/noindex/.test(pages[u].robots)) err(u, 'está en el sitemap pero es noindex'); }
if (smUrls.some((u) => /[?&]/.test(u))) err('sitemap', 'contiene URLs con parámetros');

const maxDepth = Math.max(...Object.values(depth));
console.log(`\nPáginas HTML: ${htmlFiles.length}  |  Indexables: ${idx.length}  |  En el sitemap: ${smUrls.length}  |  Profundidad máxima: ${maxDepth} clics`);
console.log(`Palabras por página (mín–máx): ${Math.min(...idx.map((u) => pages[u].words))}–${Math.max(...idx.map((u) => pages[u].words))}`);
if (warns.length) console.log(`\n⚠ Avisos (${warns.length}):\n  ` + warns.join('\n  '));
if (errors.length) { console.log(`\n✖ Errores (${errors.length}):\n  ` + errors.join('\n  ')); process.exit(1); }
console.log('\n✔ Sin errores. Todas las páginas son alcanzables en ≤2 clics, con canonical, 1 H1 y datos estructurados válidos.');

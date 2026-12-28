# JMSYSTEMS – sitio web (v2)

Sitio estático sin dependencias. Tú editas **datos y textos**; `build.js` genera todas las páginas HTML (con menús, enlaces internos, datos estructurados y sitemap) en la carpeta `dist/`, que es la que publica Netlify.

## Estructura

```
assets/            ← TUS imágenes actuales (logo, productos, mapa). No las cambies de sitio.
data/site.json     ← teléfono, horario, URL del sitio, redes sociales
data/products.json ← productos (agrega, edita o borra aquí)
data/services.json ← los 20 servicios (textos, preguntas frecuentes)
data/categories.json, zones.json
data/trabajos.json ← trabajos realizados (vacío: aparece la sección al agregar uno)
data/testimonios.json ← testimonios reales (vacío: aparece la sección al agregar uno)
content/blog/*.md  ← guías (una por archivo)
src/css, src/js    ← diseño e interacciones
build.js           ← generador            audit.js ← auditoría SEO
netlify.toml       ← configuración de Netlify
```

## 1. Reemplazar tu proyecto actual (una sola vez)

1. En VS Code abre la carpeta de tu repositorio actual. **Conserva la carpeta `assets/`** (con `assets/img/logo.png`, `productos/`, etc.).
2. Borra el resto de archivos antiguos (`index.html`, `servicios/`, `catalogo/`, `sitemap.xml`, `robots.txt`, css/js viejos).
3. Copia dentro todo lo de este ZIP (sin sobrescribir `assets/`).
4. Crea un archivo `.gitignore` con una línea: `dist`
5. Prueba en tu computador (necesitas Node 18+): `node build.js && node audit.js` y luego `npx serve dist`.
6. Sube a GitHub: `git add -A && git commit -m "Rediseño y SEO" && git push`.
7. En Netlify → *Site configuration → Build & deploy*: Build command `node build.js`, Publish directory `dist` (ya viene en `netlify.toml`, normalmente lo detecta solo).

> Las rutas de imágenes de productos/servicios se mantienen iguales a las de tu sitio actual (`/assets/img/...` y Cloudinary). Si alguna imagen no se ve, revisa el nombre del archivo en `data/products.json`.

## 2. Cómo alimentar la página

- **Producto nuevo:** copia un bloque de `data/products.json`, cambia `cat` (`computadores`, `teclados`, `mouse`, `combos`, `soportes-proteccion`), `name`, `desc`, `price` (número sin puntos), `img` y `tag` (marca o Alámbrico/Inalámbrico, se usa en los filtros). `"featured": true` lo muestra en la portada.
- **Guía de blog:** crea `content/blog/mi-titulo.md` con este encabezado y escribe debajo (`##` títulos, `-` listas, `[texto](/ruta/)` enlaces). El nombre del archivo es la URL.
  ```
  ---
  title: Título de la guía
  date: 2027-01-15
  description: Resumen de 120 a 155 caracteres.
  ---
  ```
- **Trabajo realizado:** en `data/trabajos.json` agrega `{"titulo":"…","descripcion":"…","zona":"Envigado","fecha":"2027-01-10","img":"/assets/img/trabajos/foto.webp"}`. Se crea `/trabajos/` automáticamente.
- **Testimonio:** en `data/testimonios.json` agrega `{"texto":"…","nombre":"…","detalle":"Empresa o barrio"}`. Solo pon opiniones reales de clientes.
- **Redes sociales:** en `data/site.json`, `"social": [{"url":"https://instagram.com/tu_usuario"}]`.
- Después de cualquier cambio: `node audit.js` y `git push`.

## 3. Indexación: qué hace este rediseño y qué te toca a ti

Lo que ya resuelve el código:
- **Señales internas:** menú principal con enlaces reales a los hubs y a las 20 páginas de servicio + pie de página con todas las URL. Todas las páginas quedan a **máximo 2 clics** de la home (`audit.js` lo verifica) y ninguna queda huérfana.
- **Contenido ligero/similar:** cada servicio y cada categoría tiene texto propio, preguntas frecuentes y enlaces a páginas relacionadas.
- **Parámetros y duplicados:** filtros y orden del catálogo funcionan con JavaScript sin cambiar la URL; cada página tiene `canonical` propio.
- **Sitemap limpio:** solo URL canónicas e indexables (sin 404 ni parámetros).
- **Velocidad:** HTML estático servido por CDN, CSS/JS con caché de un año, imágenes con carga diferida.
- **Datos estructurados** (LocalBusiness, Service, FAQ, productos, migas de pan) en cada página.

Lo que solo tú puedes hacer (y pesa mucho):
1. **Google Search Console** → Sitemaps → envía `https://jmsystemscolombia.netlify.app/sitemap.xml`. Luego, en *Inspección de URL*, solicita indexación de la home, `/servicios/`, `/catalogo/` y las 5 categorías (hay un límite diario; sigue con el resto en los días siguientes).
2. **Ficha de Google Business Profile** de JMSYSTEMS en Medellín: es lo que más influye en búsquedas como «computador en Medellín» o «teclado en Medellín». Pon el mismo teléfono y enlaza la web.
3. **Dominio propio** (ej. jmsystems.com.co): un `*.netlify.app` compite en desventaja. Si lo cambias, actualiza `url` en `data/site.json`, vuelve a desplegar y configura redirección 301 desde la dirección antigua.
4. Consigue enlaces y menciones reales (directorios locales, redes sociales, proveedores) y publica guías de forma constante.

Nadie puede garantizar el 100 % de indexación ni una posición concreta en Google; lo que sí se puede es eliminar las causas técnicas, y eso es lo que hace este proyecto. Los resultados suelen tardar de días a varias semanas.

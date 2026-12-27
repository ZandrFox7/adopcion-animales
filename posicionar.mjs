// Prepara la carpeta que se publica para los buscadores (Google, Bing), justo antes de publicar:
//
//     node posicionar.mjs publicado
//
// - Escribe en las páginas de búsqueda (perros, gatos, cachorros, Lima) las tarjetas del día,
//   para que un buscador las lea sin ejecutar la página.
// - Crea sitemap.xml y robots.txt.
// - Aparta en avisos/ las fotos de avisos de particulares, y pide a los buscadores no leer esa carpeta:
//   algunas son afiches con el teléfono de una persona.
//
// Usa el mismo modelo que la web, así que filtra y calcula las edades igual.
import { mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync, existsSync } from 'node:fs';
import { basename, join } from 'node:path';
import { Animales } from './sitio/js/modelo.js';
import { mayus, rasgosDe } from './sitio/js/vista/piezas.js';

const DIRECCION = 'https://adopcion.toca.pe/';
const APARTE = 'avisos';
const POR_PAGINA = 24;

const seguro = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

// Las mismas partes que tarjeta() en sitio/js/vista/piezas.js, que la reemplaza al cargar la página.
function tarjeta(a, i) {
  const foto = `<img src="${seguro(a.foto)}" alt=""${i > 3 ? ' loading="lazy"' : ''}>`;
  const edad = a.edad ? `<span class="edad">${seguro(mayus(a.edad.texto))}</span>` : '';
  const ciudad = a.ciudad ? `<span class="ciudad">${seguro(a.ciudad)}</span>` : '';
  return `<li class="animal" data-id="${seguro(a.id)}"><a class="tarjeta" href="animales.html#${seguro(new URLSearchParams({ animal: a.id }))}">`
    + `<span class="pie"><b>${seguro(a.nombre)}</b><span class="datos">${seguro(mayus(rasgosDe(a)) || 'Sexo y tamaño sin indicar')}</span>`
    + `<span class="origen"><span>${seguro(a.fuente)}</span>${ciudad}</span></span><span class="marco">${foto}${edad}</span></a></li>`;
}

function apartarFotos(carpeta, animales) {
  mkdirSync(join(carpeta, APARTE), { recursive: true });
  for (const a of animales.filter(a => a.fuente === 'Wukta')) {
    for (const campo of ['foto', 'foto_grande']) {
      if (!a[campo]?.startsWith('fotos/')) continue;
      const nueva = `${APARTE}/${basename(a[campo])}`;
      // Dos avisos pueden compartir la misma foto.
      if (!existsSync(join(carpeta, nueva))) renameSync(join(carpeta, a[campo]), join(carpeta, nueva));
      a[campo] = nueva;
    }
  }
}

const carpeta = process.argv[2];
if (!carpeta) throw new Error('Falta la carpeta: node posicionar.mjs publicado');

const archivo = join(carpeta, 'animales.json'), datos = JSON.parse(readFileSync(archivo, 'utf8'));
apartarFotos(carpeta, datos.animales);
const texto = JSON.stringify(datos);
writeFileSync(archivo, texto);

const modelo = new Animales();
await modelo.cargar(`data:application/json,${encodeURIComponent(texto)}`);

// El archivo google….html solo le demuestra a Google Search Console de quién es la web: no es una página.
const conDatosDelDia = new Set(['index.html', 'animales.html', 'albergues.html']), direcciones = [];
for (const pagina of readdirSync(carpeta).filter(f => f.endsWith('.html') && f !== '404.html' && !f.startsWith('google')).sort()) {
  const ruta = join(carpeta, pagina), html = readFileSync(ruta, 'utf8');
  const [lista, filtro] = html.match(/<ul class="tarjetas" id="grupo" data-filtro="([^"]+)">/) || [];
  if (lista) {
    const animales = modelo.paraBuscadores(Object.fromEntries(new URLSearchParams(filtro)), POR_PAGINA);
    // Una página sin nadie no le sirve a quien llega desde Google: ese día no se anuncia.
    if (!animales.length) {
      writeFileSync(ruta, html.replace('</head>', '<meta name="robots" content="noindex">\n</head>'));
      continue;
    }
    writeFileSync(ruta, html.replace(lista, () => lista + animales.map(tarjeta).join('')));
    conDatosDelDia.add(pagina);
  }
  const fecha = conDatosDelDia.has(pagina) ? `<lastmod>${datos.actualizado}</lastmod>` : '';
  direcciones.push(`  <url><loc>${DIRECCION}${pagina === 'index.html' ? '' : pagina}</loc>${fecha}</url>`);
}

writeFileSync(join(carpeta, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${direcciones.join('\n')}\n</urlset>\n`);
writeFileSync(join(carpeta, 'robots.txt'), `User-agent: *\nDisallow: /${APARTE}/\n\nSitemap: ${DIRECCION}sitemap.xml\n`);
console.log(`Buscadores: ${direcciones.length} páginas en el sitemap, fotos de particulares en ${APARTE}/`);

// Vista: piezas que usan varias páginas. No sabe de dónde salen los datos.
export const $ = id => document.getElementById(id);
export const mayus = t => t ? t[0].toUpperCase() + t.slice(1) : '';
export const cuantos = n => `${n} ${n === 1 ? 'animal' : 'animales'}`;

// Qué hacer al elegir un animal: lo decide el controlador.
let alAbrir = () => {};
export const alElegir = accion => { alAbrir = accion; };
export const abrir = (animal, boton) => alAbrir(animal, boton);

// Siempre textContent: los textos vienen de otro sitio y nunca deben tratarse como HTML.
export function nodo(etiqueta, texto, clase) {
  const e = document.createElement(etiqueta);
  if (texto) e.textContent = texto;
  if (clase) e.className = clase;
  return e;
}

export function botonNuevo(texto, clase, accion) {
  const b = nodo('button', texto, clase);
  b.type = 'button';
  if (accion) b.addEventListener('click', accion);
  return b;
}

export function enlace(texto, clase, url) {
  const a = nodo('a', texto, clase);
  a.href = url;
  return a;
}

export function foto(animal, { grande = false, pronto = false } = {}) {
  if (!animal.foto) return nodo('span', 'Sin foto', 'sinfoto');
  const img = nodo('img');
  if (!pronto) img.loading = 'lazy';
  img.alt = '';
  img.src = grande && animal.foto_grande || animal.foto;
  return img;
}

export function icono(dibujo) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), path = document.createElementNS(svg.namespaceURI, 'path');
  svg.setAttribute('viewBox', '0 0 24 24');
  path.setAttribute('d', dibujo);
  svg.append(path);
  const caja = nodo('i');
  caja.append(svg);
  return caja;
}
export const flecha = () => icono('M5 12h14m-6-6 6 6-6 6');

// El animal sin fondo. Si no hay recorte, su foto completa: la página nunca depende de ellos.
export function silueta(animal, pronto = false) {
  if (!animal.recorte) {
    const img = foto(animal, { grande: true, pronto });
    img.classList.add('sin-recorte');
    return img;
  }
  const img = nodo('img', '', 'silueta');
  if (pronto) img.fetchPriority = 'high';
  else img.loading = 'lazy';
  img.alt = '';
  img.src = animal.recorte.foto;
  return img;
}

// Las primeras frases de su descripción, sin cortar palabras.
function extracto(texto, largo) {
  const limpio = texto.replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, '').replace(/([^\s.,;:!?…])\s*\n+/g, '$1. ').replace(/\s+/g, ' ').trim();
  if (limpio.length <= largo) return limpio;
  const corte = limpio.slice(0, largo), frase = Math.max(corte.lastIndexOf('. '), corte.lastIndexOf('! '), corte.lastIndexOf('? '));
  return frase > largo * 0.4 ? corte.slice(0, frase + 1) : `${corte.slice(0, corte.lastIndexOf(' ')).replace(/[\s.,;:]+$/, '')}…`;
}

const mesDe = (publicado, month = 'long') => new Date(`${publicado.slice(0, 7)}-15T12:00:00`)
  .toLocaleDateString('es-PE', { month, year: 'numeric' });
// Callejeritos solo permite saber el mes en que se subió la foto.
const tipoDeFecha = ({ publicado }) => publicado.length === 7 ? 'Foto' : 'Aviso';
export const antiguedad = a => `${tipoDeFecha(a)} de ${mesDe(a.publicado)}`;
export { mesDe };

export function retrato(animal) {
  const li = nodo('li'), boton = botonNuevo('', '', () => abrir(animal, boton));
  const marco = nodo('span', '', 'marco');
  marco.append(foto(animal, { pronto: true }));
  boton.append(marco, nodo('b', animal.nombre));
  li.append(boton);
  return li;
}

export function tarjeta(animal) {
  const li = nodo('li'), boton = botonNuevo('', 'tarjeta', () => abrir(animal, boton));
  const marco = nodo('span', '', 'marco'), pie = nodo('span', '', 'pie'), datos = nodo('span', '', 'rasgos');
  marco.append(foto(animal));
  // Asoma al pasar el cursor: lo que ayuda a decidir si abrir la ficha.
  // El lector de pantalla la salta, para decir primero el nombre: el texto completo está en la ficha.
  const asoma = nodo('span', '', 'asoma');
  asoma.append(nodo('span', extracto(animal.descripcion || 'Sin descripción publicada.', 130)));
  asoma.ariaHidden = 'true';
  marco.append(asoma);
  if (animal.antiguo) marco.append(nodo('span', `${tipoDeFecha(animal)}: ${mesDe(animal.publicado, 'short')}`, 'antiguo'));
  const rasgos = [animal.edad?.texto, animal.sexo, animal.tamano].filter(Boolean);
  datos.append(...(rasgos.length ? rasgos : ['Edad sin indicar']).map(r => nodo('span', mayus(r))));
  pie.append(nodo('b', animal.nombre), datos,
    nodo('span', [animal.fuente, animal.ciudad].filter(Boolean).join(', '), 'origen'));
  boton.append(marco, pie);
  li.append(boton);
  return li;
}

// Una silueta con su nombre, que abre la ficha.
export function figura(animal, texto, pronto = false) {
  const boton = botonNuevo('', 'figura', () => abrir(animal, boton));
  boton.append(silueta(animal, pronto), nodo('b', texto));
  return boton;
}

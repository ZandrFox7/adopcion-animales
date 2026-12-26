// Vista: lo que cambia cada día en Inicio, Albergues, Cómo adoptar y Ayudar.
import { $, mayus, cuantos, nodo, botonNuevo, enlace, icono, flecha, foto, retrato, silueta, figura, abrir, copiar, porWhatsApp, LUGAR } from './piezas.js';

// Entradas al buscador: el filtro que ponen y su texto. La primera va en grande.
const ENTRADAS = [
  ['edad=menos-1', 'Menos de 1 año'],
  ['edad=1-7', 'De 1 a 7 años'],
  ['edad=8-mas', '8 años o más'],
  ['especie=gato', 'Gatos'],
  ['ciudad=Lima', 'En Lima'],
];

export function mostrarPie(fecha, fuentes) {
  $('fecha').textContent = `Actualizado el ${fecha.toLocaleString('es-PE', { timeZone: 'America/Lima', dateStyle: 'long', timeStyle: 'short' })}`;
  $('origenes').replaceChildren(...fuentes.map(({ fuente, cuantos: n }) => {
    const li = nodo('li'), a = enlace(fuente, '', deFuente(fuente));
    a.append(nodo('small', n));
    a.ariaLabel = `${fuente}, ${cuantos(n)}`;
    li.append(a);
    return li;
  }));
}

// Inicio: tres siluetas delante de la palabra; la más grande, al centro.
export function mostrarPortada(animales, total, fuentes) {
  $('siluetas').replaceChildren(...animales.map(a => {
    const li = nodo('li');
    li.append(figura(a, a.nombre, true));
    return li;
  }));
  $('resumen').textContent = `${cuantos(total)} de ${fuentes} albergues y sitios de adopción del Perú, en un solo lugar.`;
}

// contar(filtros) dice cuántos animales hay con lo elegido, antes de cambiar de página.
export function prepararBusqueda(ciudades, contar) {
  const form = $('busqueda');
  form.elements.ciudad.append(...ciudades.map(c => new Option(c, c)));
  const mirar = () => {
    const n = contar(Object.fromEntries(new FormData(form)));
    $('b-cuantos').textContent = n ? `Ver ${cuantos(n)}` : 'Ninguno por ahora';
  };
  form.addEventListener('input', mirar);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const elegido = new URLSearchParams([...new FormData(form)].filter(([, v]) => v));
    location.href = `animales.html${elegido.size ? `?${elegido}` : ''}`;
  });
  mirar();
}

export function mostrarHoy(animales) {
  $('hoy').replaceChildren(...animales.map(a => {
    const li = nodo('li'), boton = botonNuevo('', 'asomado', () => abrir(a, boton));
    const marco = nodo('span', '', 'escena'), texto = nodo('span', '', 'texto');
    marco.append(silueta(a));
    texto.append(nodo('b', a.nombre), nodo('span', [a.edad?.texto, a.fuente].filter(Boolean).join(', ')), flecha());
    boton.append(marco, texto);
    li.append(boton);
    return li;
  }));
}

// datos(filtro) da cuántos animales hay y cuál los representa.
export function mostrarEntradas(datos) {
  $('entradas').replaceChildren(...ENTRADAS.map(([filtro, titulo]) => {
    const { cuantos: n, animal } = datos(Object.fromEntries(new URLSearchParams(filtro)));
    const li = nodo('li'), a = enlace('', 'entrada', `animales.html?${filtro}`), texto = nodo('span');
    texto.append(nodo('b', titulo), nodo('small', cuantos(n)), flecha());
    if (animal) a.append(foto(animal, { grande: true }));
    a.append(texto);
    li.append(a);
    return li;
  }));
}

const deFuente = fuente => `animales.html?${new URLSearchParams({ fuente })}`;

export function mostrarFuentes(fuentes) {
  const mayor = Math.max(...fuentes.map(f => f.cuantos));
  $('fuentes').replaceChildren(...fuentes.map(({ fuente, cuantos: n }) => {
    const li = nodo('li'), a = enlace(fuente, '', deFuente(fuente));
    a.style.setProperty('--parte', n / mayor); // el largo de su barra
    a.append(nodo('small', cuantos(n)));
    li.append(a);
    return li;
  }));
}

// Quien acompaña los pasos para adoptar, en Inicio.
export function mostrarGuia(animal) {
  if (animal?.recorte) $('guia').replaceChildren(figura(animal, `Conoce a ${animal.nombre}`));
}

const varios = (n, uno, muchos) => n && `${n} ${n === 1 ? uno : muchos}`;
const juntar = new Intl.ListFormat('es');

// Albergues: solo lo que se puede contar en los datos del día.
export function mostrarAlbergues(fuentes) {
  const ancla = fuente => fuente.toLowerCase().normalize('NFD').replace(/[^a-z]+/g, '-');
  $('saltos').firstElementChild.replaceChildren(...fuentes.map(({ fuente, cuantos: n }) => {
    const li = nodo('li'), a = enlace(fuente, '', `#${ancla(fuente)}`);
    a.append(nodo('small', n));
    a.ariaLabel = `${fuente}, ${cuantos(n)}`;
    li.append(a);
    return li;
  }));
  $('albergues').replaceChildren(...fuentes.map(({ fuente, cuantos: n, perros, gatos, ciudades, particular, sitio, muestra }) => {
    const li = nodo('li', '', 'albergue'), quien = nodo('div', '', 'quien'), fotos = nodo('ul', '', 'muestra'), acciones = nodo('p', '', 'acciones');
    li.id = ancla(fuente);
    const callan = n - perros - gatos;
    quien.append(nodo('h2', fuente), nodo('p', callan === n ? `${cuantos(n)}, sin indicar la especie`
      : juntar.format([varios(perros, 'perro', 'perros'), varios(gatos, 'gato', 'gatos'), callan && `${callan} sin especie indicada`].filter(Boolean)), 'cuenta'));
    if (ciudades.length) {
      const lugar = nodo('p', juntar.format(ciudades), 'ciudad');
      lugar.prepend(icono(LUGAR));
      quien.append(lugar);
    }
    if (particular) quien.append(nodo('p', 'Avisos de personas que buscan casa para un animal. Contactas a quien publicó.', 'nota'));
    fotos.append(...muestra.map(retrato));
    const ver = enlace('', 'boton primario', deFuente(fuente)), fuera = enlace('Su sitio', 'boton claro', sitio);
    ver.append(nodo('span', `Ver ${cuantos(n)}`), flecha());
    Object.assign(fuera, { target: '_blank', rel: 'noopener', ariaLabel: `Su sitio: ${fuente}` });
    acciones.append(ver, fuera);
    quien.append(acciones);
    li.append(quien, fotos);
    return li;
  }));
}

// Cómo adoptar: cada paso se ilustra con un animal del día. Es un dibujo de lo que se verá, no un botón.
export function mostrarPasos(animal) {
  const [ficha, salida, mensaje] = document.querySelectorAll('.muestrario');
  const tarjeta = nodo('div', '', 'mini'), datos = nodo('p');
  datos.append(nodo('b', animal.nombre), nodo('span', mayus([animal.edad?.texto, animal.sexo?.toLowerCase()].filter(Boolean).join(', '))));
  tarjeta.append(foto(animal), datos);
  ficha.append(tarjeta);
  const ventana = nodo('div', '', 'ventana'), boton = nodo('p', '', 'boton primario');
  boton.append(nodo('span', `Ver a ${animal.nombre} en ${animal.fuente}`), icono('M13 5h6v6M19 5l-9 9M17 14v5H5V7h5'));
  ventana.append(nodo('small', new URL(animal.url).host), boton);
  salida.append(ventana);
  mensaje.append(nodo('p', `Hola, vi a ${animal.nombre}. ¿Sigue disponible?`, 'globo'), nodo('p', '', 'globo escribe'));
}

export function prepararCopia() {
  $('copiar')?.addEventListener('click', e => copiar(
    `Hola, me interesa adoptar. Quisiera saber:\n${[...document.querySelectorAll('.preguntar li')].map(li => `- ${li.textContent}`).join('\n')}`,
    e.currentTarget));
}

// Ayudar: tres animales listos para enviar por WhatsApp.
export function mostrarDifundir(animales) {
  $('difundir').replaceChildren(...animales.map(a => {
    const li = nodo('li'), envio = enlace('', 'figura', porWhatsApp(a)), nombre = nodo('b', a.nombre);
    Object.assign(envio, { target: '_blank', rel: 'noopener', ariaLabel: `Compartir a ${a.nombre} por WhatsApp` });
    nombre.prepend(icono('M12 15V4m-4 4 4-4 4 4M5 12v8h14v-8'));
    envio.append(silueta(a), nombre);
    li.append(envio);
    return li;
  }));
}

// La silueta que acompaña el encabezado de una página. Si partes.js ya la puso, solo falta que abra la ficha.
export function mostrarCompania(animal) {
  const caja = $('compania'), puesta = caja.firstElementChild;
  if (puesta?.dataset.animal === animal.id) {
    puesta.addEventListener('click', () => abrir(animal, puesta));
    return;
  }
  const nueva = figura(animal, `Conoce a ${animal.nombre}`, true), img = nueva.querySelector('img');
  // El nombre espera a la foto, para que lleguen juntos.
  if (!img.complete) {
    nueva.classList.add('espera');
    for (const fin of ['load', 'error']) img.addEventListener(fin, () => nueva.classList.remove('espera'));
  }
  caja.replaceChildren(nueva);
}

// Cómo adoptar: el atributo "name" deja una sola duda abierta. Aquí todas las respuestas toman el alto
// de la más larga y la lista reserva ese lugar, para que lo de abajo no se mueva al cambiar de una a otra.
export function prepararDudas() {
  const caja = document.querySelector('.dudas');
  if (!caja) return;
  const respuestas = [...caja.querySelectorAll('details p')], medida = nodo('div', '', 'medida');
  medida.ariaHidden = 'true';
  medida.append(...respuestas.map(p => nodo('p', p.textContent)));
  caja.querySelector('.lista-dudas').append(medida);
  new ResizeObserver(() => {
    const alto = Math.max(...[...medida.children].map(p => p.offsetHeight));
    const preguntas = [...caja.querySelectorAll('details')].reduce((t, d) => t + d.firstElementChild.offsetHeight + 1, 0);
    caja.style.setProperty('--respuesta', `${alto}px`);
    caja.style.setProperty('--lista', `${preguntas + alto}px`);
  }).observe(medida);
}

export function mostrarFallo(reintentar) {
  document.body.classList.add('sin-datos');
  const aviso = $('fallo');
  if (!aviso) return;
  aviso.hidden = false;
  aviso.append(nodo('h2', 'No pudimos cargar los animales'), nodo('p', 'Revisa tu conexión a internet.'),
    botonNuevo('Intentar de nuevo', 'boton primario', reintentar));
}

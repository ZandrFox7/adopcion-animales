// Vista: lo que cambia cada día en Inicio, Albergues, Cómo adoptar y Ayudar.
import { $, cuantos, nodo, botonNuevo, enlace, icono, flecha, foto, retrato, silueta, figura, abrir } from './piezas.js';

// Entradas al buscador: el filtro que ponen, su texto y el dibujo de su icono.
const ENTRADAS = [
  ['edad=menos-1', 'Menos de 1 año', 'M12 20v-9M12 13c0-4-3-6-7-6 0 4 3 6 7 6ZM12 11c0-4 3-6 7-6 0 4-3 6-7 6Z'],
  ['edad=1-7', 'De 1 a 7 años', 'M13 3 5 14h6l-1 7 8-11h-6z'],
  ['edad=8-mas', '8 años o más', 'M12 20s-7.500-4.500-7.500-10A4.200 4.200 0 0 1 12 7.500 4.200 4.200 0 0 1 19.500 10c0 5.500-7.500 10-7.500 10Z'],
  ['especie=gato', 'Gatos', 'M5 4v9a7 7 0 0 0 14 0V4l-4 3H9zM9.500 12v.5M14.500 12v.5M12 15.500v.5'],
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
  $('entradas').replaceChildren(...ENTRADAS.map(([filtro, titulo, dibujo]) => {
    const { cuantos: n, animal } = datos(Object.fromEntries(new URLSearchParams(filtro)));
    const li = nodo('li'), a = enlace('', 'entrada', `animales.html?${filtro}`), texto = nodo('span');
    texto.append(icono(dibujo), nodo('b', titulo), nodo('span', cuantos(n)));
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

// Albergues: solo lo que se puede contar en los datos del día.
export function mostrarAlbergues(fuentes) {
  $('albergues').replaceChildren(...fuentes.map(({ fuente, cuantos: n, perros, gatos, ciudades, particular, sitio, muestra }) => {
    const li = nodo('li', '', 'albergue'), datos = nodo('ul', '', 'rasgos'), fotos = nodo('ul', '', 'muestra'), acciones = nodo('p', '', 'acciones');
    const especies = [perros && `${perros} ${perros === 1 ? 'perro' : 'perros'}`, gatos && `${gatos} ${gatos === 1 ? 'gato' : 'gatos'}`,
      n - perros - gatos && `${n - perros - gatos} sin especie indicada`].filter(Boolean);
    datos.append(...[...especies, ...ciudades].map(t => nodo('li', t)));
    fotos.append(...muestra.map(retrato));
    const ver = enlace('', 'boton primario', deFuente(fuente)), fuera = enlace('Su sitio', 'boton claro', sitio);
    ver.append(nodo('span', `Ver ${cuantos(n)}`), flecha());
    Object.assign(fuera, { target: '_blank', rel: 'noopener', ariaLabel: `Su sitio: ${fuente}` });
    acciones.append(ver, fuera);
    li.append(nodo('h2', fuente), nodo('p', particular
      ? 'Avisos de personas que buscan casa para un animal. Contactas a quien publicó.'
      : 'La adopción se coordina en su sitio.', 'nota'), datos, fotos, acciones);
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
  caja.append(medida);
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

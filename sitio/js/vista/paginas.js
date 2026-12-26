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
  $('fecha').textContent = fecha.toLocaleString('es-PE', { timeZone: 'America/Lima', dateStyle: 'long', timeStyle: 'short' });
  $('origenes').textContent = `${fuentes.join(', ')}.`;
}

// El animal en grande con su tarjeta; todo junto abre la ficha.
function protagonista(animal) {
  const li = nodo('li'), boton = botonNuevo('', 'protagonista', () => abrir(animal, boton)), tarjeta = nodo('span', '', 'presenta');
  tarjeta.append(nodo('b', animal.nombre), nodo('span', [animal.edad?.texto, animal.sexo?.toLowerCase()].filter(Boolean).join(', ')),
    nodo('span', animal.fuente), flecha());
  boton.append(silueta(animal, true), tarjeta);
  li.append(boton);
  return li;
}

// Inicio: un protagonista a la vez. Las caras pequeñas cambian quién está delante.
export function mostrarPortada(animales, total, fuentes) {
  const grandes = animales.map(protagonista);
  const caras = animales.map((a, i) => {
    const boton = botonNuevo('', 'cara', () => elegir(i));
    boton.ariaLabel = `Ver a ${a.nombre}`;
    boton.append(silueta(a, true));
    return boton;
  });
  function elegir(elegido) {
    for (const [i, li] of grandes.entries()) {
      li.classList.toggle('activo', i === elegido);
      li.inert = i !== elegido;
      caras[i].ariaPressed = i === elegido;
    }
  }
  elegir(0);
  $('protagonistas').replaceChildren(...grandes);
  $('caras').replaceChildren(...caras.map(cara => {
    const li = nodo('li');
    li.append(cara);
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

// La silueta que acompaña el encabezado de una página.
export function mostrarCompania(animal) {
  if (animal) $('compania').replaceChildren(figura(animal, `Conoce a ${animal.nombre}`, true));
}

export function mostrarFallo(reintentar) {
  document.body.classList.add('sin-datos');
  const aviso = $('fallo');
  if (!aviso) return;
  aviso.hidden = false;
  aviso.append(nodo('h2', 'No pudimos cargar los animales'), nodo('p', 'Revisa tu conexión a internet.'),
    botonNuevo('Intentar de nuevo', 'boton primario', reintentar));
}

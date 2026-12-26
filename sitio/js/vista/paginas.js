// Vista: lo que cambia cada día en Inicio, Albergues, Cómo adoptar y Ayudar.
import { $, mayus, cuantos, nodo, botonNuevo, enlace, icono, flecha, foto, retrato, tarjeta, protagonista, silueta, figura, abrir, copiar, porWhatsApp, presentacion, paraCompartir, LUGAR } from './piezas.js';

// Los grupos que se pueden mirar en Inicio: el filtro que usan y su nombre. El primero empieza elegido.
const GRUPOS = [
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
    const total = nodo('small', n);
    total.append(nodo('span', cuantos(n).replace(/^\d+/, ''), 'oculto'));
    a.append(' ', total);
    li.append(a);
    return li;
  }));
}

// Inicio: tres siluetas delante de la palabra; la más grande, al centro.
export function mostrarPortada(animales, total, fuentes, mayores) {
  $('siluetas').replaceChildren(...animales.map(a => {
    const li = nodo('li');
    li.append(figura(a, a.nombre, true));
    return li;
  }));
  $('resumen').textContent = `${cuantos(total)} de ${fuentes} albergues y sitios de adopción del Perú, en un solo lugar.`;
  $('cifras').replaceChildren(...[[total, 'animales buscan casa'], [fuentes, 'albergues y sitios reunidos'], [mayores, 'tienen 8 años o más'], [1, 'vez al día se actualiza']].map(([n, texto]) => {
    const li = nodo('li');
    li.append(nodo('b', n), nodo('span', texto));
    return li;
  }));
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

// Inicio: se elige un grupo y debajo cambian sus animales: uno en grande y los demás en las tarjetas del listado.
// datos(filtro) da cuántos hay y algunos de ellos.
export function mostrarGrupos(datos) {
  const caja = $('grupos-inicio');
  const elegir = (filtro, titulo) => {
    const { total, animales } = datos(Object.fromEntries(new URLSearchParams(filtro)));
    // En grande va uno con silueta; si en el grupo no hay, el primero con su foto. Se evita a los que ya
    // crecieron y cuya descripción sigue diciendo "tengo 6 meses", porque se lee junto a su edad de hoy.
    const alDia = a => !(a.edad?.anios >= 1 && /\d\s*mes/i.test(a.descripcion));
    const grande = animales.find(a => a.recorte && alDia(a)) || animales.find(alDia) || animales[0];
    $('conoce').replaceChildren(...(grande ? [protagonista(grande)] : []), ...animales.filter(a => a !== grande).map(tarjeta));
    $('ver-grupo').href = `animales.html?${filtro}`;
    $('ver-grupo').firstElementChild.textContent = `Ver los ${total}`;
    $('ver-grupo').ariaLabel = `Ver los ${total}: ${titulo}`;
  };
  caja.append(...GRUPOS.map(([filtro, titulo], i) => {
    const label = nodo('label'), radio = nodo('input');
    Object.assign(radio, { type: 'radio', name: 'grupo', value: filtro, checked: !i });
    radio.addEventListener('change', () => elegir(filtro, titulo));
    label.append(radio, nodo('span', titulo));
    return label;
  }));
  elegir(...GRUPOS[0]);
}

const HUELLA = 'M12 12.500c-2.800 0-5.200 2.600-5.200 4.900 0 1.600 1.200 2.600 2.700 2.600 1 0 1.600-.4 2.500-.4s1.500.4 2.500.4c1.500 0 2.700-1 2.700-2.600 0-2.300-2.400-4.900-5.200-4.900ZM3 11.500a1.700 2.100 0 1 0 3.400 0 1.700 2.100 0 1 0-3.400 0M7.300 6.500a1.700 2.200 0 1 0 3.400 0 1.700 2.200 0 1 0-3.400 0M13.300 6.500a1.700 2.200 0 1 0 3.400 0 1.700 2.200 0 1 0-3.400 0M17.600 11.500a1.700 2.100 0 1 0 3.400 0 1.700 2.100 0 1 0-3.400 0';
const deFuente = fuente => `animales.html?${new URLSearchParams({ fuente })}`;

export function mostrarFuentes(fuentes) {
  $('fuentes').replaceChildren(...fuentes.map(({ fuente, cuantos: n, particular, cara }) => {
    const li = nodo('li'), a = enlace('', '', deFuente(fuente)), rostro = nodo('span', '', 'rostro');
    // Las fotos de particulares no van en Inicio: debajo se dice qué son.
    rostro.append(particular || !cara ? icono(HUELLA) : foto(cara));
    a.append(rostro, nodo('b', fuente), nodo('small', particular ? `${cuantos(n)}, avisos de personas` : cuantos(n)), flecha());
    li.append(a);
    return li;
  }));
}

const varios = (n, uno, muchos) => n && `${n} ${n === 1 ? uno : muchos}`;
const juntar = new Intl.ListFormat('es');

// Albergues: solo lo que se puede contar en los datos del día.
export function mostrarAlbergues(fuentes) {
  $('albergues').replaceChildren(...fuentes.map(({ fuente, cuantos: n, perros, gatos, ciudades, particular, sitio, muestra }) => {
    const li = nodo('li', '', 'albergue'), quien = nodo('div', '', 'quien'), fotos = nodo('ul', '', 'muestra'), acciones = nodo('p', '', 'acciones');
    const callan = n - perros - gatos;
    quien.append(nodo('h2', fuente), nodo('p', callan === n ? `${cuantos(n)}, sin indicar la especie`
      : juntar.format([varios(perros, 'perro', 'perros'), varios(gatos, 'gato', 'gatos'), callan && `${callan} sin especie indicada`].filter(Boolean)), 'cuenta'));
    if (ciudades.length) {
      const lugar = nodo('p', juntar.format(ciudades), 'ciudad');
      lugar.prepend(icono(LUGAR));
      quien.append(lugar);
    }
    if (particular) quien.append(nodo('p', 'Aquí publican personas, no un albergue.', 'nota'));
    fotos.append(...muestra.map(retrato));
    const ver = enlace('', '', deFuente(fuente)), fuera = enlace('Su sitio', '', sitio);
    ver.append(nodo('span', `Ver ${cuantos(n)}`), flecha());
    fuera.append(icono('M8 16 17 7M9.500 7H17v7.500'));
    Object.assign(fuera, { target: '_blank', rel: 'noopener', ariaLabel: `Su sitio: ${fuente}` });
    acciones.append(ver, fuera);
    quien.append(acciones);
    li.append(fotos, quien);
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
    `${document.querySelector('.mensaje p').textContent}\n${[...document.querySelectorAll('.preguntar li')].map(li => `- ${li.textContent}`).join('\n')}`,
    e.currentTarget));
}

// Ayudar: se elige a uno de tres, que aparece en grande, y se ve el mensaje que se enviará.
// "grupos" son los tríos que se van mostrando.
export function mostrarDifundir(grupos) {
  const caja = $('difundir'), leyenda = caja.firstElementChild, grande = document.querySelector('#t-compartir .p-animal');
  let turno = 0, elegido;
  const elegir = animal => {
    elegido = animal;
    grande.replaceChildren(silueta(animal, true));
    $('mensaje').replaceChildren(`${presentacion(animal)} `, nodo('span', new URL(animal.url).host.replace(/^www\./, '')));
    $('enviar').href = porWhatsApp(animal);
  };
  const otros = botonNuevo('', 'otros', () => {
    turno++;
    mostrar();
    caja.querySelector('input').focus({ preventScroll: true });
  });
  otros.append(icono('M20 11a8 8 0 0 0-14.500-3.500L4 9M4 4v5h5M4 13a8 8 0 0 0 14.500 3.500L20 15M20 20v-5h-5'), nodo('span', 'Ver otros'));
  function mostrar() {
    const grupo = grupos[turno % grupos.length];
    caja.replaceChildren(leyenda, ...grupo.map((a, i) => {
      const label = nodo('label'), radio = nodo('input'), cara = nodo('span');
      Object.assign(radio, { type: 'radio', name: 'difundir', value: a.id, checked: !i });
      radio.addEventListener('change', () => elegir(a));
      cara.append(foto(a));
      label.append(radio, cara, nodo('b', a.nombre));
      return label;
    }), ...(grupos.length > 1 ? [otros] : []));
    elegir(grupo[0]);
  }
  $('copiar-mensaje').addEventListener('click', e => copiar(paraCompartir(elegido), e.currentTarget));
  mostrar();
}

// Los demás paneles de Ayudar, cada uno con un animal.
export function mostrarEnPaneles(animales) {
  for (const [i, caja] of [...document.querySelectorAll('.panel:not(#t-compartir) .p-animal')].entries()) {
    if (animales[i]) caja.replaceChildren(silueta(animales[i], true));
  }
}

// Un solo panel abierto a la vez. Cada uno tiene su enlace: ayudar.html#t-donar.
export function abrirPanel(id) {
  const elegido = document.querySelector(`.panel[id="${CSS.escape(id)}"]`);
  if (!elegido) return;
  for (const panel of document.querySelectorAll('.panel')) {
    panel.classList.toggle('abierto', panel === elegido);
    panel.querySelector('h2 button').setAttribute('aria-expanded', panel === elegido);
  }
}
// Uno debajo de otro, al cerrarse el de arriba el elegido subiría fuera de la pantalla: se va adonde quedará su título.
function acercar(panel) {
  const caja = panel.parentElement;
  if (getComputedStyle(caja).flexDirection !== 'column') return;
  const antes = [...caja.children].slice(0, [...caja.children].indexOf(panel)).filter(p => p.offsetParent).length;
  const margen = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  scrollTo({ top: caja.getBoundingClientRect().top + scrollY - margen + antes * (5.75 * parseFloat(getComputedStyle(document.documentElement).fontSize) + parseFloat(getComputedStyle(caja).gap)) });
}
export function prepararPaneles() {
  for (const boton of document.querySelectorAll('.panel h2 button')) {
    const { id } = boton.closest('.panel');
    boton.addEventListener('click', () => {
      if (boton.ariaExpanded === 'true') return;
      abrirPanel(id);
      history.replaceState(history.state, '', `#${id}`);
      acercar(boton.closest('.panel'));
    });
  }
  const seguir = () => abrirPanel(location.hash.slice(1));
  addEventListener('hashchange', seguir);
  seguir();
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

// Vista: dibuja la página y avisa de lo que hace la persona. No sabe de dónde salen los datos.
const $ = id => document.getElementById(id);
const FILTROS = ['q', 'especie', 'edad', 'tamano', 'sexo', 'ciudad', 'fuente'];
const GRUPOS = {
  especie: { titulo: 'Especie', opciones: { '': 'Todas', perro: 'Perros', gato: 'Gatos', 'sin-dato': 'Sin indicar' } },
  edad: { titulo: 'Edad', opciones: { '': 'Todas', 'menos-1': 'Menos de 1 año', '1-7': 'De 1 a 7 años', '8-mas': '8 años o más', 'sin-dato': 'Sin indicar' } },
  tamano: { titulo: 'Tamaño', opciones: { '': 'Todos', pequeño: 'Pequeño', mediano: 'Mediano', grande: 'Grande', 'sin-dato': 'Sin indicar' } },
  sexo: { titulo: 'Sexo', opciones: { '': 'Todos', Hembra: 'Hembra', Macho: 'Macho', 'sin-dato': 'Sin indicar' } },
  ciudad: { titulo: 'Ciudad', opciones: { '': 'Todas' } },
  fuente: { titulo: 'Publicado por', opciones: { '': 'Todos' } },
};
// Entradas al buscador: el filtro que ponen, sus textos y el dibujo de su icono.
const ETAPAS = [
  [{ edad: 'menos-1' }, 'Menos de 1 año', 'Con todo por aprender a tu lado', 'M12 20v-9M12 13c0-4-3-6-7-6 0 4 3 6 7 6ZM12 11c0-4 3-6 7-6 0 4-3 6-7 6Z'],
  [{ edad: '1-7' }, 'De 1 a 7 años', 'Con su carácter ya formado', 'M13 3 5 14h6l-1 7 8-11h-6z'],
  [{ edad: '8-mas' }, '8 años o más', 'Para compartir días tranquilos', 'M12 20s-7.500-4.500-7.500-10A4.200 4.200 0 0 1 12 7.500 4.200 4.200 0 0 1 19.500 10c0 5.500-7.500 10-7.500 10Z'],
  [{ especie: 'gato' }, 'Gatos', 'También esperan a alguien', 'M5 4v9a7 7 0 0 0 14 0V4l-4 3H9zM9.500 12v.5M14.500 12v.5M12 15.500v.5'],
];
const POR_TANDA = 30;
const CAMPOS = {
  peso: 'Peso', nacimiento: 'Nacimiento', actividad: 'Actividad', salud: 'Salud', vacunas: 'Vacunas',
  esterilizacion: 'Esterilización', personalidad: 'Personalidad', compatibilidad: 'Compatibilidad',
  llegada_albergue: 'Llegó al albergue', aviso: 'Fecha del aviso', mesFoto: 'Fecha de la foto',
};
// Lo primero que se mira en la ficha: título, dato y dibujo de su icono.
const CLAVES = [
  ['Edad', a => mayus(a.edad?.texto), () => 'M4 6.500h16V20H4zM4 11h16M8.500 4v4M15.500 4v4'],
  ['Tamaño', a => a.tamano, () => 'M2.500 8h19v8h-19zM7 8v3.500M12 8v4.500M17 8v3.500'],
  ['Sexo', a => a.sexo, a => a.sexo === 'Macho'
    ? 'M4 14.500a5.500 5.500 0 1 0 11 0 5.500 5.500 0 1 0-11 0M13.500 10.500 20 4M15 4h5v5'
    : 'M6.500 9a5.500 5.500 0 1 0 11 0 5.500 5.500 0 1 0-11 0M12 14.500V21M9 18h6'],
  ['Ciudad', a => a.ciudad, () => 'M12 21s-7-5.800-7-11.200a7 7 0 0 1 14 0C19 15.200 12 21 12 21ZM9.500 9.800a2.500 2.500 0 1 0 5 0 2.500 2.500 0 1 0-5 0'],
];
const form = $('filtros'), ficha = $('ficha'), carrusel = $('carrusel');
const mayus = t => t ? t[0].toUpperCase() + t.slice(1) : '';
const DATOS = { especie: 'especie', edad: 'edad', tamano: 'tamaño', sexo: 'sexo', ciudad: 'ciudad' };
const enLista = new Intl.ListFormat('es', { type: 'disjunction' });
const cuantos = n => `${n} ${n === 1 ? 'animal' : 'animales'}`;

let visibles = [], mostrados = 0, primeroAntiguo = -1, abierto = null, omitidos = [], alAbrir = () => {}, alCerrar = () => {};

// Siempre textContent: los textos vienen de otro sitio y nunca deben tratarse como HTML.
function nodo(etiqueta, texto, clase) {
  const e = document.createElement(etiqueta);
  if (texto) e.textContent = texto;
  if (clase) e.className = clase;
  return e;
}

function botonNuevo(texto, clase, accion) {
  const b = nodo('button', texto, clase);
  b.type = 'button';
  if (accion) b.addEventListener('click', accion);
  return b;
}

function foto(animal, { grande = false, pronto = false } = {}) {
  if (!animal.foto) return nodo('span', 'Sin foto', 'sinfoto');
  const img = nodo('img');
  if (!pronto) img.loading = 'lazy';
  img.alt = '';
  img.src = grande && animal.foto_grande || animal.foto;
  return img;
}

function icono(dibujo) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), path = document.createElementNS(svg.namespaceURI, 'path');
  svg.setAttribute('viewBox', '0 0 24 24');
  path.setAttribute('d', dibujo);
  svg.append(path);
  const caja = nodo('i');
  caja.append(svg);
  return caja;
}
const flecha = () => icono('M5 12h14m-6-6 6 6-6 6');

// El animal sin fondo. Si no hay recorte, su foto completa: la página nunca depende de ellos.
function silueta(animal, pronto = false) {
  if (!animal.recorte) {
    const img = foto(animal, { grande: true, pronto });
    img.classList.add('sin-recorte');
    return img;
  }
  const img = nodo('img', '', 'silueta');
  if (!pronto) img.loading = 'lazy';
  img.alt = '';
  img.src = animal.recorte.foto;
  return img;
}

const rasgos = a => mayus([a.edad?.texto, a.sexo?.toLowerCase(), a.tamano?.toLowerCase()].filter(Boolean).join(', '));

// Las primeras frases de su descripción, sin cortar palabras.
function extracto(texto, largo) {
  const limpio = texto.replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, '').replace(/([^\s.,;:!?…])\s*\n+/g, '$1. ').replace(/\s+/g, ' ').trim();
  if (limpio.length <= largo) return limpio;
  const corte = limpio.slice(0, largo), frase = Math.max(corte.lastIndexOf('. '), corte.lastIndexOf('! '), corte.lastIndexOf('? '));
  return frase > largo * 0.4 ? corte.slice(0, frase + 1) : `${corte.slice(0, corte.lastIndexOf(' ')).replace(/[\s.,;:]+$/, '')}…`;
}

function retrato(animal) {
  const li = nodo('li'), boton = botonNuevo('', '', () => alAbrir(animal, boton));
  const marco = nodo('span', '', 'marco');
  marco.append(foto(animal, { pronto: true }));
  boton.append(marco, nodo('b', animal.nombre));
  li.append(boton);
  return li;
}

function tarjeta(animal) {
  const li = nodo('li'), boton = botonNuevo('', 'tarjeta', () => alAbrir(animal, boton));
  boton.dataset.id = animal.id;
  const marco = nodo('span', '', 'marco'), pie = nodo('span', '', 'pie');
  marco.append(foto(animal));
  // Asoma al pasar el cursor: lo que ayuda a decidir si abrir la ficha.
  // El lector de pantalla la salta, para decir primero el nombre: el texto completo está en la ficha.
  const asoma = nodo('span', extracto(animal.descripcion || 'Sin descripción publicada.', 130), 'asoma');
  asoma.ariaHidden = 'true';
  marco.append(asoma);
  if (animal.antiguo) marco.append(nodo('span', antiguedad(animal), 'antiguo'));
  pie.append(nodo('b', animal.nombre), nodo('span', rasgos(animal) || 'Edad sin indicar'),
    nodo('span', [animal.fuente, animal.ciudad].filter(Boolean).join(', '), 'origen'), flecha());
  boton.append(marco, pie);
  li.append(boton);
  return li;
}

const mesDe = publicado => new Date(`${publicado.slice(0, 7)}-15T12:00:00`)
  .toLocaleDateString('es-PE', { month: 'long', year: 'numeric' });

// Callejeritos solo permite saber el mes en que se subió la foto.
const antiguedad = ({ publicado }) => `${publicado.length === 7 ? 'Foto' : 'Aviso'} de ${mesDe(publicado)}`;

function separador() {
  const li = nodo('li', '', 'separador'), n = visibles.length - primeroAntiguo;
  li.append(nodo('h3', n === 1 ? '1 aviso de más de seis meses' : `${n} avisos de más de seis meses`),
    nodo('p', 'Siguen publicados, pero algunos animales quizá ya encontraron hogar. Pregunta primero si siguen disponibles.'));
  return li;
}

function agregarTanda() {
  const nodos = visibles.slice(mostrados, mostrados + POR_TANDA)
    .flatMap((a, i) => mostrados + i === primeroAntiguo ? [separador(), tarjeta(a)] : tarjeta(a));
  $('lista').append(...nodos);
  mostrados = Math.min(mostrados + POR_TANDA, visibles.length);
  const faltan = visibles.length - mostrados;
  $('mas').hidden = !faltan;
  $('mas').textContent = `Mostrar ${Math.min(faltan, POR_TANDA)} más`;
  return nodos.find(n => n.querySelector('button'));
}

// Primero la foto chica, que ya suele estar cargada, y luego la grande. La ventana toma la forma de
// la foto para mostrarla entera, con la firma de quien la tomó; si sobra espacio, lo llena ella misma.
function ponerFoto(animal) {
  const imagen = $('d-foto'), fondo = $('d-fondo');
  for (const e of [imagen, fondo]) {
    e.removeAttribute('src');
    e.hidden = !animal.foto;
  }
  $('d-sinfoto').hidden = !!animal.foto;
  ficha.style.setProperty('--p', animal.proporcion || .8);
  imagen.alt = `Foto de ${animal.nombre}`;
  if (!animal.foto) return;
  imagen.src = fondo.src = animal.foto;
  if (!animal.foto_grande) return;
  const grande = new Image();
  grande.src = animal.foto_grande;
  grande.decode().then(() => { if (abierto === animal) imagen.src = grande.src; }).catch(() => {});
}

function llenarFicha(animal, parecidos) {
  abierto = animal;
  ponerFoto(animal);
  $('d-nombre').textContent = $('d-corto').textContent = animal.nombre;
  // Los nombres largos van en letra más chica, para no partir palabras.
  $('d-nombre').style.setProperty('--largo', Math.max(...animal.nombre.split(/\s+/).map(p => p.length), animal.nombre.length / 2, 5));
  $('d-origen').textContent = `${mayus(animal.especie) || 'Especie sin indicar'}, publicado por ${animal.fuente}`;
  // Quien publica por su cuenta a veces olvida retirar el aviso: mejor decir de cuándo es.
  $('d-aviso').hidden = !animal.antiguo;
  $('d-aviso').textContent = animal.antiguo ? `${antiguedad(animal)}. Tiene más de seis meses: quizá ya encontró hogar.` : '';
  $('d-claves').replaceChildren(...CLAVES.filter(([, dato]) => dato(animal)).map(([titulo, dato, dibujo]) => {
    const fila = nodo('div');
    const termino = nodo('dt', titulo);
    termino.prepend(icono(dibujo(animal)));
    fila.append(termino, nodo('dd', dato(animal)));
    return fila;
  }));
  const faltan = CLAVES.filter(([, dato]) => !dato(animal)).map(([titulo]) => titulo.toLowerCase());
  $('d-falta').hidden = !faltan.length;
  $('d-falta').textContent = `${animal.fuente} no indica su ${enLista.format(faltan)}.`;
  $('d-texto').textContent = animal.descripcion ||
    `${faltan.length ? 'Tampoco' : `${animal.fuente} no`} publicó una descripción. Pregúntale por su carácter y sus cuidados.`;
  // La fecha de los avisos antiguos ya está arriba, en grande.
  const datos = { ...animal };
  if (!animal.antiguo) datos[animal.publicado?.length === 7 ? 'mesFoto' : 'aviso'] = animal.publicado ? mesDe(animal.publicado) : 'No indica';
  $('d-datos').replaceChildren(...Object.entries(CAMPOS)
    .filter(([campo]) => datos[campo])
    .map(([campo, titulo]) => {
      const fila = nodo('div');
      fila.append(nodo('dt', titulo), nodo('dd', mayus(datos[campo])));
      return fila;
    }));
  $('d-mas').hidden = !$('d-datos').children.length;
  $('d-url').firstElementChild.textContent = `Ver ${animal.particular ? 'aviso' : `a ${animal.nombre}`} en ${animal.fuente}`;
  $('d-salida').textContent = animal.particular
    ? 'Se abre su aviso. Allí contactas a quien publicó.'
    : 'Se abre su sitio. Allí coordinas la adopción.';
  const original = animal.url.startsWith('https://') ? animal.url : '#', otras = (animal.fotos?.length || 0) - 1;
  $('d-url').href = $('d-fotos').href = original;
  $('d-fotos').hidden = otras < 1;
  $('d-fotos').textContent = `${otras} ${otras === 1 ? 'foto' : 'fotos'} más en ${animal.fuente}`;
  $('d-compartir').href = 'https://wa.me/?text=' +
    encodeURIComponent(`${animal.nombre} busca un hogar. Mira su publicación: ${animal.url}`);
  $('d-otros').hidden = !parecidos.length;
  $('parecidos').replaceChildren(...parecidos.map(retrato));
  const i = visibles.indexOf(animal);
  $('d-puesto').textContent = i < 0 ? '' : `${i + 1} de ${visibles.length}`;
  $('anterior').hidden = $('siguiente').hidden = i < 0;
  $('anterior').disabled = i <= 0;
  $('siguiente').disabled = i >= visibles.length - 1;
  ficha.classList.remove('baja');
  ficha.scrollTop = $('d-nombre').parentElement.scrollTop = 0;
}

// La foto elegida crece hasta la ficha, en los navegadores que lo permiten.
function conTransicion(imagen, cambio) {
  if (!imagen || !document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    cambio();
    return;
  }
  imagen.style.viewTransitionName = 'foto';
  const t = document.startViewTransition(() => {
    imagen.style.viewTransitionName = '';
    cambio();
    $('d-foto').style.viewTransitionName = 'foto';
  });
  t.ready.catch(() => {});
  t.finished.finally(() => { $('d-foto').style.viewTransitionName = ''; });
}

// Al pasar de un animal a otro, el nuevo entra desde el lado hacia el que se avanza.
function entrar(lado) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (const e of [$('d-foto'), $('d-nombre').parentElement]) {
    e.animate([{ opacity: 0, translate: `${lado * 28}px` }, {}], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
  }
}

function vecino(paso) {
  const siguiente = visibles[visibles.indexOf(abierto) + paso];
  if (siguiente) alAbrir(siguiente);
}

function moverCarrusel(paso) {
  const ancho = carrusel.children[1].offsetLeft - carrusel.children[0].offsetLeft;
  carrusel.scrollBy({ left: paso * ancho, behavior: 'smooth' });
}

export const vista = {
  filtros() {
    const datos = new FormData(form);
    return Object.fromEntries(FILTROS.map(f => [f, datos.get(f) || '']));
  },

  ponerFiltros(valores = {}) {
    for (const f of FILTROS) {
      if (valores[f] === undefined) continue;
      if (f === 'q') form.elements.q.value = valores.q;
      else for (const r of form.querySelectorAll(`[name=${f}]`)) {
        r.checked = r.value === (valores[f] in GRUPOS[f].opciones ? valores[f] : '');
        // El formulario no cuenta las opciones apagadas, y con los filtros nuevos esta puede tener animales.
        if (r.checked) r.disabled = false;
      }
    }
  },

  // Dibuja los filtros. Las ciudades y las fuentes dependen de los datos.
  mostrarOpciones({ ciudad, fuente }) {
    for (const c of ciudad) GRUPOS.ciudad.opciones[c] = c;
    GRUPOS.ciudad.opciones['sin-dato'] = 'Sin indicar';
    for (const f of fuente) GRUPOS.fuente.opciones[f] = f;
    $('grupos').replaceChildren(...Object.entries(GRUPOS).map(([campo, { titulo, opciones }]) => {
      const grupo = nodo('fieldset');
      grupo.append(nodo('legend', titulo), ...Object.entries(opciones).map(([valor, texto]) => {
        const label = nodo('label'), radio = nodo('input'), caja = nodo('span', texto);
        Object.assign(radio, { type: 'radio', name: campo, value: valor, checked: !valor });
        if (valor) caja.append(nodo('small'));
        label.append(radio, caja);
        return label;
      }));
      return grupo;
    }));
  },

  alFiltrar(accion) {
    $('animales').addEventListener('input', accion);
    form.addEventListener('submit', e => { e.preventDefault(); document.activeElement.blur(); });
    const poner = valores => { this.ponerFiltros(valores); accion(); $('cuenta').focus({ preventScroll: true }); };
    // Perro o gato, a la vista en pantallas chicas. No mueve el foco, para poder comparar.
    $('especies').addEventListener('click', e => {
      const boton = e.target.closest('button');
      if (!boton) return;
      this.ponerFiltros({ especie: boton.dataset.valor });
      accion();
    });
    // Dentro del panel no se cierra ni se mueve nada: se puede seguir eligiendo.
    $('limpiar').addEventListener('click', () => {
      this.ponerFiltros(Object.fromEntries(FILTROS.map(f => [f, ''])));
      accion();
      form.querySelector('input[type=radio]').focus();
    });
    $('sin-datos').addEventListener('click', e => {
      const boton = e.target.closest('button');
      if (boton) poner(omitidos.find(o => o.campo === boton.dataset.campo).filtros);
    });
    for (const zona of [$('vacio'), $('elegidos')]) {
      zona.addEventListener('click', e => {
        const boton = e.target.closest('button');
        if (boton?.dataset.campo) poner({ [boton.dataset.campo]: boton.dataset.valor });
        else if (boton) poner(Object.fromEntries(FILTROS.map(f => [f, ''])));
      });
    }
  },

  // Si se filtra con la lista ya avanzada, vuelve al primer resultado.
  volverAlInicio() {
    const falta = $('resultados').getBoundingClientRect().top - 80;
    if (falta < -1) scrollBy({ top: falta, behavior: 'instant' });
  },

  irAResultados() {
    $('resultados').scrollIntoView({ behavior: 'instant' });
  },

  // alAbrir(animal, boton) se llama al elegir un animal; alCerrar(), al salir de su ficha.
  alElegir(abrir, cerrar) {
    alAbrir = abrir;
    alCerrar = cerrar;
  },

  mostrarFecha(fecha, fuentes) {
    $('fecha').textContent = mayus(fecha.toLocaleString('es-PE', { timeZone: 'America/Lima', dateStyle: 'long', timeStyle: 'short' }));
    $('origenes').textContent = `${fuentes.join(', ')}.`;
  },

  // Portada: tres siluetas delante de la palabra; la más grande, al centro.
  mostrarPortada(animales, total, fuentes) {
    $('siluetas').replaceChildren(...animales.map(a => {
      const li = nodo('li'), boton = botonNuevo('', '', () => alAbrir(a, boton));
      boton.append(silueta(a, true), nodo('b', a.nombre));
      li.append(boton);
      return li;
    }));
    $('resumen').textContent = `${cuantos(total)} de ${fuentes} albergues y sitios de adopción del Perú, en un solo lugar.`;
    $('d-fuentes').textContent = `${fuentes} albergues y sitios de adopción`;
  },

  mostrarCarrusel(animales) {
    carrusel.replaceChildren(...animales.map(a => {
      const li = nodo('li'), boton = botonNuevo('', 'asomado', () => alAbrir(a, boton));
      const figura = nodo('span', '', 'figura'), texto = nodo('span', '', 'texto');
      figura.append(silueta(a));
      texto.append(nodo('b', a.nombre), nodo('span', rasgos(a)), flecha());
      boton.append(figura, texto);
      li.append(boton);
      return li;
    }));
    const limites = () => {
      $('hoy-antes').disabled = carrusel.scrollLeft < 8;
      $('hoy-despues').disabled = carrusel.scrollLeft > carrusel.scrollWidth - carrusel.clientWidth - 8;
    };
    carrusel.addEventListener('scroll', limites, { passive: true });
    limites();
  },

  // Siluetas sueltas que acompañan a otras secciones.
  mostrarCompania(lugares) {
    for (const [lugar, animal] of Object.entries(lugares)) {
      if (!animal) continue;
      const boton = botonNuevo('', '', () => alAbrir(animal, boton));
      boton.append(silueta(animal), nodo('b', `Conoce a ${animal.nombre}`));
      $(lugar).replaceChildren(boton);
    }
  },

  // datos(filtro) da cuántos animales hay y cuál los representa.
  mostrarEtapas(datos, accion) {
    $('puertas').replaceChildren(...ETAPAS.map(([filtro, titulo, frase, dibujo]) => {
      const { cuantos: n, animal } = datos(filtro);
      const boton = botonNuevo('', 'puerta aparece', () => {
        this.ponerFiltros({ ...Object.fromEntries(FILTROS.map(f => [f, ''])), ...filtro });
        accion();
        $('animales').scrollIntoView();
        $('cuenta').focus({ preventScroll: true });
      });
      const texto = nodo('span');
      texto.append(icono(dibujo), nodo('b', titulo), nodo('span', frase), nodo('span', `Ver ${cuantos(n)}`, 'ver'));
      if (animal) boton.append(foto(animal, { grande: true }));
      boton.append(texto);
      return boton;
    }));
  },

  // Solo cifras contadas en los datos del día.
  mostrarCifras(cifras) {
    $('numeros').replaceChildren(...cifras.map(([numero, texto]) => {
      const caja = nodo('div', '', 'aparece');
      caja.append(nodo('dt', texto), nodo('dd', String(numero)));
      return caja;
    }));
  },

  mostrarRetirado(si) {
    $('retirado').hidden = !si;
    if (si) $('animales').scrollIntoView({ behavior: 'instant' });
  },

  mostrarCarga() {
    $('lista').replaceChildren(...Array.from({ length: 6 }, () => nodo('li', '', 'espera')));
  },

  mostrarError(reintentar) {
    document.body.classList.add('sin-datos');
    $('cuenta').textContent = '';
    $('fallo').hidden = false;
    $('reintentar').addEventListener('click', reintentar);
    $('lista').replaceChildren();
    $('lista').removeAttribute('aria-busy');
    $('vacio').replaceChildren(nodo('h3', 'No se pudo cargar la lista'),
      nodo('p', 'Revisa tu conexión a internet y vuelve a intentarlo.'), botonNuevo('Intentar de nuevo', 'boton claro', reintentar));
    $('vacio').hidden = false;
  },

  // contar(campo, valor) dice cuántos animales quedarían al cambiar solo ese filtro.
  // sinIndicar: por cada dato pedido, cuántos quedan fuera porque su fuente no lo publica.
  mostrarLista(animales, total, { contar, sinIndicar }) {
    visibles = animales;
    mostrados = 0;
    primeroAntiguo = animales.findIndex(a => a.antiguo);
    const f = this.filtros(), n = animales.length;
    const activos = FILTROS.filter(c => f[c]);
    const nombre = c => c === 'q' ? `“${f.q}”` : f[c] === 'sin-dato' ? `${GRUPOS[c].titulo} sin indicar` : GRUPOS[c].opciones[f[c]];
    for (const radio of form.querySelectorAll('input[type=radio]')) {
      const c = radio.value && contar(radio.name, radio.value);
      if (radio.value) radio.nextElementSibling.lastChild.textContent = c;
      radio.disabled = c === 0 && !radio.checked;
    }
    $('activos').textContent = activos.filter(c => c !== 'q').length || '';
    $('cuenta').textContent = activos.length ? `${n} de ${cuantos(total)}` : `${cuantos(total)} buscan casa`;
    $('cuenta-voz').textContent = $('cuenta').textContent; // el título no puede ser a la vez aviso para lectores de pantalla
    $('limpiar').hidden = !activos.length;
    $('ver-panel').textContent = n ? `Ver ${cuantos(n)}` : 'Ningún animal coincide';
    // Cada filtro puesto se puede quitar por separado.
    $('elegidos').replaceChildren(...activos.map(c => {
      const b = this.botonDeFiltro(nombre(c), c, '', 'elegido');
      b.ariaLabel = `Quitar ${nombre(c)}`;
      return b;
    }), ...(activos.length > 1 ? [botonNuevo('Quitar todos', 'enlace')] : []));
    for (const b of $('especies').children) {
      b.setAttribute('aria-pressed', b.dataset.valor === f.especie);
      b.lastElementChild.textContent = contar('especie', b.dataset.valor);
    }
    omitidos = sinIndicar;
    $('sin-datos').replaceChildren(...omitidos.map(({ campo, cuantos: otros }) => {
      const p = nodo('p', `${otros === 1 ? '1 animal más no indica' : `${otros} animales más no indican`} su ${DATOS[campo]}. `);
      const b = this.botonDeFiltro(otros === 1 ? 'Verlo' : 'Verlos', campo, 'sin-dato', 'enlace');
      b.ariaLabel = `${b.textContent}: no ${otros === 1 ? 'indica' : 'indican'} su ${DATOS[campo]}`;
      p.append(b);
      return p;
    }));
    $('lista').removeAttribute('aria-busy');
    $('lista').replaceChildren();
    $('vacio').hidden = !!n;
    if (!n) {
      const salidas = activos.map(c => [c, contar(c, '')]).filter(([, quedan]) => quedan)
        .map(([c, quedan]) => this.botonDeFiltro(`Quitar ${nombre(c)} (${cuantos(quedan)})`, c, '', 'boton claro'));
      $('vacio').replaceChildren(nodo('h3', 'Ningún animal cumple todo a la vez'),
        nodo('p', salidas.length ? 'Quita uno de estos filtros para volver a ver animales.' : 'Prueba con otra palabra o quita los filtros.'),
        ...salidas, botonNuevo('Quitar todos los filtros', 'boton claro'));
    }
    agregarTanda();
  },

  botonDeFiltro(texto, campo, valor, clase) {
    const boton = botonNuevo(texto, clase);
    Object.assign(boton.dataset, { campo, valor });
    return boton;
  },

  mostrarFicha(animal, parecidos, origen) {
    if (ficha.open) {
      const lado = visibles.indexOf(animal) < visibles.indexOf(abierto) ? -1 : 1;
      llenarFicha(animal, parecidos);
      $('d-nombre').focus();
      entrar(lado);
      return;
    }
    conTransicion(animal.foto && origen?.querySelector('img'), () => {
      llenarFicha(animal, parecidos);
      ficha.showModal();
      $('d-nombre').focus();
    });
  },

  cerrarFicha() {
    if (ficha.open) ficha.close();
  },
};

$('mas').addEventListener('click', () => agregarTanda()?.querySelector('button').focus({ preventScroll: true }));
$('hoy-antes').addEventListener('click', () => moverCarrusel(-1));
$('hoy-despues').addEventListener('click', () => moverCarrusel(1));
$('menu').addEventListener('click', e => { if (e.target.closest('a') && $('menu').matches(':popover-open')) $('menu').hidePopover(); });
$('anterior').addEventListener('click', () => vecino(-1));
$('siguiente').addEventListener('click', () => vecino(1));
$('cerrar').addEventListener('click', () => ficha.close());
ficha.addEventListener('click', e => { if (e.target === ficha) ficha.close(); });
ficha.addEventListener('close', () => { abierto = null; alCerrar(); });
// Al bajar, el nombre pasa a la barra de la ficha.
new IntersectionObserver(([e]) => ficha.classList.toggle('baja', !e.isIntersecting && ficha.open), { root: ficha, rootMargin: '-64px 0px 0px' })
  .observe($('d-nombre'));
// En pantallas táctiles, deslizar la foto pasa al animal de al lado.
let toque = null;
$('d-foto').parentElement.addEventListener('touchstart', ({ touches: [t, otro] }) => { toque = otro ? null : [t.clientX, t.clientY]; }, { passive: true });
$('d-foto').parentElement.addEventListener('touchend', ({ changedTouches: [t] }) => {
  const x = toque ? t.clientX - toque[0] : 0, y = toque ? t.clientY - toque[1] : 0;
  if (Math.abs(x) > 50 && Math.abs(x) > 2 * Math.abs(y)) vecino(x < 0 ? 1 : -1);
});
// Con el menú o los filtros abiertos, el tabulador da la vuelta dentro del panel.
for (const panel of [$('menu'), form]) {
  panel.addEventListener('keydown', e => {
    if (e.key !== 'Tab' || !panel.matches(':popover-open')) return;
    const paradas = [...panel.querySelectorAll('a, button, input:checked')].filter(p => p.checkVisibility());
    const orilla = paradas.at(e.shiftKey ? 0 : -1);
    if (document.activeElement !== orilla) return;
    e.preventDefault();
    paradas.at(e.shiftKey ? -1 : 0).focus();
  });
}
// Si la ventana se agranda con un panel abierto, vuelve a su lugar en la página.
matchMedia('(min-width:1081px)').addEventListener('change', e => {
  if (e.matches) for (const panel of [$('menu'), form]) if (panel.matches(':popover-open')) panel.hidePopover();
});
ficha.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') vecino(-1);
  if (e.key === 'ArrowRight') vecino(1);
});

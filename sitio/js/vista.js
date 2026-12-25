// Vista: dibuja la página y avisa de lo que hace la persona. No sabe de dónde salen los datos.
const $ = id => document.getElementById(id);
const FILTROS = ['q', 'especie', 'sexo', 'tamano', 'fuente'];
const POR_TANDA = 40;
const CAMPOS = {
  peso: 'Peso', nacimiento: 'Nacimiento', actividad: 'Actividad', salud: 'Salud', vacunas: 'Vacunas',
  esterilizacion: 'Esterilización', personalidad: 'Personalidad', compatibilidad: 'Compatibilidad',
  llegada_albergue: 'Llegó al albergue', ciudad: 'Ciudad', fuente: 'Publicado por',
};
const form = $('filtros'), ficha = $('ficha');
const mayus = t => t ? t[0].toUpperCase() + t.slice(1) : '';
const cuantos = n => `${n} ${n === 1 ? 'animal' : 'animales'}`;

let visibles = [], mostrados = 0, abierto = null, alAbrir = () => {}, alCerrar = () => {};

// Siempre textContent: los textos vienen de otro sitio y nunca deben tratarse como HTML.
function nodo(etiqueta, texto, clase) {
  const e = document.createElement(etiqueta);
  if (texto) e.textContent = texto;
  if (clase) e.className = clase;
  return e;
}

function tarjeta(animal, { resumida = false, pronto = false } = {}) {
  const li = nodo('li'), boton = nodo('button'), marco = nodo('span', '', 'marco');
  boton.type = 'button';
  boton.dataset.id = animal.id;
  if (animal.foto) {
    const img = nodo('img');
    if (!pronto) img.loading = 'lazy';
    img.alt = '';
    img.src = animal.foto;
    marco.append(img);
  } else {
    marco.append(nodo('span', 'Sin foto', 'sinfoto'));
  }
  boton.append(marco, nodo('b', animal.nombre));
  if (!resumida) {
    const rasgos = [mayus(animal.especie), animal.sexo, animal.tamano].filter(Boolean).join(' · ');
    boton.append(nodo('span', rasgos, 'rasgos'), nodo('span', animal.fuente, 'origen'));
  }
  boton.addEventListener('click', () => alAbrir(animal, boton));
  li.append(boton);
  return li;
}

// Quien publica por su cuenta a veces olvida retirar el aviso: mejor decir de cuándo es.
function avisoDeFecha({ publicado }) {
  if (!publicado) return '';
  if (publicado.length === 7) { // solo se sabe el mes
    const mes = new Date(`${publicado}-15T12:00:00`).toLocaleDateString('es-PE', { month: 'long', year: 'numeric' });
    return `Foto publicada en ${mes}. Confirma que siga disponible.`;
  }
  const fecha = new Date(`${publicado}T12:00:00`)
    .toLocaleDateString('es-PE', { dateStyle: 'long' });
  return `Aviso publicado el ${fecha}. Confirma que siga disponible.`;
}

function agregarTanda() {
  const tanda = visibles.slice(mostrados, mostrados + POR_TANDA);
  $('lista').append(...tanda.map(a => tarjeta(a)));
  mostrados += tanda.length;
  const faltan = visibles.length - mostrados;
  $('mas').hidden = !faltan;
  $('mas').textContent = `Mostrar ${Math.min(faltan, POR_TANDA)} más`;
}

function llenarFicha(animal) {
  abierto = animal;
  $('d-nombre').textContent = animal.nombre;
  $('d-rasgos').textContent = [mayus(animal.especie), animal.sexo, animal.tamano, animal.edad_publicada]
    .filter(Boolean).join(' · ');
  $('d-texto').textContent = animal.descripcion;
  $('d-foto').hidden = !animal.foto;
  $('d-sinfoto').hidden = !!animal.foto;
  if (animal.foto) $('d-foto').src = animal.foto;
  $('d-foto').alt = `Foto de ${animal.nombre}`;
  $('d-datos').replaceChildren(...Object.entries(CAMPOS)
    .filter(([campo]) => animal[campo])
    .map(([campo, titulo]) => {
      const fila = nodo('div');
      fila.append(nodo('dt', titulo), nodo('dd', mayus(animal[campo])));
      return fila;
    }));
  $('d-aviso').textContent = avisoDeFecha(animal);
  $('d-aviso').hidden = !animal.publicado;
  $('d-url').textContent = `Ver ficha y adoptar en ${animal.fuente}`;
  $('d-url').href = animal.url.startsWith('https://') ? animal.url : '#';
  $('d-compartir').href = 'https://wa.me/?text=' +
    encodeURIComponent(`${animal.nombre} busca un hogar. Mira su ficha: ${animal.url}`);
  const i = visibles.indexOf(animal);
  $('anterior').disabled = i <= 0;
  $('siguiente').disabled = i < 0 || i >= visibles.length - 1;
  ficha.querySelector('.d-texto').scrollTop = 0;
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

function vecino(paso) {
  const siguiente = visibles[visibles.indexOf(abierto) + paso];
  if (siguiente) alAbrir(siguiente);
}

export const vista = {
  filtros() {
    const datos = new FormData(form);
    return Object.fromEntries(FILTROS.map(f => [f, datos.get(f) || '']));
  },

  ponerFiltros(valores = {}) {
    for (const f of FILTROS) {
      if (valores[f] === undefined) continue;
      form.elements[f].value = valores[f];
      if (form.elements[f].value !== valores[f]) form.elements[f].value = ''; // un valor que ya no existe
    }
  },

  mostrarFuentes(fuentes) {
    form.elements.fuente.append(...fuentes.map(f => nodo('option', f)));
  },

  mostrarCuentas(cuentas) {
    for (const e of document.querySelectorAll('[data-cuenta]')) e.textContent = cuentas[e.dataset.cuenta];
    $('sin-especie').hidden = !cuentas['sin-dato'];
  },

  alFiltrar(accion) {
    form.addEventListener('input', accion);
    $('especies').addEventListener('change', accion);
    form.addEventListener('submit', e => { e.preventDefault(); document.activeElement.blur(); });
    const limpiar = () => { this.ponerFiltros(Object.fromEntries(FILTROS.map(f => [f, '']))); accion(); $('cuenta').focus({ preventScroll: true }); };
    $('limpiar').addEventListener('click', limpiar);
    $('vacio').addEventListener('click', e => { if (e.target.closest('button')) limpiar(); });
    for (const b of document.querySelectorAll('[data-especie]')) {
      b.addEventListener('click', () => {
        this.ponerFiltros({ q: '', sexo: '', tamano: '', fuente: '', especie: b.dataset.especie });
        accion();
        $('animales').scrollIntoView();
      });
    }
  },

  // Si se filtra con la lista ya avanzada, vuelve al primer resultado.
  volverAlInicio() {
    const tapado = form.getBoundingClientRect().bottom - $('cuenta').parentElement.getBoundingClientRect().top;
    if (tapado > 1) scrollBy({ top: -tapado, behavior: 'instant' });
  },

  // alAbrir(animal, boton) se llama al elegir un animal; alCerrar(), al salir de su ficha.
  alElegir(abrir, cerrar) {
    alAbrir = abrir;
    alCerrar = cerrar;
  },

  mostrarFecha(fecha, fuentes) {
    const cuando = fecha.toLocaleString('es-PE', { timeZone: 'America/Lima', dateStyle: 'long', timeStyle: 'short' });
    $('fecha').textContent = `Animales publicados por ${fuentes.join(', ')}. Actualizado el ${cuando}`;
  },

  mostrarDestacados(animales) {
    $('destacados').replaceChildren(...animales.map(a => tarjeta(a, { resumida: true, pronto: true })));
  },

  mostrarCarga() {
    $('lista').replaceChildren(...Array.from({ length: 10 }, () => nodo('li', '', 'espera')));
  },

  mostrarError(reintentar) {
    $('cuenta').textContent = '';
    $('lista').replaceChildren();
    $('lista').removeAttribute('aria-busy');
    const boton = nodo('button', 'Intentar de nuevo', 'boton claro');
    boton.type = 'button';
    boton.addEventListener('click', reintentar);
    $('vacio').replaceChildren(nodo('h3', 'No se pudo cargar la lista'),
      nodo('p', 'Revisa tu conexión a internet y vuelve a intentarlo.'), boton);
    $('vacio').hidden = false;
  },

  mostrarLista(animales, total) {
    visibles = animales;
    mostrados = 0;
    const f = this.filtros();
    const enPanel = ['sexo', 'tamano', 'fuente'].filter(c => f[c]).length;
    for (const s of form.querySelectorAll('select')) s.classList.toggle('activo', !!s.value);
    $('activos').textContent = enPanel || '';
    const filtrado = FILTROS.some(c => f[c]);
    $('cuenta').textContent = filtrado ? `${animales.length} de ${cuantos(total)}` : cuantos(total);
    $('limpiar').hidden = !filtrado || !animales.length;
    $('lista').removeAttribute('aria-busy');
    $('lista').replaceChildren();
    $('vacio').hidden = !!animales.length;
    if (!animales.length) {
      const boton = nodo('button', 'Quitar filtros', 'boton claro');
      boton.type = 'button';
      $('vacio').replaceChildren(nodo('h3', 'Ningún animal coincide'),
        nodo('p', 'Prueba con otra palabra o quita los filtros para verlos a todos.'), boton);
    }
    agregarTanda();
  },

  mostrarFicha(animal, boton) {
    if (ficha.open) {
      llenarFicha(animal);
      $('d-nombre').focus();
      return;
    }
    conTransicion(animal.foto && boton?.querySelector('img'), () => {
      llenarFicha(animal);
      ficha.showModal();
      $('d-nombre').focus();
    });
  },

  cerrarFicha() {
    if (ficha.open) ficha.close();
  },
};

$('mas').addEventListener('click', () => {
  const primero = mostrados;
  agregarTanda();
  $('lista').children[primero]?.querySelector('button').focus({ preventScroll: true });
});
$('abrir-filtros').addEventListener('click', () => {
  const abrir = $('mas-filtros').classList.toggle('abierto');
  $('abrir-filtros').setAttribute('aria-expanded', abrir);
});
$('anterior').addEventListener('click', () => vecino(-1));
$('siguiente').addEventListener('click', () => vecino(1));
$('cerrar').addEventListener('click', () => ficha.close());
ficha.addEventListener('click', e => { if (e.target === ficha) ficha.close(); });
ficha.addEventListener('close', () => { abierto = null; alCerrar(); });
ficha.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') vecino(-1);
  if (e.key === 'ArrowRight') vecino(1);
});

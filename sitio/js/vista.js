// Vista: dibuja la página y avisa de lo que hace la persona. No sabe de dónde salen los datos.
const $ = id => document.getElementById(id);
const FILTROS = ['q', 'especie', 'edad', 'sexo', 'tamano', 'ciudad', 'fuente'];
const EN_PANEL = ['edad', 'tamano', 'sexo', 'ciudad', 'fuente'];
const NOMBRES = { q: 'la búsqueda', especie: 'la especie', edad: 'la edad', sexo: 'el sexo', tamano: 'el tamaño', ciudad: 'la ciudad', fuente: 'quién publica' };
const POR_TANDA = 40;
const CAMPOS = {
  peso: 'Peso', nacimiento: 'Nacimiento', actividad: 'Actividad', salud: 'Salud', vacunas: 'Vacunas',
  esterilizacion: 'Esterilización', personalidad: 'Personalidad', compatibilidad: 'Compatibilidad',
  llegada_albergue: 'Llegó al albergue', fuente: 'Publicado por',
};
const form = $('filtros'), ficha = $('ficha');
const enPanel = matchMedia('(min-width: 1024px)'); // la ficha va fija al lado de las fotos
const mayus = t => t ? t[0].toUpperCase() + t.slice(1) : '';
const cuantos = n => `${n} ${n === 1 ? 'animal' : 'animales'}`;

let visibles = [], mostrados = 0, primeroAntiguo = -1, abierto = null, alAbrir = () => {}, alCerrar = () => {};

// Siempre textContent: los textos vienen de otro sitio y nunca deben tratarse como HTML.
function nodo(etiqueta, texto, clase) {
  const e = document.createElement(etiqueta);
  if (texto) e.textContent = texto;
  if (clase) e.className = clase;
  return e;
}

function tarjeta(animal) {
  const li = nodo('li'), boton = nodo('button'), marco = nodo('span', '', 'marco');
  // Cada foto conserva su forma, dentro de un límite para que ninguna domine la fila.
  li.style.setProperty('--p', Math.min(1.5, Math.max(0.62, animal.proporcion || 0.75)));
  boton.type = 'button';
  boton.dataset.id = animal.id;
  if (animal.foto) {
    const img = nodo('img');
    img.loading = 'lazy';
    img.alt = '';
    img.src = animal.foto;
    marco.append(img);
  } else {
    marco.append(nodo('span', 'Sin foto', 'sinfoto'));
  }
  if (animal.antiguo) marco.append(nodo('span', antiguedad(animal), 'antiguo'));
  // Asoma sobre la foto al pasar el cursor: lo que ayuda a decidir si abrir la ficha.
  const asoma = nodo('span', '', 'asoma');
  asoma.append(nodo('span', [animal.tamano, animal.ciudad].filter(Boolean).join(', ') || 'Tamaño y ciudad sin indicar'),
    nodo('span', animal.fuente));
  marco.append(asoma);
  const rasgos = [animal.edad?.texto, animal.sexo?.toLowerCase()].filter(Boolean).join(', ');
  boton.append(marco, nodo('b', animal.nombre), nodo('span', mayus(rasgos) || 'Edad sin indicar', 'rasgos'));
  if (animal === abierto && enPanel.matches) boton.setAttribute('aria-current', 'true');
  boton.addEventListener('click', () => alAbrir(animal, boton));
  li.append(boton);
  return li;
}

const mesDe = publicado => new Date(`${publicado.slice(0, 7)}-15T12:00:00`)
  .toLocaleDateString('es-PE', { month: 'long', year: 'numeric' });

// Callejeritos solo permite saber el mes en que se subió la foto.
const antiguedad = ({ publicado }) => `${publicado.length === 7 ? 'Foto' : 'Aviso'} de ${mesDe(publicado)}`;

// Quien publica por su cuenta a veces olvida retirar el aviso: mejor decir de cuándo es.
function avisoDeFecha(animal) {
  if (!animal.publicado) return 'Fecha del aviso no indicada.';
  return animal.antiguo
    ? `${antiguedad(animal)}. Tiene más de seis meses: quizá ya encontró hogar.`
    : `${antiguedad(animal)}.`;
}

function separador() {
  const li = nodo('li', '', 'separador'), n = visibles.length - primeroAntiguo;
  li.append(nodo('h3', n === 1 ? '1 aviso de más de seis meses' : `${n} avisos de más de seis meses`),
    nodo('p', 'Siguen publicados, pero algunos animales quizá ya encontraron hogar. Pregunta primero si siguen disponibles.'));
  return li;
}

function agregarTanda() {
  const nodos = visibles.slice(mostrados, mostrados + POR_TANDA).flatMap((a, i) => {
    if (mostrados + i !== primeroAntiguo) return tarjeta(a);
    const relleno = nodo('li', '', 'relleno'); // evita que la fila anterior se estire
    relleno.ariaHidden = 'true';
    return [relleno, separador(), tarjeta(a)];
  });
  $('lista').append(...nodos);
  mostrados = Math.min(mostrados + POR_TANDA, visibles.length);
  const faltan = visibles.length - mostrados;
  $('mas').hidden = !faltan;
  $('mas').textContent = `Mostrar ${Math.min(faltan, POR_TANDA)} más`;
  return nodos.find(n => n.querySelector('button'));
}

const botonDe = animal => $('lista').querySelector(`button[data-id="${CSS.escape(animal.id)}"]`);

function llenarFicha(animal) {
  abierto = animal;
  $('d-nombre').textContent = animal.nombre;
  $('d-origen').textContent = `${mayus(animal.especie) || 'Especie sin indicar'}, publicado por ${animal.fuente}`;
  const claves = { Edad: mayus(animal.edad?.texto), Tamaño: animal.tamano, Sexo: animal.sexo, Ciudad: animal.ciudad };
  $('d-claves').replaceChildren(...Object.entries(claves).map(([titulo, valor]) => {
    const fila = nodo('div');
    fila.append(nodo('dt', titulo), nodo('dd', valor || 'No indica', valor ? '' : 'falta'));
    return fila;
  }));
  $('d-texto').textContent = animal.descripcion || `${animal.fuente} no publicó una descripción. Pregúntale por su edad, su tamaño y su carácter.`;
  $('d-foto').hidden = !animal.foto;
  $('d-sinfoto').hidden = !!animal.foto;
  if (animal.foto) $('d-foto').src = animal.foto_grande || animal.foto;
  $('d-foto').alt = `Foto de ${animal.nombre}`;
  // Un aviso de particulares puede ser un afiche: se ve entero.
  $('d-foto').parentElement.classList.toggle('entera', animal.particular);
  $('d-datos').replaceChildren(...Object.entries(CAMPOS)
    .filter(([campo]) => animal[campo])
    .map(([campo, titulo]) => {
      const fila = nodo('div');
      fila.append(nodo('dt', titulo), nodo('dd', mayus(animal[campo])));
      return fila;
    }));
  $('d-aviso').textContent = avisoDeFecha(animal);
  $('d-aviso').classList.toggle('alerta', animal.antiguo);
  $('d-url').textContent = `${animal.particular ? 'Ver aviso' : 'Adoptar'} en ${animal.fuente}`;
  const original = animal.url.startsWith('https://') ? animal.url : '#', otras = (animal.fotos?.length || 0) - 1;
  $('d-url').href = $('d-fotos').href = original;
  $('d-fotos').hidden = otras < 1;
  $('d-fotos').textContent = `${otras} ${otras === 1 ? 'foto' : 'fotos'} más en ${animal.fuente}`;
  $('d-compartir').href = 'https://wa.me/?text=' +
    encodeURIComponent(`${animal.nombre} busca un hogar. Mira su ficha: ${animal.url}`);
  const i = visibles.indexOf(animal);
  $('anterior').disabled = i <= 0;
  $('siguiente').disabled = i < 0 || i >= visibles.length - 1;
  ficha.scrollTop = ficha.querySelector('.d-texto').scrollTop = 0;
  $('lista').querySelector('[aria-current]')?.removeAttribute('aria-current');
  if (enPanel.matches) botonDe(animal)?.setAttribute('aria-current', 'true');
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
  if (!siguiente) return;
  alAbrir(siguiente);
  if (enPanel.matches) botonDe(siguiente)?.scrollIntoView({ block: 'nearest' });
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

  // Agrega a las listas los valores que dependen de los datos, antes de "Sin indicar".
  mostrarOpciones(porCampo) {
    for (const [campo, valores] of Object.entries(porCampo)) {
      for (const lista of [form.elements[campo]]) {
        const final = lista.querySelector('[value=sin-dato]');
        for (const v of valores) {
          lista.insertBefore(new Option(v, v), final);
        }
      }
    }
    for (const o of form.querySelectorAll('option')) o.dataset.texto = o.textContent;
  },

  alFiltrar(accion) {
    form.addEventListener('input', accion);
    form.addEventListener('submit', e => { e.preventDefault(); document.activeElement.blur(); });
    const poner = valores => { this.ponerFiltros(valores); accion(); $('cuenta').focus({ preventScroll: true }); };
    const limpiar = () => poner(Object.fromEntries(FILTROS.map(f => [f, ''])));
    $('limpiar').addEventListener('click', limpiar);
    for (const zona of [$('vacio'), $('sin-datos')]) {
      zona.addEventListener('click', e => {
        const boton = e.target.closest('button');
        if (boton?.dataset.campo) poner({ [boton.dataset.campo]: boton.dataset.valor });
        else if (boton) limpiar();
      });
    }
  },

  // Si se filtra con la lista ya avanzada, vuelve al primer resultado.
  volverAlInicio() {
    const falta = $('resultados').getBoundingClientRect().top - form.offsetHeight;
    if (falta < -1) scrollBy({ top: falta, behavior: 'instant' });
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

  mostrarResumen(total, fuentes) {
    $('total').textContent = cuantos(total);
    $('resumen').textContent = `Los publican ${fuentes} albergues y sitios de adopción. Elige uno y contacta a quien lo publica.`;
  },

  mostrarRetirado(si) {
    $('retirado').hidden = !si;
    if (si) $('animales').scrollIntoView({ behavior: 'instant' });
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

  // contar(campo, valor) dice cuántos animales quedarían al cambiar solo ese filtro.
  mostrarLista(animales, total, contar) {
    visibles = animales;
    mostrados = 0;
    primeroAntiguo = animales.findIndex(a => a.antiguo);
    const f = this.filtros(), n = animales.length;
    const activos = FILTROS.filter(c => f[c]);
    this.mostrarConteos(f, contar);
    $('activos').textContent = EN_PANEL.filter(c => f[c]).length || '';
    $('cuenta').textContent = activos.length ? `${n} de ${cuantos(total)}` : 'Todos los animales';
    $('ver-panel').textContent = n ? `Ver ${cuantos(n)}` : 'Ningún animal coincide';
    $('limpiar').hidden = !activos.length || !n;
    // No indicar la ciudad o la edad no es no cumplir: se avisa cuántos quedan fuera por eso.
    $('sin-datos').replaceChildren(...['ciudad', 'edad'].filter(c => f[c] && f[c] !== 'sin-dato').flatMap(c => {
      const otros = contar(c, 'sin-dato');
      if (!otros) return [];
      const p = nodo('p', `${otros === 1 ? '1 animal más no indica' : `${otros} animales más no indican`} su ${c}. `);
      p.append(this.botonDeFiltro('Verlos', c, 'sin-dato', 'enlace'));
      return [p];
    }));
    $('lista').removeAttribute('aria-busy');
    $('lista').replaceChildren();
    $('vacio').hidden = !!n;
    if (!n) {
      const salidas = activos.map(c => [c, contar(c, '')]).filter(([, cuantosQuedan]) => cuantosQuedan)
        .map(([c, quedan]) => this.botonDeFiltro(`Quitar ${NOMBRES[c]} (${cuantos(quedan)})`, c, '', 'boton claro'));
      const todos = nodo('button', 'Quitar todos los filtros', 'boton claro');
      todos.type = 'button';
      $('vacio').replaceChildren(nodo('h3', 'Ningún animal cumple todo a la vez'),
        nodo('p', salidas.length ? 'Quita uno de estos filtros para volver a ver animales.' : 'Prueba con otra palabra o quita los filtros.'),
        ...salidas, todos);
    }
    agregarTanda();
  },

  botonDeFiltro(texto, campo, valor, clase) {
    const boton = nodo('button', texto, clase);
    boton.type = 'button';
    Object.assign(boton.dataset, { campo, valor });
    return boton;
  },

  mostrarConteos(f, contar) {
    for (const lista of form.querySelectorAll('select')) {
      lista.classList.toggle('activo', !!lista.value);
      for (const o of lista.options) {
        if (!o.value) continue;
        const n = contar(lista.name, o.value);
        o.textContent = o.selected ? o.dataset.texto : `${o.dataset.texto} (${n})`;
        o.disabled = !n && !o.selected;
      }
    }
    for (const e of form.querySelectorAll('[data-cuenta]')) e.textContent = contar('especie', e.dataset.cuenta);
  },

  // Dice si la ficha está fija al lado de las fotos y si muestra a uno de estos animales.
  enPanel: () => enPanel.matches,
  fichaVisible: () => ficha.open,
  muestraUnoDe: animales => animales.includes(abierto),

  mostrarFicha(animal, boton) {
    const foto = animal.foto && boton?.querySelector('img');
    if (enPanel.matches) {
      ficha.setAttribute('open', ''); // sin showModal: acompaña a la lista y no toma el foco
      conTransicion(foto, () => llenarFicha(animal));
      return;
    }
    if (ficha.open) {
      llenarFicha(animal);
      $('d-nombre').focus();
      return;
    }
    conTransicion(foto, () => {
      llenarFicha(animal);
      ficha.showModal();
      $('d-nombre').focus();
    });
  },

  cerrarFicha() {
    if (ficha.open && !enPanel.matches) ficha.close();
  },

  // Al girar o agrandar la pantalla, la ficha pasa de estar encima a estar al lado, o al revés.
  alCambiarDeModo(accion) {
    enPanel.addEventListener('change', () => {
      if (ficha.matches(':modal')) ficha.close();
      ficha.removeAttribute('open');
      accion();
    });
  },
};

$('mas').addEventListener('click', () => {
  agregarTanda().querySelector('button').focus({ preventScroll: true });
});
$('anterior').addEventListener('click', () => vecino(-1));
$('siguiente').addEventListener('click', () => vecino(1));
$('cerrar').addEventListener('click', () => ficha.close());
ficha.addEventListener('click', e => { if (e.target === ficha) ficha.close(); });
ficha.addEventListener('close', () => { if (!enPanel.matches) { abierto = null; alCerrar(); } });
ficha.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') vecino(-1);
  if (e.key === 'ArrowRight') vecino(1);
});

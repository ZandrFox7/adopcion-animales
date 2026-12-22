// Vista: dibuja la página y avisa de lo que hace la persona. No sabe de dónde salen los datos.
const $ = id => document.getElementById(id);
const FILTROS = ['q', 'especie', 'sexo', 'tamano', 'fuente'];
const CAMPOS = {
  especie: 'Especie', sexo: 'Sexo', tamano: 'Tamaño', peso: 'Peso', edad_publicada: 'Edad publicada',
  nacimiento: 'Nacimiento', actividad: 'Actividad', salud: 'Salud', vacunas: 'Vacunas',
  esterilizacion: 'Esterilización', personalidad: 'Personalidad', compatibilidad: 'Compatibilidad',
  llegada_albergue: 'Llegó al albergue', ciudad: 'Ciudad', fuente: 'Publicado por',
};
const mayus = t => t ? t[0].toUpperCase() + t.slice(1) : '';

// Siempre textContent: los textos vienen de otro sitio y nunca deben tratarse como HTML.
function nodo(etiqueta, texto, clase) {
  const e = document.createElement(etiqueta);
  if (texto) e.textContent = texto;
  if (clase) e.className = clase;
  return e;
}

function tarjeta(animal, alAbrir) {
  const li = nodo('li'), boton = nodo('button');
  boton.type = 'button';
  if (animal.foto) {
    const img = nodo('img');
    img.loading = 'lazy';
    img.alt = '';
    img.src = animal.foto;
    boton.append(img);
  } else {
    boton.append(nodo('span', 'Sin foto', 'nofoto'));
  }
  const resumen = [mayus(animal.especie), animal.sexo, animal.tamano].filter(Boolean).join(' · ');
  boton.append(nodo('b', animal.nombre), nodo('span', resumen, 'dim'),
    nodo('span', animal.fuente, 'dim'));
  boton.addEventListener('click', () => alAbrir(animal));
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

export const vista = {
  filtros: () => Object.fromEntries(FILTROS.map(id => [id, $(id).value])),

  ponerFiltros(valores = {}) {
    for (const id of FILTROS) if (valores[id]) $(id).value = valores[id];
  },

  mostrarFuentes(fuentes) {
    $('fuente').append(...fuentes.map(f => nodo('option', f)));
  },

  alFiltrar(accion) {
    $('filtros').addEventListener('input', accion);
    $('filtros').addEventListener('submit', e => e.preventDefault());
    $('filtros').addEventListener('reset', () => setTimeout(accion));
  },

  mostrarFecha(fecha, fuentes) {
    $('fecha').textContent = `Perú. Animales publicados por ${fuentes.join(', ')}. Actualizado el ` +
      fecha.toLocaleString('es-PE', { timeZone: 'America/Lima', dateStyle: 'long', timeStyle: 'short' });
  },

  mostrarError() {
    $('fecha').textContent = 'No se pudo cargar la lista. Recarga la página.';
  },

  mostrarLista(animales, total, alAbrir) {
    $('cuenta').textContent = animales.length
      ? `${animales.length} de ${total} animales`
      : 'Ningún animal coincide. Prueba quitando algún filtro.';
    $('lista').replaceChildren(...animales.map(a => tarjeta(a, alAbrir)));
  },

  mostrarFicha(animal) {
    $('d-nombre').textContent = animal.nombre;
    $('d-texto').textContent = animal.descripcion;
    $('d-foto').hidden = !animal.foto;
    if (animal.foto) $('d-foto').src = animal.foto;
    $('d-foto').alt = `Foto de ${animal.nombre}`;
    $('d-datos').replaceChildren(...Object.entries(CAMPOS)
      .filter(([campo]) => animal[campo])
      .flatMap(([campo, titulo]) => [nodo('dt', titulo), nodo('dd', mayus(animal[campo]))]));
    $('d-aviso').textContent = avisoDeFecha(animal);
    $('d-url').textContent = `Ver la ficha y adoptar en ${animal.fuente}`;
    $('d-url').href = animal.url.startsWith('https://') ? animal.url : '#';
    $('d-compartir').href = 'https://wa.me/?text=' +
      encodeURIComponent(`${animal.nombre} busca un hogar. Mira su ficha: ${animal.url}`);
    $('ficha').showModal();
    $('ficha').scrollTop = 0;
  },
};

$('cerrar').addEventListener('click', () => $('ficha').close());
$('ficha').addEventListener('click', e => { if (e.target === $('ficha')) $('ficha').close(); });

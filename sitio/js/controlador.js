// Controlador: une el modelo con la vista. Cada página del sitio tiene su función en "paginas".
import { Animales, hoy } from './modelo.js';
import { alElegir } from './vista/piezas.js';
import { mostrarFicha, cerrarFicha, alCerrarFicha, ponerVecinos } from './vista/ficha.js';
import * as vista from './vista/paginas.js';
import { animar } from './efectos.js';

const modelo = new Animales();
const pagina = document.documentElement.dataset.pagina;
const avance = huellas => document.dispatchEvent(new CustomEvent('avance', { detail: huellas }));
const recargar = () => location.reload();
// Se cumple cuando ya no hay un preloader delante de la página.
const descubierta = () => new Promise(seguir => {
  if (document.querySelector('.cargador')) document.addEventListener('descubierto', seguir, { once: true });
  else seguir();
});

// La ficha abierta queda en la dirección: se puede compartir, y el botón Atrás
// del celular la cierra en vez de salir de la página.
const direccion = {
  animal() {
    const id = new URLSearchParams(location.hash.slice(1)).get('animal');
    return id && modelo.buscarPorId(id);
  },
  conAnimal: animal => `${location.pathname}${location.search}#${new URLSearchParams({ animal: animal.id })}`,
  sinAnimal: () => location.pathname + location.search,
};

function abrir(animal, boton) {
  mostrarFicha(animal, modelo.parecidos(animal), boton);
  if (direccion.animal()) history.replaceState(history.state, '', direccion.conAnimal(animal));
  else history.pushState({ ficha: true }, '', direccion.conAnimal(animal));
}

function cerrar() {
  if (!direccion.animal()) return; // se cerró con el botón Atrás
  if (history.state?.ficha) history.back();
  else history.replaceState(null, '', direccion.sinAnimal());
}

function seguirDireccion() {
  const animal = direccion.animal();
  if (animal) mostrarFicha(animal, modelo.parecidos(animal));
  else cerrarFicha();
}

const paginas = {
  inicio({ portada, hoy }) {
    const usados = [...portada, ...hoy], fuentes = modelo.porFuente();
    vista.mostrarPortada(portada, modelo.lista.length, fuentes.length);
    vista.prepararBusqueda(modelo.ciudades(), filtros => modelo.filtrar(filtros).length);
    vista.mostrarHoy(hoy);
    vista.mostrarEntradas(filtro => {
      const animal = modelo.representante(filtro, usados);
      usados.push(animal);
      return { cuantos: modelo.filtrar(filtro).length, animal };
    });
    vista.mostrarFuentes(fuentes);
  },

  // Los filtros y el número de página también quedan en la dirección.
  async animales() {
    const buscador = await import('./vista/buscador.js');
    const leer = () => new URLSearchParams(location.search);
    const paginaPedida = () => Math.max(1, Math.trunc(leer().get('pagina')) || 1);
    const conFiltros = n => {
      const datos = new URLSearchParams(Object.entries(buscador.leerFiltros()).filter(([, v]) => v));
      if (n > 1) datos.set('pagina', n);
      return location.pathname + (datos.size ? `?${datos}` : '');
    };
    const dibujar = n => {
      const filtros = buscador.leerFiltros(), animales = modelo.filtrar(filtros);
      const actual = Math.min(n, Math.ceil(animales.length / buscador.POR_PAGINA) || 1);
      buscador.mostrarLista(animales, modelo.lista.length, {
        pagina: actual,
        direccion: conFiltros,
        contar: (campo, valor) => modelo.contar(filtros, campo, valor),
        sinIndicar: modelo.sinIndicar(filtros),
      });
      ponerVecinos(animales);
      return actual;
    };
    // dibujada: la búsqueda que muestra la lista. Abrir o cerrar una ficha no la cambia.
    let dibujada;
    const guardar = (n, metodo = 'replaceState') => {
      const nueva = metodo === 'pushState';
      history[metodo](nueva ? null : history.state, '', conFiltros(n) + (nueva ? '' : location.hash));
      dibujada = location.search;
    };
    buscador.mostrarOpciones({ fuente: modelo.fuentes(), ciudad: modelo.ciudades() });
    buscador.ponerFiltros(Object.fromEntries(leer()));
    guardar(dibujar(paginaPedida()));
    buscador.mostrarRetirado(location.hash.startsWith('#animal=') && !direccion.animal());
    buscador.alFiltrar(() => {
      guardar(dibujar(1));
      buscador.mostrarRetirado(false);
      buscador.volverAlInicio();
    });
    buscador.alPaginar(n => {
      guardar(dibujar(n), 'pushState');
      buscador.volverAlInicio();
    });
    addEventListener('popstate', () => {
      if (location.search === dibujada) return;
      buscador.ponerFiltros({ ...Object.fromEntries(buscador.FILTROS.map(f => [f, ''])), ...Object.fromEntries(leer()) });
      dibujar(paginaPedida());
      dibujada = location.search;
    });
  },

  albergues: () => vista.mostrarAlbergues(modelo.porFuente()),
};

// Las páginas con un animal en el encabezado, en el orden de "compania".
const CON_COMPANIA = ['albergues', 'como-adoptar', 'ayudar'];

// Anota a los animales de los otros encabezados y trae sus fotos, para que ya estén al cambiar de página.
function adelantar(compania) {
  const listos = compania.map((a, i) => [CON_COMPANIA[i], a]).filter(([, a]) => a?.recorte);
  try {
    localStorage.setItem('compania', JSON.stringify({
      dia: hoy(),
      animales: Object.fromEntries(listos.map(([p, { id, nombre, recorte }]) => [p, { id, nombre, foto: recorte.foto }])),
    }));
  } catch { /* sin almacenamiento, cada página lo elige al llegar */ }
  if (navigator.connection?.saveData) return;
  for (const [p, a] of listos) if (p !== pagina) Object.assign(new Image(), { fetchPriority: 'low', src: a.recorte.foto });
}

async function iniciar() {
  avance(1);
  try {
    await modelo.cargar();
  } catch (e) {
    console.error(e);
    if (pagina === 'animales') (await import('./vista/buscador.js')).mostrarFallo(recargar);
    else vista.mostrarFallo(recargar);
    avance(5);
    return;
  }
  avance(3);
  vista.mostrarPie(modelo.actualizado, modelo.porFuente());
  alElegir(abrir);
  alCerrarFicha(cerrar);
  const destacados = modelo.destacados(), acompanante = destacados.compania[CON_COMPANIA.indexOf(pagina)];
  if (acompanante) vista.mostrarCompania(acompanante);
  await paginas[pagina]?.(destacados);
  descubierta().then(seguirDireccion); // un enlace a un animal abre su ficha
  addEventListener('popstate', seguirDireccion);
  avance(4);
  animar();
  // El preloader espera las fotos que ya se ven, no las de más abajo.
  const alaVista = [...document.images].filter(i => !i.complete && i.getBoundingClientRect().top < innerHeight);
  await Promise.allSettled(alaVista.map(i => i.decode()));
  avance(5);
  adelantar(destacados.compania);
}

iniciar();

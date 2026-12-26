// Controlador: une el modelo con la vista. Cada página del sitio tiene su función en "paginas".
import { Animales, hoy } from './modelo.js';
import { guardados } from './guardados.js';
import { alElegir, conGuardados, mostrarGuardados } from './vista/piezas.js';
import { mostrarFicha, cerrarFicha, alCerrarFicha, ponerVecinos } from './vista/ficha.js';
import * as vista from './vista/paginas.js';
import { animar } from './efectos.js';

const modelo = new Animales();
const pagina = document.documentElement.dataset.pagina;
const avance = pasos => document.dispatchEvent(new CustomEvent('avance', { detail: pasos }));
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
  inicio({ portada }) {
    const fuentes = modelo.porFuente();
    vista.mostrarPortada(portada, modelo.lista.length, fuentes.length, modelo.contar({}, 'edad', '8-mas'));
    vista.prepararBusqueda(modelo.ciudades(), filtros => modelo.filtrar(filtros).length);
    vista.mostrarGrupos(filtro => ({ total: modelo.filtrar(filtro).length, animales: modelo.algunos(filtro, 5, portada) }));
    vista.mostrarFuentes(fuentes);
  },

  // Los filtros, el orden y cuánto se ha pedido ver también quedan en la dirección.
  async animales() {
    const [buscador, { mostrarBaraja }] = await Promise.all([import('./vista/buscador.js'), import('./vista/baraja.js')]);
    const leer = () => new URLSearchParams(location.search);
    const tandaPedida = () => Math.max(1, Math.trunc(leer().get('pagina')) || 1);
    // sumar: agrega la tanda siguiente sin volver a dibujar las tarjetas que ya están.
    const dibujar = (n, sumar = false) => {
      const filtros = buscador.leerFiltros(), animales = modelo.ordenar(modelo.filtrar(filtros), filtros.orden);
      if (sumar) {
        buscador.sumarTanda(animales, n);
        ponerVecinos(animales);
        return n;
      }
      const tandas = Math.min(n, Math.ceil(animales.length / buscador.medirTanda()) || 1);
      buscador.mostrarLista(animales, modelo.lista.length, {
        tandas,
        contar: (campo, valor) => modelo.contar(filtros, campo, valor),
        ejemplo: (campo, valor) => modelo.ejemplo(filtros, campo, valor),
        sinIndicar: modelo.sinIndicar(filtros),
        sugeridos: () => modelo.algunos({}, 5),
      });
      buscador.mostrarIdos(filtros.guardados ? guardados.todos().filter(g => !modelo.buscarPorId(g.id)) : [], ids => guardados.quitar(ids));
      ponerVecinos(animales);
      mostrarBaraja(filtros.ver === 'uno' ? animales : []);
      return tandas;
    };
    // dibujada: la búsqueda que muestra la lista. Abrir o cerrar una ficha no la cambia.
    let dibujada, tandas;
    const guardar = n => {
      const datos = new URLSearchParams(Object.entries(buscador.leerFiltros()).filter(([, v]) => v));
      if (n > 1) datos.set('pagina', n);
      history.replaceState(history.state, '', location.pathname + (datos.size ? `?${datos}` : '') + location.hash);
      dibujada = location.search;
      tandas = n;
    };
    buscador.mostrarOpciones({ fuente: modelo.fuentes(), ciudad: modelo.ciudades() });
    const refrescar = () => {
      guardar(dibujar(1));
      buscador.mostrarRetirado(false);
      buscador.volverAlInicio();
    };
    buscador.ponerAtajos(modelo.ciudadesConMas(2), refrescar);
    buscador.ponerFiltros(Object.fromEntries(leer()));
    guardar(dibujar(tandaPedida()));
    buscador.mostrarRetirado(location.hash.startsWith('#animal=') && !direccion.animal());
    buscador.alFiltrar(refrescar);
    // Al guardar al primero desde los sugeridos, la página pasa a mostrar los guardados.
    guardados.alCambiar(() => { if (document.body.classList.contains('sin-guardados') && guardados.cuantos()) refrescar(); });
    buscador.alPedirMas(() => guardar(dibujar(tandas + 1, true)));
    addEventListener('popstate', () => {
      if (location.search === dibujada) return;
      buscador.ponerFiltros({ ...buscador.NADA, ...Object.fromEntries(leer()) });
      tandas = dibujar(tandaPedida());
      dibujada = location.search;
    });
  },

  albergues: () => vista.mostrarAlbergues(modelo.porFuente()),
  'como-adoptar': ({ guia }) => vista.mostrarPasos(guia),
  ayudar({ hoy }) {
    // Primero los del día y después los demás con silueta, de tres en tres.
    const conSilueta = [...new Set([...hoy, ...modelo.lista])].filter(a => a.recorte && !a.antiguo);
    const trios = Array.from({ length: Math.floor(conSilueta.length / 3) }, (_, i) => conSilueta.slice(i * 3, i * 3 + 3));
    vista.mostrarDifundir(trios.length ? trios : [hoy.slice(0, 3)]);
    vista.mostrarEnPaneles(conSilueta.slice(3).filter(a => a.recorte.proporcion < 0.85));
  },
};

// Las páginas con un animal en el encabezado, en el orden de "compania".
const CON_COMPANIA = ['albergues', 'como-adoptar'];

// Anota a los animales de los otros encabezados y trae sus fotos, para que ya estén al cambiar de página.
function adelantar(compania) {
  const listos = CON_COMPANIA.map((p, i) => [p, compania[i]]).filter(([, a]) => a?.recorte);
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
  vista.prepararDudas();
  vista.prepararCopia();
  if (pagina === 'ayudar') vista.prepararPaneles();
  try {
    await modelo.cargar();
  } catch (e) {
    console.error(e);
    if (pagina === 'animales') (await import('./vista/buscador.js')).mostrarFallo(recargar);
    else vista.mostrarFallo(recargar);
    if (pagina === 'ayudar' && !location.hash) vista.abrirPanel('t-apadrinar'); // compartir necesita a los animales
    avance(5);
    return;
  }
  avance(3);
  vista.mostrarPie(modelo.actualizado, modelo.porFuente());
  modelo.guardado = guardados.tiene;
  conGuardados(guardados);
  guardados.alCambiar(() => mostrarGuardados(guardados.cuantos()));
  alElegir(abrir);
  alCerrarFicha(cerrar);
  const destacados = modelo.destacados(), acompanante = destacados.compania[CON_COMPANIA.indexOf(pagina)];
  if (acompanante) vista.mostrarCompania(acompanante);
  await paginas[pagina]?.(destacados);
  descubierta().then(seguirDireccion); // un enlace a un animal abre su ficha
  addEventListener('popstate', seguirDireccion);
  avance(4);
  animar();
  // El preloader espera un momento a las fotos que ya se ven. Con internet lento no: la página se usa mientras llegan.
  const alaVista = [...document.images].filter(i => !i.complete && i.getBoundingClientRect().top < innerHeight);
  const llegaron = Promise.allSettled(alaVista.map(i => i.decode()));
  await Promise.race([llegaron, new Promise(seguir => setTimeout(seguir, 500))]);
  avance(5);
  await llegaron;
  adelantar(destacados.compania);
}

iniciar();

// Controlador: une el modelo con la vista.
import { Animales } from './modelo.js';
import { vista } from './vista.js';

const modelo = new Animales();

// Los filtros y la ficha abierta quedan en la dirección: se pueden compartir,
// y el botón Atrás del celular cierra la ficha en vez de salir de la página.
const direccion = {
  filtros: () => Object.fromEntries(new URLSearchParams(location.search)),
  animal() {
    const id = new URLSearchParams(location.hash.slice(1)).get('animal');
    return id && modelo.buscarPorId(id);
  },
  guardarFiltros(filtros) {
    const activos = new URLSearchParams(Object.entries(filtros).filter(([, v]) => v));
    history.replaceState(history.state, '', `${location.pathname}${activos.size ? `?${activos}` : ''}${location.hash}`);
  },
  conAnimal: animal => `${location.pathname}${location.search}#${new URLSearchParams({ animal: animal.id })}`,
  sinAnimal: () => location.pathname + location.search,
};

function dibujar() {
  const filtros = vista.filtros(), animales = modelo.filtrar(filtros);
  vista.mostrarLista(animales, modelo.lista.length, (campo, valor) => modelo.contar(filtros, campo, valor));
  return animales;
}

function filtrar() {
  const animales = dibujar();
  vista.volverAlInicio();
  direccion.guardarFiltros(vista.filtros());
  // La ficha fija acompaña a la lista: si su animal ya no está entre los resultados, pasa al primero.
  if (vista.enPanel() && animales.length && !vista.muestraUnoDe(animales)) {
    vista.mostrarFicha(animales.find(a => !a.particular) || animales[0]);
    history.replaceState(null, '', direccion.sinAnimal());
  }
}

function abrir(animal, boton) {
  vista.mostrarFicha(animal, boton);
  if (vista.enPanel() || direccion.animal()) history.replaceState(history.state, '', direccion.conAnimal(animal));
  else history.pushState({ ficha: true }, '', direccion.conAnimal(animal));
}

function cerrar() {
  if (!direccion.animal()) return; // se cerró con el botón Atrás
  if (history.state?.ficha) history.back();
  else history.replaceState(null, '', direccion.sinAnimal());
}

// Sin un animal elegido, la ficha fija muestra al del día o al primero de la búsqueda.
function mostrarPrimero() {
  const animales = modelo.filtrar(vista.filtros()), delDia = modelo.delDia();
  const animal = animales.includes(delDia) ? delDia : animales.find(a => !a.particular) || animales[0] || delDia;
  vista.mostrarFicha(animal);
}

function seguirDireccion() {
  const animal = direccion.animal();
  if (animal) vista.mostrarFicha(animal);
  else if (vista.enPanel()) {
    if (!vista.fichaVisible()) mostrarPrimero(); // ir a otra sección no cambia de animal
  }
  else vista.cerrarFicha();
  vista.mostrarRetirado(!animal && location.hash.startsWith('#animal='));
}

async function iniciar(filtrosGuardados) {
  vista.mostrarCarga();
  try {
    await modelo.cargar();
  } catch (e) {
    console.error(e);
    vista.mostrarError(() => location.reload());
    return;
  }
  const fuentes = modelo.fuentes();
  vista.mostrarFecha(modelo.actualizado, fuentes);
  vista.mostrarOpciones({ fuente: fuentes, ciudad: modelo.ciudades() });
  vista.ponerFiltros(filtrosGuardados || direccion.filtros());
  vista.alFiltrar(filtrar);
  vista.alElegir(abrir, cerrar);
  vista.mostrarResumen(modelo.lista.length, fuentes.length);
  dibujar();
  seguirDireccion();
  addEventListener('popstate', seguirDireccion);
  vista.alCambiarDeModo(seguirDireccion);
}

// Solo en claude.ai: conserva los filtros al actualizarse la página y permite exportar la lista.
const hot = window.claude?.hot;
hot?.snapshot?.(() => vista.filtros());
addEventListener('claude:export', e => e.detail.setRows('#lista', modelo.lista.map(a => ({
  Nombre: a.nombre, Especie: a.especie, Edad: a.edad?.texto || '', Sexo: a.sexo || '', Tamaño: a.tamano || '', Ciudad: a.ciudad || '', Fuente: a.fuente, Ficha: a.url,
}))));

if (hot?.ready) hot.ready(iniciar);
else iniciar();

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
  vista.mostrarLista(modelo.filtrar(vista.filtros()), modelo.lista.length);
}

function filtrar() {
  dibujar();
  vista.volverAlInicio();
  direccion.guardarFiltros(vista.filtros());
}

function abrir(animal, boton) {
  if (direccion.animal()) history.replaceState(history.state, '', direccion.conAnimal(animal));
  else history.pushState({ ficha: true }, '', direccion.conAnimal(animal));
  vista.mostrarFicha(animal, boton);
}

function cerrar() {
  if (!direccion.animal()) return; // se cerró con el botón Atrás
  if (history.state?.ficha) history.back();
  else history.replaceState(null, '', direccion.sinAnimal());
}

function seguirDireccion() {
  const animal = direccion.animal();
  if (animal) vista.mostrarFicha(animal);
  else vista.cerrarFicha();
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
  vista.mostrarFuentes(fuentes);
  vista.mostrarCuentas(modelo.porEspecie());
  vista.ponerFiltros(filtrosGuardados || direccion.filtros());
  vista.alFiltrar(filtrar);
  vista.alElegir(abrir, cerrar);
  vista.mostrarDestacados(modelo.destacados(5));
  dibujar();
  seguirDireccion();
  addEventListener('popstate', seguirDireccion);
}

// Solo en claude.ai: conserva los filtros al actualizarse la página y permite exportar la lista.
const hot = window.claude?.hot;
hot?.snapshot?.(() => vista.filtros());
addEventListener('claude:export', e => e.detail.setRows('#lista', modelo.lista.map(a => ({
  Nombre: a.nombre, Especie: a.especie, Sexo: a.sexo || '', Tamaño: a.tamano || '', Fuente: a.fuente, Ficha: a.url,
}))));

if (hot?.ready) hot.ready(iniciar);
else iniciar();

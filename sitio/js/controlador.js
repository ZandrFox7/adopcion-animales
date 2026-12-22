// Controlador: une el modelo con la vista.
import { Animales } from './modelo.js';
import { vista } from './vista.js';

const modelo = new Animales();

function refrescar() {
  vista.mostrarLista(modelo.filtrar(vista.filtros()), modelo.lista.length, vista.mostrarFicha);
}

async function iniciar(filtrosGuardados) {
  try {
    await modelo.cargar();
  } catch (e) {
    console.error(e);
    vista.mostrarError();
    return;
  }
  vista.mostrarFecha(modelo.actualizado, modelo.fuentes());
  vista.mostrarFuentes(modelo.fuentes());
  vista.ponerFiltros(filtrosGuardados);
  vista.alFiltrar(refrescar);
  refrescar();
}

// Solo en claude.ai: conserva los filtros al actualizarse la página y permite exportar la lista.
const hot = window.claude?.hot;
hot?.snapshot?.(() => vista.filtros());
addEventListener('claude:export', e => e.detail.setRows('#lista', modelo.lista.map(a => ({
  Nombre: a.nombre, Especie: a.especie, Sexo: a.sexo || '', Tamaño: a.tamano || '', Fuente: a.fuente, Ficha: a.url,
}))));

if (hot?.ready) hot.ready(iniciar);
else iniciar();

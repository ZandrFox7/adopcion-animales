// Controlador: une el modelo con la vista.
import { Animales } from './modelo.js';
import { vista } from './vista.js';
import { animar, cabecera } from './efectos.js';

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

// Quien abre un enlace con filtros llega directo a los resultados. Al recargar o volver atrás,
// el navegador ya recuerda en qué punto estaba.
function llegoConFiltros() {
  return !location.hash && Object.values(vista.filtros()).some(Boolean) &&
    performance.getEntriesByType('navigation')[0]?.type === 'navigate';
}

function dibujar() {
  const filtros = vista.filtros();
  vista.mostrarLista(modelo.filtrar(filtros), modelo.lista.length, {
    contar: (campo, valor) => modelo.contar(filtros, campo, valor),
    sinIndicar: modelo.sinIndicar(filtros),
  });
}

function filtrar() {
  dibujar();
  vista.volverAlInicio();
  direccion.guardarFiltros(vista.filtros());
}

function abrir(animal, boton) {
  vista.mostrarFicha(animal, modelo.parecidos(animal), boton);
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
  if (animal) vista.mostrarFicha(animal, modelo.parecidos(animal));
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
  const { portada, carrusel, medallon, aliado, invitado } = modelo.destacados();
  const usados = [...portada, ...carrusel, medallon, aliado, invitado];
  vista.mostrarPortada(portada, modelo.lista.length, fuentes.length);
  vista.mostrarCarrusel(carrusel);
  vista.mostrarCompania({ medallon, aliado, invitado });
  vista.mostrarEtapas(filtro => {
    const animal = modelo.representante(filtro, usados);
    usados.push(animal);
    return { cuantos: modelo.filtrar(filtro).length, animal };
  }, filtrar);
  vista.mostrarCifras([
    [modelo.lista.length, 'animales publicados hoy'],
    [modelo.contar({}, 'especie', 'perro'), 'son perros'],
    [modelo.contar({}, 'especie', 'gato'), 'son gatos'],
    [fuentes.length, 'albergues y sitios reunidos'],
  ]);
  dibujar();
  seguirDireccion();
  if (llegoConFiltros()) vista.irAResultados();
  addEventListener('popstate', seguirDireccion);
  animar();
}

// Solo en claude.ai: conserva los filtros al actualizarse la página y permite exportar la lista.
const hot = window.claude?.hot;
hot?.snapshot?.(() => vista.filtros());
addEventListener('claude:export', e => e.detail.setRows('#lista', modelo.lista.map(a => ({
  Nombre: a.nombre, Especie: a.especie, Edad: a.edad?.texto || '', Sexo: a.sexo || '', Tamaño: a.tamano || '', Ciudad: a.ciudad || '', Fuente: a.fuente, Ficha: a.url,
}))));

cabecera(); // antes de los datos: si fallan, el menú se tiene que leer igual
if (hot?.ready) hot.ready(iniciar);
else iniciar();

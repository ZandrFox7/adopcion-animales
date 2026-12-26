// Vista: la página Animales, con sus filtros, su lista y sus números de página.
import { $, cuantos, nodo, botonNuevo, enlace, icono, tarjeta } from './piezas.js';

export const FILTROS = ['q', 'especie', 'edad', 'tamano', 'sexo', 'ciudad', 'fuente'];
const GRUPOS = {
  especie: { titulo: 'Especie', opciones: { '': 'Todos', perro: 'Perros', gato: 'Gatos', 'sin-dato': 'Sin indicar' } },
  edad: { titulo: 'Edad', opciones: { '': 'Todas', 'menos-1': 'Menos de 1 año', '1-7': 'De 1 a 7 años', '8-mas': '8 años o más', 'sin-dato': 'Sin indicar' } },
  tamano: { titulo: 'Tamaño', opciones: { '': 'Todos', pequeño: 'Pequeño', mediano: 'Mediano', grande: 'Grande', 'sin-dato': 'Sin indicar' } },
  sexo: { titulo: 'Sexo', opciones: { '': 'Todos', Hembra: 'Hembra', Macho: 'Macho', 'sin-dato': 'Sin indicar' } },
  ciudad: { titulo: 'Ciudad', opciones: { '': 'Todas' } },
  fuente: { titulo: 'Publicado por', opciones: { '': 'Todos' } },
};
const DATOS = { especie: 'especie', edad: 'edad', tamano: 'tamaño', sexo: 'sexo', ciudad: 'ciudad' };
export const POR_PAGINA = 24;
const NINGUNO = Object.fromEntries(FILTROS.map(f => [f, '']));

const form = $('filtros');
const radios = campo => [...form.elements].filter(e => e.type === 'radio' && (!campo || e.name === campo));
let omitidos = [];

export function leerFiltros() {
  const datos = new FormData(form);
  return Object.fromEntries(FILTROS.map(f => [f, datos.get(f) || '']));
}

export function ponerFiltros(valores = {}) {
  for (const f of FILTROS) {
    if (valores[f] === undefined) continue;
    if (f === 'q') form.elements.q.value = valores.q;
    else for (const r of radios(f)) {
      r.checked = r.value === (valores[f] in GRUPOS[f].opciones ? valores[f] : '');
      // El formulario no cuenta las opciones apagadas, y con los filtros nuevos esta puede tener animales.
      if (r.checked) r.disabled = false;
    }
  }
}

// Dibuja los filtros. Las ciudades y las fuentes dependen de los datos.
// La especie va arriba de la lista; el resto, en la columna o en el panel del celular.
export function mostrarOpciones({ ciudad, fuente }) {
  for (const c of ciudad) GRUPOS.ciudad.opciones[c] = c;
  GRUPOS.ciudad.opciones['sin-dato'] = 'Sin indicar';
  for (const f of fuente) GRUPOS.fuente.opciones[f] = f;
  const grupos = Object.entries(GRUPOS).map(([campo, { titulo, opciones }]) => {
    const grupo = nodo('fieldset', '', campo === 'especie' ? 'segmento' : '');
    grupo.append(nodo('legend', titulo, campo === 'especie' ? 'oculto' : ''), ...Object.entries(opciones).map(([valor, texto]) => {
      const label = nodo('label'), radio = nodo('input'), caja = nodo('span', texto);
      Object.assign(radio, { type: 'radio', name: campo, value: valor, checked: !valor });
      radio.setAttribute('form', 'filtros');
      caja.append(nodo('small'));
      label.append(radio, caja);
      return label;
    }));
    return grupo;
  });
  $('especies').replaceChildren(grupos.shift());
  $('grupos').replaceChildren(...grupos);
}

export function alFiltrar(accion) {
  $('contenido').addEventListener('input', accion);
  form.addEventListener('submit', e => { e.preventDefault(); document.activeElement.blur(); });
  const poner = valores => { ponerFiltros(valores); accion(); $('cuenta').focus({ preventScroll: true }); };
  // Dentro del panel no se cierra ni se mueve nada: se puede seguir eligiendo.
  $('limpiar').addEventListener('click', () => {
    ponerFiltros(NINGUNO);
    accion();
    $('grupos').querySelector('input').focus();
  });
  $('sin-datos').addEventListener('click', e => {
    const boton = e.target.closest('button');
    if (boton) poner(omitidos.find(o => o.campo === boton.dataset.campo).filtros);
  });
  for (const zona of [$('vacio'), $('elegidos')]) {
    zona.addEventListener('click', e => {
      const boton = e.target.closest('button');
      if (boton) poner(boton.dataset.campo ? { [boton.dataset.campo]: boton.dataset.valor } : NINGUNO);
    });
  }
}

// accion(pagina) se llama al elegir un número de página.
export function alPaginar(accion) {
  $('paginas').addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    accion(+a.dataset.pagina);
    $('cuenta').focus({ preventScroll: true });
  });
}

// Al filtrar o pasar de página con la lista ya avanzada, vuelve al primer resultado.
export function volverAlInicio() {
  if ($('resultados').getBoundingClientRect().top < 0) $('resultados').scrollIntoView({ behavior: 'instant' });
}

export function mostrarRetirado(si) {
  $('retirado').hidden = !si;
}

export function mostrarCarga() {
  $('lista').replaceChildren(...Array.from({ length: 8 }, () => nodo('li', '', 'espera')));
}

export function mostrarFallo(reintentar) {
  $('cuenta').textContent = '';
  $('lista').replaceChildren();
  $('lista').removeAttribute('aria-busy');
  $('vacio').replaceChildren(nodo('h3', 'No pudimos cargar los animales'),
    nodo('p', 'Revisa tu conexión a internet y vuelve a intentarlo.'), botonNuevo('Intentar de nuevo', 'boton primario', reintentar));
  $('vacio').hidden = false;
  $('vacio').setAttribute('role', 'alert');
}

function botonDeFiltro(texto, campo, valor, clase) {
  const boton = botonNuevo(texto, clase);
  Object.assign(boton.dataset, { campo, valor });
  return boton;
}

function separador(n) {
  const li = nodo('li', '', 'separador');
  li.append(nodo('h3', n === 1 ? '1 aviso de más de seis meses' : `${n} avisos de más de seis meses`),
    nodo('p', 'Siguen publicados, pero algunos animales quizá ya encontraron hogar. Pregunta primero si siguen disponibles.'));
  return li;
}

// Primera, última, la actual y sus vecinas; los saltos se marcan con puntos.
function mostrarPaginas(pagina, total, direccion) {
  $('paginas').hidden = total < 2;
  const ir = (n, texto, clase = '') => {
    const a = enlace(texto, clase, direccion(n));
    a.dataset.pagina = n;
    return a;
  };
  const paso = (n, nombre, dibujo) => {
    const a = n < 1 || n > total ? nodo('span', '', 'icono') : ir(n, '', 'icono');
    a.append(icono(dibujo).firstChild);
    if (a.href) a.ariaLabel = nombre;
    else a.ariaHidden = 'true';
    return a;
  };
  const numeros = [];
  for (let n = 1; n <= total; n++) {
    if (n > 1 && n < total && Math.abs(n - pagina) > 1) {
      if (numeros.at(-1)?.textContent !== '…') numeros.push(nodo('span', '…', 'numero'));
      continue;
    }
    const a = ir(n, String(n), 'numero');
    a.ariaLabel = `Página ${n}`;
    if (n === pagina) a.setAttribute('aria-current', 'page');
    numeros.push(a);
  }
  $('paginas').replaceChildren(paso(pagina - 1, 'Página anterior', 'm14.500 5-7 7 7 7'), ...numeros,
    nodo('span', `Página ${pagina} de ${total}`, 'resumida'), paso(pagina + 1, 'Página siguiente', 'm9.500 5 7 7-7 7'));
}

// contar(campo, valor) dice cuántos animales quedarían al cambiar solo ese filtro.
// sinIndicar: por cada dato pedido, cuántos quedan fuera porque su fuente no lo publica.
export function mostrarLista(animales, total, { pagina, direccion, contar, sinIndicar }) {
  const f = leerFiltros(), n = animales.length;
  const activos = FILTROS.filter(c => f[c]);
  const nombre = c => c === 'q' ? `“${f.q}”` : f[c] === 'sin-dato' ? `${GRUPOS[c].titulo} sin indicar` : GRUPOS[c].opciones[f[c]];
  for (const radio of radios()) {
    const c = contar(radio.name, radio.value);
    if (radio.value || radio.name === 'especie') radio.nextElementSibling.lastChild.textContent = c;
    radio.disabled = !!radio.value && !c && !radio.checked;
  }
  $('activos').textContent = activos.filter(c => c !== 'q' && c !== 'especie').length || '';
  $('cuenta').textContent = activos.length ? `${n} de ${cuantos(total)}` : `${cuantos(total)} buscan casa`;
  $('cuenta-voz').textContent = $('cuenta').textContent; // el título no puede ser a la vez aviso para lectores de pantalla
  $('limpiar').hidden = !activos.length;
  $('ver-panel').textContent = n ? `Ver ${cuantos(n)}` : 'Ningún animal coincide';
  // Cada filtro puesto se puede quitar por separado.
  $('elegidos').replaceChildren(...activos.map(c => {
    const b = botonDeFiltro(nombre(c), c, '', 'elegido');
    b.ariaLabel = `Quitar ${nombre(c)}`;
    return b;
  }), ...(activos.length > 1 ? [botonNuevo('Quitar todos', 'enlace')] : []));
  omitidos = sinIndicar;
  $('sin-datos').replaceChildren(...omitidos.map(({ campo, cuantos: otros }) => {
    const p = nodo('p', `${otros === 1 ? '1 animal más no indica' : `${otros} animales más no indican`} su ${DATOS[campo]}. `);
    const b = botonDeFiltro(otros === 1 ? 'Verlo' : 'Verlos', campo, 'sin-dato', 'enlace');
    b.ariaLabel = `${b.textContent}: no ${otros === 1 ? 'indica' : 'indican'} su ${DATOS[campo]}`;
    p.append(b);
    return p;
  }));

  const desde = (pagina - 1) * POR_PAGINA, antiguos = animales.filter(a => a.antiguo).length;
  $('lista').removeAttribute('aria-busy');
  $('lista').replaceChildren(...animales.slice(desde, desde + POR_PAGINA)
    .flatMap((a, i) => antiguos && desde + i === n - antiguos ? [separador(antiguos), tarjeta(a)] : tarjeta(a)));
  mostrarPaginas(pagina, Math.ceil(n / POR_PAGINA), direccion);

  $('vacio').hidden = !!n;
  if (n) return;
  const salidas = activos.map(c => [c, contar(c, '')]).filter(([, quedan]) => quedan)
    .map(([c, quedan]) => botonDeFiltro(`Quitar ${nombre(c)} (${cuantos(quedan)})`, c, '', 'boton claro'));
  $('vacio').replaceChildren(nodo('h3', 'Ningún animal cumple todo a la vez'),
    nodo('p', salidas.length > 1 ? 'Quita uno de estos filtros para volver a ver animales.' : 'Prueba con otra palabra o quita los filtros.'),
    ...(salidas.length > 1 ? salidas : []), botonNuevo('Quitar todos los filtros', 'boton primario'));
}

// Con el panel de filtros abierto, el tabulador da la vuelta dentro de él.
form.addEventListener('keydown', e => {
  if (e.key !== 'Tab' || !form.matches(':popover-open')) return;
  const paradas = [...form.querySelectorAll('button, input:checked')].filter(p => p.checkVisibility());
  const orilla = paradas.at(e.shiftKey ? 0 : -1);
  if (document.activeElement !== orilla) return;
  e.preventDefault();
  paradas.at(e.shiftKey ? -1 : 0).focus();
});
// Si la ventana se agranda con el panel abierto, los filtros vuelven a su columna.
matchMedia('(min-width:1081px)').addEventListener('change', e => {
  if (e.matches && form.matches(':popover-open')) form.hidePopover();
});

// Efectos: movimiento al entrar, al bajar y al pasar el cursor. Sin este archivo el sitio funciona igual.
import { suavizarRueda } from './rueda.js';

const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const conCursor = matchMedia('(hover: hover) and (pointer: fine)');
const SUAVE = 'cubic-bezier(.16,1,.3,1)';
const todos = (selector, desde = document) => [...desde.querySelectorAll(selector)];

// Llama a la acción como mucho una vez por cuadro.
function porCuadro(accion) {
  let pedido = 0;
  return e => {
    cancelAnimationFrame(pedido);
    pedido = requestAnimationFrame(() => accion(e));
  };
}

// Deja en el elemento dónde está el cursor, de -1 a 1, para que el CSS mueva lo de adentro.
function seguirCursor(elemento, marco = elemento) {
  elemento.addEventListener('pointermove', porCuadro(({ clientX, clientY }) => {
    const { left, top, width, height } = marco.getBoundingClientRect();
    elemento.style.setProperty('--mx', ((clientX - left) / width * 2 - 1).toFixed(3));
    elemento.style.setProperty('--my', ((clientY - top) / height * 2 - 1).toFixed(3));
  }));
  elemento.addEventListener('pointerleave', () => requestAnimationFrame(() => {
    elemento.style.setProperty('--mx', 0);
    elemento.style.setProperty('--my', 0);
  }));
}

// Una marca que se desliza hasta el elemento que indica cual(), en vez de saltar de uno a otro.
function deslizar(caja, cual) {
  const ubicar = () => {
    const e = cual();
    if (!e) return;
    caja.style.setProperty('--x', `${e.offsetLeft}px`);
    caja.style.setProperty('--w', `${e.offsetWidth}px`);
  };
  ubicar();
  // Los números de cada opción cambian, y con ellos su ancho.
  const vigia = new ResizeObserver(ubicar);
  for (const hijo of caja.children) vigia.observe(hijo);
  requestAnimationFrame(() => caja.classList.add('con-marca'));
  return ubicar;
}

function menu() {
  const caja = document.getElementById('menu');
  let sobre = null;
  const ubicar = deslizar(caja, () => sobre);
  caja.addEventListener('pointerover', e => {
    const nuevo = e.target.closest('a');
    if (!nuevo || nuevo === sobre) return;
    // La primera vez aparece en su sitio; luego se desliza.
    if (!sobre) caja.classList.remove('con-marca');
    sobre = nuevo;
    ubicar();
    caja.offsetWidth;
    caja.classList.add('con-marca', 'sobre');
  });
  caja.addEventListener('pointerleave', () => {
    sobre = null;
    caja.classList.remove('sobre');
  });
}

// Cómo llega cada cosa al bajar: los títulos salen de su línea, las fotos se destapan y lo demás sube.
const LLEGADAS = {
  titulo: [{ clipPath: 'inset(0 0 100%)', translate: '0 70%' }, { clipPath: 'inset(0 0 -20%)', translate: 'none' }],
  foto: [{ clipPath: 'inset(100% 0 0 round 20px)' }, { clipPath: 'inset(0 round 20px)' }],
  bloque: [{ opacity: 0, translate: '0 64px' }, { opacity: 1, translate: 'none' }],
  asomo: [{ translate: '0 100%' }, { translate: 'none' }],
};
const llegar = (e, turno = 0, tipo = e.dataset.llegada) => e.animate(LLEGADAS[tipo],
  { duration: tipo === 'foto' ? 1100 : 850, delay: turno * 80, easing: SUAVE, fill: 'backwards' });

const vigilante = new IntersectionObserver(avisos => {
  const listos = avisos.filter(a => a.isIntersecting).map(a => a.target);
  for (const [turno, e] of listos.entries()) {
    vigilante.unobserve(e);
    e.classList.remove('por-llegar');
    llegar(e, turno);
  }
}, { rootMargin: '0px 0px -6%' });

// Solo espera su turno lo que todavía no se ve.
function esperar(elementos, tipo) {
  for (const e of elementos.filter(e => e.getBoundingClientRect().top > innerHeight)) {
    e.dataset.llegada = tipo;
    e.classList.add('por-llegar');
    vigilante.observe(e);
  }
}

function alBajar() {
  esperar(todos('main h2, .cierre h2').filter(h => !h.closest('.panel, .albergue, #resultados')), 'titulo');
  esperar(todos('.asomados svg'), 'asomo');
  esperar(todos('#entradas li'), 'foto');
  esperar(todos('.panel:not(li), .ayudas > li, .albergue, .pasos li'), 'bloque');
  // Las barras de "Quiénes publican" crecen al llegar a ellas.
  const fuentes = document.getElementById('fuentes');
  if (!fuentes) return;
  fuentes.classList.add('por-crecer');
  new IntersectionObserver(([{ isIntersecting }], vigia) => {
    if (!isIntersecting) return;
    fuentes.classList.remove('por-crecer');
    vigia.disconnect();
  }, { rootMargin: '0px 0px -20%' }).observe(fuentes);
}

// Los animales de Hoy se asoman cuando su fila llega a la pantalla.
function asomar(fila) {
  if (fila.getBoundingClientRect().top < innerHeight) return;
  for (const [i, li] of [...fila.children].entries()) {
    li.classList.add('por-entrar');
    li.style.setProperty('--turno', `${i * 90}ms`);
  }
  new IntersectionObserver(([{ isIntersecting }], vigia) => {
    if (!isIntersecting) return;
    for (const li of fila.children) li.classList.remove('por-entrar');
    vigia.disconnect();
    setTimeout(() => { for (const li of fila.children) li.style.removeProperty('--turno'); }, 1300);
  }, { rootMargin: '0px 0px -18%' }).observe(fila);
}

// Animales: las tarjetas entran escalonadas, también al filtrar o al pedir más.
function listado(lista) {
  esperar([...lista.children], 'bloque');
  new MutationObserver(cambios => {
    const nuevas = cambios.flatMap(c => [...c.addedNodes]).filter(li => li.isConnected);
    const vistas = nuevas.filter(li => li.getBoundingClientRect().top < innerHeight);
    for (const [i, li] of vistas.entries()) {
      li.animate([{ opacity: 0, translate: '0 28px' }, {}], { duration: 500, delay: Math.min(i, 8) * 35, easing: SUAVE, fill: 'backwards' });
    }
    esperar(nuevas, 'bloque');
  }).observe(lista, { childList: true });
}

export function animar() {
  const $ = id => document.getElementById(id), subir = $('subir'), autor = document.querySelector('.autor');
  const mirar = porCuadro(() => {
    subir.classList.toggle('visible', scrollY > innerHeight);
    // Al final de la página se aparta para no tapar la última línea del pie.
    subir.classList.toggle('alto', autor.getBoundingClientRect().top < innerHeight - 30);
  });
  addEventListener('scroll', mirar, { passive: true });
  subir.addEventListener('click', () => scrollTo({ top: 0, behavior: quieto.matches ? 'instant' : 'smooth' }));
  for (const caja of todos('.segmento')) {
    const ubicar = deslizar(caja, () => caja.querySelector('input:checked')?.parentElement);
    caja.addEventListener('input', ubicar);
    // Al quitar un filtro desde otro lado, la lista se vuelve a dibujar y cambian los números.
    new MutationObserver(ubicar).observe(caja, { subtree: true, childList: true });
  }
  if (quieto.matches) return;
  suavizarRueda();
  menu();
  alBajar();
  document.querySelector('.cartel')?.classList.add('lista');
  if ($('hoy')) asomar($('hoy'));
  if ($('lista')) listado($('lista'));
  if (conCursor.matches) todos('.cartel, .encabezado, .asomado, .difundir').forEach(e => seguirCursor(e));
}

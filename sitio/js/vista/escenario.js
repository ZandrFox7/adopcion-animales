// Vista: el escenario de Inicio. Los animales de hoy, uno a la vez, con su nombre en grande detrás.
import { $, nodo, botonNuevo, flecha, silueta, abrir, extracto, rasgosDe, mayus } from './piezas.js';

const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const SUAVE = 'cubic-bezier(.16,1,.3,1)';
const ANGOSTA = 62, ANCHA = 125; // lo que da la letra Archivo, en %

// Busca el ancho de letra con que el nombre va de lado a lado: los cortos se estiran y los largos se angostan.
function ajustar(nombre, telon) {
  const medir = ancho => {
    nombre.style.fontSize = '100px';
    nombre.style.fontStretch = `${ancho}%`;
    return nombre.offsetWidth / 100;
  };
  const angosto = medir(ANGOSTA), amplio = medir(ANCHA), { clientWidth: largo, clientHeight: alto } = telon;
  const letra = Math.min(alto * .6, largo * .34), pide = largo / letra;
  const ancho = Math.min(ANCHA, Math.max(ANGOSTA, ANGOSTA + (pide - angosto) / (amplio - angosto) * (ANCHA - ANGOSTA)));
  nombre.style.fontSize = `${Math.min(letra, largo / medir(ancho))}px`;
}

export function mostrarEscenario(animales) {
  const caja = $('escenario'), [nombre, telon, actor, dialogo] = ['.nombre', '.telon', '.actor', '.dialogo'].map(c => caja.querySelector(c));
  let actual = -1;

  const vestir = animal => {
    nombre.textContent = animal.nombre;
    ajustar(nombre, telon);
    actor.replaceChildren(silueta(animal, true));
    const conocer = botonNuevo('', 'boton primario', () => abrir(animal, conocer));
    conocer.append(nodo('span', `Conocer a ${animal.nombre}`), flecha());
    // El nombre ya está en grande detrás: aquí solo lo oyen los lectores de pantalla.
    dialogo.replaceChildren(nodo('h3', animal.nombre, 'oculto'), nodo('p', `${mayus(rasgosDe(animal))}. ${animal.fuente}`),
      nodo('p', extracto(animal.descripcion, 120), 'extracto'), conocer);
  };

  // sentido: hacia qué lado se va el que estaba, -1 o 1.
  async function pasar(n, sentido = 1) {
    const elegido = (n + animales.length) % animales.length;
    if (elegido === actual) return;
    const primera = actual < 0;
    actual = elegido;
    for (const [i, li] of [...$('hoy').children].entries()) li.firstChild.setAttribute('aria-pressed', i === actual);
    if (primera || quieto.matches) return vestir(animales[actual]);
    const irse = (e, translate) => e.animate({ opacity: 0, translate }, { duration: 320, easing: 'ease-in', fill: 'forwards' });
    const idas = [irse(nombre, '-50% -24%'), irse(actor, `${sentido * -90}px 0`), irse(dialogo, '0 12px')];
    await Promise.all(idas.map(a => a.finished));
    if (elegido !== actual) return; // ya eligió a otro
    vestir(animales[actual]);
    await actor.querySelector('img')?.decode().catch(() => {});
    for (const ida of idas) ida.cancel();
    const llegar = (e, translate, delay) => e.animate([{ opacity: 0, translate }, { opacity: 1 }], { duration: 1000, delay, easing: SUAVE, fill: 'backwards' });
    llegar(nombre, '-50% 34%', 0);
    llegar(actor, `${sentido * 120}px 0`, 90);
    llegar(dialogo, '0 24px', 180);
  }

  $('hoy').replaceChildren(...animales.map((animal, i) => {
    const li = nodo('li'), boton = botonNuevo('', '', () => pasar(i, i > actual ? 1 : -1));
    boton.ariaLabel = animal.nombre;
    boton.append(silueta(animal));
    li.append(boton);
    return li;
  }));
  $('h-anterior').addEventListener('click', () => pasar(actual - 1, -1));
  $('h-siguiente').addEventListener('click', () => pasar(actual + 1));
  // Con el dedo también se pasa de uno a otro.
  let desde = 0;
  telon.addEventListener('touchstart', e => { desde = e.touches[0].clientX; }, { passive: true });
  telon.addEventListener('touchend', e => {
    const fue = e.changedTouches[0].clientX - desde;
    if (Math.abs(fue) > 45) pasar(actual - Math.sign(fue), -Math.sign(fue));
  }, { passive: true });
  pasar(0);
  new ResizeObserver(() => ajustar(nombre, telon)).observe(telon);
  document.fonts.ready.then(() => ajustar(nombre, telon));
}

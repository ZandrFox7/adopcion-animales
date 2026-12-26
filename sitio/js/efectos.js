// Efectos: movimiento al entrar, al bajar y al pasar el cursor. Sin este archivo la página funciona igual.
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const conCursor = matchMedia('(hover: hover) and (pointer: fine)');

// Llama a la acción como mucho una vez por cuadro.
function porCuadro(accion) {
  let pedido = 0;
  return e => {
    cancelAnimationFrame(pedido);
    pedido = requestAnimationFrame(() => accion(e));
  };
}

// La cabecera se compacta al bajar y marca la sección que se está viendo.
function cabecera() {
  const e = document.getElementById('cabecera');
  const mirar = () => e.classList.toggle('fija', scrollY > 40);
  addEventListener('scroll', mirar, { passive: true });
  mirar();
  const enlaces = [...document.querySelectorAll('#menu a')];
  const observador = new IntersectionObserver(vistos => {
    for (const { target, isIntersecting } of vistos) {
      const enlace = enlaces.find(a => a.hash === `#${target.id}`);
      if (isIntersecting) enlace.setAttribute('aria-current', 'true');
      else enlace.removeAttribute('aria-current');
    }
  }, { rootMargin: '-45% 0px -54%' });
  for (const a of enlaces) observador.observe(document.querySelector(a.hash));
}

// Las siluetas siguen al cursor según su profundidad.
function portada() {
  const e = document.querySelector('.portada');
  e.classList.add('lista');
  if (!conCursor.matches) return;
  e.addEventListener('pointermove', porCuadro(({ clientX, clientY }) => {
    e.style.setProperty('--mx', (clientX / innerWidth * 2 - 1).toFixed(3));
    e.style.setProperty('--my', (clientY / innerHeight * 2 - 1).toFixed(3));
  }));
}

// Lo que está más abajo de la pantalla entra al llegar a ella; lo que ya se ve no se oculta nunca.
function entradas() {
  const observador = new IntersectionObserver(vistos => {
    for (const { isIntersecting, target } of vistos) {
      if (!isIntersecting) continue;
      target.classList.remove('por-entrar');
      observador.unobserve(target);
    }
  }, { rootMargin: '0px 0px -6%' });
  for (const e of document.querySelectorAll('.aparece, .ayudas li, .medallon, .aliado, .invitado')) {
    if (e.getBoundingClientRect().top < innerHeight) continue;
    e.classList.add('por-entrar');
    observador.observe(e);
  }
}

export function animar() {
  cabecera();
  if (quieto.matches) return;
  portada();
  entradas();
}

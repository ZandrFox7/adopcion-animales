// Efectos: movimiento al entrar, al bajar y al pasar el cursor. Sin este archivo el sitio funciona igual.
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

// Inicio: las siluetas siguen al cursor según su profundidad.
function portada(cartel) {
  cartel.classList.add('lista');
  if (!conCursor.matches) return;
  cartel.addEventListener('pointermove', porCuadro(({ clientX, clientY }) => {
    cartel.style.setProperty('--mx', (clientX / innerWidth * 2 - 1).toFixed(3));
    cartel.style.setProperty('--my', (clientY / innerHeight * 2 - 1).toFixed(3));
  }));
}

// Los animales de Hoy se asoman cuando su fila llega a la pantalla.
function asomar(fila) {
  if (fila.getBoundingClientRect().top < innerHeight) return;
  for (const [i, li] of [...fila.children].entries()) {
    li.classList.add('por-entrar');
    li.querySelector('img').style.transitionDelay = `0s, ${i * 90}ms`;
  }
  new IntersectionObserver(([{ isIntersecting }], observador) => {
    if (!isIntersecting) return;
    for (const li of fila.children) li.classList.remove('por-entrar');
    observador.disconnect();
  }, { rootMargin: '0px 0px -18%' }).observe(fila);
}

export function animar() {
  if (quieto.matches) return;
  const cartel = document.querySelector('.cartel'), hoy = document.getElementById('hoy');
  if (cartel) portada(cartel);
  if (hoy) asomar(hoy);
}

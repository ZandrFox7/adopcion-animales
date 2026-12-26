---
name: Animales en adopción
colors:
  cielo: "#8fcbf7"
  carmin: "#c4123c"
  noche: "#0a1c2e"
  fondo: "#ffffff"
  suave: "#e6f3fd"
  tenue: "#4b6072"
typography:
  familia: Mona Sans
---
# Diseño

**Idea.** Un explorador a dos paneles. A la izquierda queda fija la ficha de un animal; a la derecha, el muro de fotos con sus filtros. Elegir otra foto cambia la ficha sin tapar la lista, así se pueden comparar animales. En pantallas de menos de 1024 px la ficha se abre a pantalla completa.

**Color.** Azul cielo para la ficha, porque hace resaltar los pelajes marrones, negros y naranjas. Carmín solo para la acción principal, la foto elegida y la sección "Cómo adoptar". Azul noche para el texto y las advertencias. El muro va sobre blanco, o azul noche en modo oscuro; la ficha no cambia de color.

**Tipografía.** Mona Sans, servida desde `sitio/tipografia/`. Ancha y muy pesada en títulos y nombres de animales; normal en lo demás.

**Formas.** Las fotos conservan su proporción (entre 0,62 y 1,5) en filas de igual alto. Fotos con esquinas de 8 px, listas de filtros de 10 px, botones en forma de píldora. Sin tarjetas con borde ni sombras en el muro.

**Movimiento.** La foto elegida crece hasta la ficha. Al pasar el cursor, la foto se acerca, las demás se atenúan y asoman su tamaño, su ciudad y quién la publica; botones y filas de ayuda se llenan de color. En pantallas táctiles no hay efectos de cursor y no se pierde nada, porque todo está en la ficha. El movimiento se desactiva si la persona pide menos movimiento.

**Contenido.** La página no gestiona adopciones: cada ficha lleva a la publicación original. Lo que la fuente no publica se dice ("No indica"). Los avisos de más de seis meses van al final, con su mes sobre la foto. El animal que se muestra al entrar es siempre de un albergue, nunca de un aviso de particulares (Wukta), porque algunas fotos son afiches con teléfonos; por eso esas fotos se ven enteras en la ficha. No se inventan cifras ni requisitos.

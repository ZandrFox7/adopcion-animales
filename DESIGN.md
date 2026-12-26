---
name: Animales en adopción
colors:
  papel: "#f1f1ef"
  blanco: "#ffffff"
  negro: "#111111"
  naranja: "#ff5714"
  acento: "#e04300"
  tenue: "#5d5b58"
typography:
  familia: Archivo
---
# Diseño

**Idea.** Los animales son los protagonistas: salen de su foto, recortados, y se asoman por encima de tarjetas, círculos y letras enormes. La dirección viene de cuatro referencias elegidas por zandro (PawNest, Pawtify, HAUS y MindWell); se toma su lenguaje, no sus marcas, textos ni fotos.

**Logo.** Un cachorro feliz que abraza a un gato serio, y el nombre en letras redondeadas (Fredoka, licencia OFL, convertidas a trazos). `sitio/logo.svg` va sobre fondos claros. `sitio/icono.svg`, solo el cachorro con borde blanco, es para la pestaña del navegador y fondos oscuros.

**Color.** Fondo gris muy claro, bloques blancos y negros que se alternan, y un solo color: naranja. Sobre el naranja va siempre letra negra (blanca solo en titulares grandes). Para letras naranjas sobre fondo claro se usa `--acento`, más oscuro, porque el naranja puro no se lee bien.

**Tipografía.** Archivo, servida desde `sitio/tipografia/`. Titulares en mayúsculas y muy gruesos, con una parte en cursiva naranja (`<em>`). Texto normal en lo demás. La palabra ADÓPTAME usa la versión estrecha.

**Siluetas.** `recolector/recortes.py` las crea con el programa libre rembg y descarta las que salen incompletas, con más de una figura o con el borde borroso. Solo de albergues, nunca de avisos de particulares (Wukta). Si un animal no tiene silueta, se muestra su foto completa. Cambian cada día. En la ficha se ve siempre la foto original, con la firma de quien la tomó.

**Formas.** Tarjetas de 18 a 22 px de radio; botones negros de 12 px con la flecha en un cuadro naranja; filtros y menú en forma de píldora. Sin sombras ni bordes en las tarjetas.

**Movimiento.** Al entrar suben la palabra, el círculo y los animales, que luego siguen un poco al cursor. Al bajar, las secciones aparecen y la frase de la banda negra cruza la pantalla. Al pasar el cursor, el animal crece, la flecha gira, las fotos en gris toman color y asoma la descripción. La foto elegida crece hasta la ficha. En pantallas táctiles no se pierde nada, y todo se desactiva si la persona pide menos movimiento.

**Contenido.** La página no gestiona adopciones: cada ficha lleva a la publicación original; su botón dice a quién se va a ver y en qué sitio ("Ver a Crazy en WUF"), con el icono de salida y una línea que explica qué se hace allí. Lo que la fuente no publica se dice ("No indica"), y al filtrar se avisa cuántos animales quedan fuera por no indicar ese dato. Los avisos de más de seis meses van al final, con su mes sobre la foto. Las cifras se cuentan en los datos del día; no se inventan cifras, testimonios ni requisitos.

**Tamaños.** Menos de 1080 px: menú y filtros en paneles, con Todos, Perros y Gatos siempre a la vista bajo el buscador. Menos de 860 px: portada en columna y ficha a pantalla completa. Menos de 640 px: dos columnas de fotos y sin flechas en el carrusel, que se desliza con el dedo.

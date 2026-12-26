---
name: Animales en adopción
colors:
  papel: "#f1f1ef"
  blanco: "#ffffff"
  negro: "#111111"
  naranja: "#ff5714"
  acento: "#d63f00"
  tenue: "#5d5b58"
typography:
  familia: Archivo
---
# Diseño

**Idea.** Los animales son los protagonistas: salen de su foto, recortados, y se asoman por encima de tarjetas, círculos y letras enormes. La dirección viene de cuatro referencias elegidas por zandro (PawNest, Pawtify, HAUS y MindWell); se toma su lenguaje, no sus marcas, textos ni fotos.

**Logo.** Un cachorro feliz que abraza a un gato serio, y el nombre en letras redondeadas (Fredoka, licencia OFL, convertidas a trazos). `sitio/logo.svg` va sobre fondos claros. `sitio/icono.svg`, solo el cachorro con borde blanco, es para la pestaña del navegador y fondos oscuros.

**Páginas.** Es un sitio de varias páginas, no una página larga: Inicio presenta y dirige; Animales sirve para buscar; Albergues dice quién publica; Cómo adoptar y Ayudar se leen. Cada una resuelve una sola cosa, y la cabecera marca dónde estás. En pantallas de menos de 860 px el menú pasa a una barra fija abajo, con los mismos cinco destinos, al alcance del pulgar.

**Color.** Fondo gris muy claro y, encima, paneles blancos, negros o naranjas. Un solo color: naranja, que marca siempre lo elegido (la página actual, la especie, el filtro) y las flechas. Sobre el naranja va letra negra (blanca solo en titulares grandes). Para letras naranjas sobre fondo claro se usa `--acento`, más oscuro, porque el naranja puro no se lee bien.

**Tipografía.** Archivo, servida desde `sitio/tipografia/`. El titular de cada página va en mayúsculas y muy grueso; los de sección, en minúsculas y algo más livianos, para que se note cuál manda. La palabra ADÓPTAME usa la versión estrecha.

**Siluetas.** `recolector/recortes.py` las crea con el programa libre rembg y descarta las que salen incompletas, con más de una figura o con el borde borroso. Solo de albergues, nunca de avisos de particulares (Wukta). Si un animal no tiene silueta, se muestra su foto completa. Cambian cada día. En la ficha se ve siempre la foto original, con la firma de quien la tomó.

**Formas.** Paneles de 28 px de radio, tarjetas de 20 px con la foto en su propio marco de 14 px, y botones de 12 px con la flecha en un cuadro naranja. Datos, filtros y menú, en forma de píldora. Sin bordes en las tarjetas; la única sombra fija es la del buscador de Inicio, que va montado sobre el panel naranja.

**Ventanas.** La ficha y los filtros comparten el mismo fondo oscuro desenfocado, esquinas de 28 a 30 px, botón de cerrar arriba a la derecha y botones de acción siempre a la vista abajo. Solo se desliza el texto, entre la barra y los botones, con una barra delgada separada del borde. En la ficha, la foto va en su propio marco y la ventana toma su forma: se ve entera, con la firma de quien la tomó, y si sobra espacio lo llena la misma foto desenfocada. Al bajar, el nombre pasa a la barra. En el celular, al deslizar la foto se pasa al siguiente animal.

**Preloader.** El perro del logo sale desde abajo, luego el gato, y el perro le da palmadas mientras las huellas se pintan de naranja. Cada huella es un avance real: datos leídos, página dibujada y fotos listas. Aparece al llegar al sitio y al recargar, nunca entre una página y otra, y se retira a los 6 segundos aunque algo no haya cargado.

**Movimiento.** En Inicio suben la palabra, el círculo y los animales, que luego siguen un poco al cursor; más abajo, los de "Hoy te presentamos" se asoman al llegar a ellos. Entre páginas el contenido se funde y la cabecera se queda quieta. Al pasar el cursor, el animal crece, la flecha gira y asoma la descripción. La foto elegida crece hasta la ficha, y el siguiente animal entra desde el lado hacia el que se avanza. En pantallas táctiles no se pierde nada, y todo se desactiva si la persona pide menos movimiento.

**Contenido.** La página no gestiona adopciones: cada ficha lleva a la publicación original; su botón dice a quién se va a ver y en qué sitio ("Ver a Crazy en WUF"), con el icono de salida y una línea que explica qué se hace allí. Lo que la fuente no publica se dice en una línea ("Voz Animal no indica su ciudad"), sin recuadros vacíos, y al filtrar se avisa cuántos animales quedan fuera por no indicar ese dato. Los avisos de más de seis meses van al final, con su mes sobre la foto y un aviso naranja bajo el nombre en la ficha. Las cifras se cuentan en los datos del día; no se inventan cifras, testimonios ni requisitos.

**Tamaños.** Menos de 1180 px: la cabecera deja de mostrar el buscador. Menos de 1080 px: los filtros pasan a un panel que sube desde abajo, con Todos, Perros y Gatos siempre a la vista. Menos de 860 px: menú abajo, portada en columna, buscador que se queda arriba al bajar y ficha a pantalla completa. Menos de 640 px: dos columnas de fotos. Los titulares tienen un tope según el ancho de la pantalla, para que ninguna palabra se corte, tampoco con letra ampliada.

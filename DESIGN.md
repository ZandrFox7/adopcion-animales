---
name: Animales en adopción
colors:
  papel: "#f2f5f1"
  blanco: "#ffffff"
  bosque: "#0c3528"
  bosque-claro: "#17503c"
  menta: "#cfe6d5"
  naranja: "#ff5a1f"
  acento: "#c93a00"
  tinta: "#10201a"
  tenue: "#51605a"
typography:
  familia: Archivo
---
# Diseño

**Idea.** Los animales son los protagonistas: salen de su foto, recortados, y se asoman por encima de tarjetas, círculos y letras enormes. La dirección viene de cuatro referencias elegidas por zandro (PawNest, Pawtify, HAUS y MindWell); se toma su lenguaje, no sus marcas, textos ni fotos.

**Logo.** Un cachorro feliz que abraza a un gato serio, y el nombre en letras redondeadas (Fredoka, licencia OFL, convertidas a trazos). `sitio/logo.svg` va sobre fondos claros. `sitio/icono.svg`, solo el cachorro con borde blanco, es para la pestaña del navegador y fondos oscuros.

**Páginas.** Es un sitio de varias páginas, no una página larga: Inicio presenta y dirige; Animales sirve para buscar; Albergues dice quién publica; Cómo adoptar y Ayudar se leen. Cada una resuelve una sola cosa, y la cabecera marca dónde estás. En pantallas de menos de 860 px el menú pasa a una barra fija abajo, con los mismos cinco destinos, al alcance del pulgar.

**Color.** Fondo casi blanco con un punto de verde (`--papel`) y, encima, paneles blancos, verde bosque (`--bosque`), naranjas o menta (`--menta`). El naranja es el del logo y marca siempre lo elegido (la página actual, la especie, el filtro) y las flechas. El verde bosque reemplazó al negro el 2026-12-26: zandro dejó el color a criterio del diseño. Sobre el naranja va letra oscura (`--tinta`). Para letras naranjas sobre fondo claro se usa `--acento`, más oscuro, porque el naranja puro no se lee bien. Todo texto cumple 4,5 a 1 (3 a 1 en titulares grandes).

**Tipografía.** Archivo, servida desde `sitio/tipografia/`. El titular de cada página va en mayúsculas y muy grueso; los de sección, en minúsculas y algo más livianos, para que se note cuál manda. La palabra ADÓPTAME usa la versión estrecha.

**Portada de Inicio.** Zandro eligió esta composición frente a un panel naranja y frente a un solo animal en grande: fondo claro, ADÓPTAME en verde bosque de lado a lado, un círculo naranja y tres animales delante. A la izquierda, el titular con "esperando" en naranja, la cifra del día y dos botones. Ocupa la primera pantalla y el buscador empieza justo debajo. Al centro va un retrato de cerca y a los lados dos animales de cuerpo entero y distinto pelaje.

**Pie.** Cierra la página con el siguiente paso en grande: ver animales o, si la persona ya está en el listado, cómo adoptar. Por eso ninguna página termina con otro aviso igual. Sobre el borde se apoyan las mascotas del logo, que se mueven solo al pasar el cursor. Debajo van las secciones, búsquedas directas y quiénes publican, con la cantidad del día. En fondo oscuro el logo usa solo las letras (`letras.svg`), porque el gato es negro.

**Crédito.** Zandro quiere que se note que la web fue creada por [toca.pe](https://toca.pe/): es el último bloque del pie en todas las páginas, una banda blanca de lado a lado con el nombre en grande y la flecha naranja. El botón de volver arriba se aparta para no taparla.

**Animales.** Una sola barra: Todos, Perros y Gatos a la vista, y un botón por cada filtro. El botón muestra lo elegido en verde bosque, con una × para quitarlo; sus opciones flotan sobre la lista, sin empujarla, y solo hay un filtro abierto a la vez. El resultado se dice en una frase ("12 perras pequeñas en Lima"). La lista carga por tandas de filas completas con "Ver más", se puede ordenar por edad o por nombre, y los avisos de más de seis meses quedan siempre al final. El corazón guarda animales en el navegador de la persona, sin cuenta; si uno guardado deja de publicarse, se avisa.

**Entradas al buscador.** En Inicio, cinco caminos: menos de 1 año en grande y, a su lado, las otras edades, gatos y Lima. La foto se ve sin velo y el nombre va en su propia etiqueta blanca.

**Albergues.** Una fila por cada uno: a un lado, cuántos animales tiene, dónde está y los botones; al otro, cuatro fotos grandes. Un índice arriba salta a cada fila. Por debajo de 1080 px la fila se vuelve columna.

**Cómo adoptar.** Cada paso se ilustra con lo que la persona verá (la ficha, el botón de salida y el mensaje), dibujado con un animal del día. Son dibujos, no botones. "Copiar las preguntas" las deja listas para pegar en un mensaje; en la ficha, además, con el nombre y el enlace del animal.

**Ayudar.** Tres formas (apadrinar, donar, dar tiempo) y, debajo, tres animales del día que se comparten por WhatsApp con un toque.

**Vista previa al compartir.** `sitio/compartir.png` (1200 x 630) usa solo la marca, sin fotos de los albergues.

**Secciones que se abren.** Al abrir una se cierra la anterior y la página no se mueve: se reserva el alto de la respuesta más larga (`prepararDudas` en `sitio/js/vista/paginas.js`).

**Siluetas.** `recolector/recortes.py` las crea con el programa libre rembg y descarta las que salen incompletas, con más de una figura o con el borde borroso. Solo de albergues, nunca de avisos de particulares (Wukta). Si un animal no tiene silueta, se muestra su foto completa. Las que pasan el filtro y aun así se ven mal (con un pedazo del fondo, una mano o una parte cortada) se anotan en `RECORTES_MALOS`, en `sitio/js/modelo.js`. En los encabezados salen solo retratos de cerca y de pelaje claro, porque dos de los fondos son oscuros. Cambian cada día. En la ficha se ve siempre la foto original, con la firma de quien la tomó.

**Formas.** Paneles de 28 px de radio, tarjetas de 20 px con la foto en su propio marco de 14 px, y botones de 12 px con la flecha en un cuadro naranja. Datos, filtros y menú, en forma de píldora. Sin bordes en las tarjetas; la única sombra fija es la del buscador de Inicio, que va montado sobre el panel naranja.

**Ventanas.** La ficha y los filtros comparten el mismo fondo oscuro desenfocado, esquinas de 28 a 30 px, botón de cerrar arriba a la derecha y botones de acción siempre a la vista abajo. Solo se desliza el texto, entre la barra y los botones, con una barra delgada separada del borde. En la ficha, la foto va en su propio marco y la ventana toma su forma: se ve entera, con la firma de quien la tomó, y si sobra espacio lo llena la misma foto desenfocada. Al bajar, el nombre pasa a la barra. En el celular, al deslizar la foto se pasa al siguiente animal.

**Preloader.** El perro del logo sale desde abajo, luego el gato, y el perro le da palmadas mientras las huellas se pintan de naranja. Cada huella es un avance real: datos leídos, página dibujada y fotos listas. Aparece al llegar al sitio y al recargar, nunca entre una página y otra, y se retira a los 6 segundos aunque algo no haya cargado.

**Desplazamiento.** La rueda del mouse mueve la página con inercia (`sitio/js/rueda.js`): cada muesca suma distancia y se recorre frenando, también dentro de la ficha y de los filtros. El panel táctil, el dedo, el teclado y la barra conservan su movimiento normal, y si alguno interviene, toma el control.

**Al bajar.** Cada cosa llega a su manera y una sola vez: los títulos salen de su línea, las fotos se destapan de abajo hacia arriba, los paneles suben, los animales de "Hoy te presentamos" se asoman y las barras de "Quiénes publican" crecen según cuántos animales tiene cada uno. Pasada una pantalla aparece el botón para volver arriba, con un anillo que marca cuánto va de la página.

**Al pasar el cursor.** Todo lo que se puede tocar responde: el relleno sale del cuadro de la flecha y cubre el botón; una sombra gris sigue al cursor por el menú; la tarjeta sube, muestra dos líneas de su descripción y una flecha; de las cuatro entradas de Inicio, la señalada conserva el color; de las cuatro fotos de un albergue, la señalada se abre. Los animales recortados siguen un poco al cursor. Lo elegido se desliza de una opción a otra, y de una página a la siguiente el naranja del menú viaja hasta la nueva.

**Movimiento.** Al entrar a Inicio suben la palabra, el círculo y los animales. Entre páginas el contenido se funde y la cabecera se queda quieta. La foto elegida crece hasta la ficha, y el siguiente animal entra desde el lado hacia el que se avanza. En pantallas táctiles no se pierde nada, y todo se desactiva, también la inercia, si la persona pide menos movimiento.

**Contenido.** La página no gestiona adopciones: cada ficha lleva a la publicación original; su botón dice a quién se va a ver y en qué sitio ("Ver a Crazy en WUF"), con el icono de salida y una línea que explica qué se hace allí. Lo que la fuente no publica se dice en una línea ("Voz Animal no indica su ciudad"), sin recuadros vacíos, y al filtrar se avisa cuántos animales quedan fuera por no indicar ese dato. Los avisos de más de seis meses van al final, con su mes sobre la foto y un aviso naranja bajo el nombre en la ficha. Las cifras se cuentan en los datos del día; no se inventan cifras, testimonios ni requisitos.

**Tamaños.** Cada tramo aprovecha su pantalla; no es la misma página encogida.

- **Más de 1700 px:** crecen juntos el ancho útil (`--tope`), la letra y los botones. Por eso las medidas de los controles van en `rem`.
- **Menos de 1180 px:** la cabecera deja de mostrar el buscador.
- **Menos de 960 px:** los filtros pasan a un panel que sube desde abajo, con Todos, Perros y Gatos siempre a la vista.
- **Menos de 860 px (tablet en vertical):** menú abajo, portada en columna con el titular a la izquierda y los botones a la derecha, buscador que se queda arriba al bajar y ficha como hoja centrada. Las secciones siguen en columnas.
- **Menos de 700 px:** las secciones pasan a una columna y las fotos del listado a dos.
- **Menos de 520 px (celular):** ficha a pantalla completa y especies con el número en un segundo renglón, para que quepan las cuatro.
- **Celular acostado (menos de 520 px de alto):** el menú vuelve a la cabecera, en una sola línea, porque dos barras ocupaban un tercio de la pantalla.

En la portada los animales toman el alto que sobra (`--resto` es lo que ocupa todo lo demás), para que "Encontrar compañero" se vea sin bajar aunque la barra del navegador reste espacio. Los titulares tienen un tope según el ancho de la pantalla, para que ninguna palabra se corte, tampoco con letra al doble.

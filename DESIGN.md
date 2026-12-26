---
name: Animales en adopción
colors:
  papel: "#faf3ec"
  blanco: "#ffffff"
  tinta: "#4a3a33"
  tenue: "#6f5e55"
  oscuro: "#6b5346"
  vivo: "#f8c3a3"
  acento: "#a34a27"
  acento-grande: "#c66a3e"
  tono: "#fdeadf"
  tono-2: "#e3f0f5"
  palabra: "#a3cfe0"
typography:
  familia: Archivo
---
# Diseño

**Idea.** Los animales son los protagonistas: salen de su foto, recortados, y se paran delante de letras enormes y círculos. La dirección viene de cuatro referencias elegidas por zandro (PawNest, Pawtify, HAUS y MindWell); se toma su lenguaje, no sus marcas, textos ni fotos.

**Logo.** Un cachorro feliz que abraza a un gato serio, y el nombre en letras redondeadas (Fredoka, licencia OFL, convertidas a trazos). `sitio/logo.svg` va sobre fondos claros. `sitio/icono.svg`, solo el cachorro con borde blanco, es para la pestaña del navegador y fondos oscuros.

**Páginas.** Es un sitio de varias páginas, no una página larga: Inicio presenta y dirige; Animales sirve para buscar; Albergues dice quién publica; Cómo adoptar y Ayudar se leen. Cada una resuelve una sola cosa, y la cabecera marca dónde estás.

**Compacto.** Zandro pidió que sea fácil de usar y con secciones más compactas (2026-12-26). Salvo los listados, cada sección cabe entera en una pantalla de computadora: el aire entre secciones es de 36 a 64 px (`--franja`), los titulares llegan a 48 px y lo que se compara va lado a lado, no uno debajo de otro. Lo enorme queda para la portada y para el nombre del animal del día. No se repite un enlace que ya está a la vista en la cabecera.

**Menú en el celular.** En pantallas de menos de 860 px el menú pasa a una barra fija abajo, con los mismos cinco destinos, al alcance del pulgar.

**Color.** Colores pastel, por pedido de zandro (2026-12-26): el negro con naranja intenso le pareció demasiado llamativo para una página de adopción, y antes había descartado un verde bosque. El fondo es crema (`--papel`), y las secciones con color alternan un durazno (`--tono`) y un celeste (`--tono-2`) muy claros. En lugar de negro se usa marrón: `--tinta` para las letras y `--oscuro` para los botones. `--vivo`, el durazno del círculo, marca lo elegido (la página actual, la especie) y las flechas, siempre con letra oscura encima. Para letras de color sobre fondo claro se usa `--acento`, o `--acento-grande` desde 24 px. Todo texto cumple 4,5 a 1 (3 a 1 en titulares grandes). Las dos palabras gigantes, ADÓPTAME y el nombre del animal del día, son decorado y van más claras: lo que dicen se repite en el titular y en el botón. Los nombres de las variables dicen para qué sirve cada color, así que cambiar la paleta es cambiar el bloque del inicio del CSS.

**Franjas.** Las secciones van de borde a borde y se distinguen por su fondo (crema, blanco, durazno o celeste), no por cajas redondeadas. Nunca hay dos franjas seguidas del mismo color, y antes del pie queda crema a la vista, para que las mascotas del logo se recorten bien.

**Tipografía.** Archivo, servida desde `sitio/tipografia/`. Es variable también en el ancho, y de eso vive el sitio: ADÓPTAME, ALBERGUES, CÓMO ADOPTAR y AYUDAR usan cada una su ancho de letra (de 62 a 125 %) para medir lo mismo con casi el mismo alto. Los titulares de sección van en minúsculas, grandes y muy juntos.

**Portada de Inicio.** Zandro eligió esta composición frente a un panel naranja y frente a un solo animal en grande: fondo claro, ADÓPTAME en celeste de lado a lado, un círculo durazno y tres animales delante. A la izquierda, el titular con "esperando" en color, la cifra del día y dos botones. Ocupa la primera pantalla y el buscador empieza justo debajo. Al centro va un retrato de cerca y a los lados dos animales de cuerpo entero y distinto pelaje.

**Pie.** Cierra la página con el siguiente paso en grande: ver animales o, si la persona ya está en el listado, cómo adoptar. Por eso ninguna página termina con otro aviso igual. Sobre el borde se apoyan las mascotas del logo, que se mueven solo al pasar el cursor. Debajo van búsquedas directas y quiénes publican, con la cantidad del día; las secciones no se repiten, porque ya están en la cabecera o en la barra de abajo. En fondo oscuro el logo usa solo las letras (`letras.svg`), porque el gato es negro.

**Crédito.** Zandro quiere que se note que la web fue creada por [toca.pe](https://toca.pe/): es el último bloque del pie en todas las páginas, la única banda oscura del pie, de lado a lado, con el nombre en blanco y en grande. El botón de volver arriba se aparta para no taparla.

**Animales.** Una sola barra: Todos, Perros y Gatos a la vista, y un botón por cada filtro. El botón muestra lo elegido en marrón, con una × para quitarlo; sus opciones flotan sobre la lista, sin empujarla, y solo hay un filtro abierto a la vez. El resultado se dice en una frase ("12 perras pequeñas en Lima"). La lista carga por tandas de filas completas con "Ver más", se puede ordenar por edad o por nombre, y los avisos de más de seis meses quedan siempre al final. El corazón guarda animales en el navegador de la persona, sin cuenta; si uno guardado deja de publicarse, se avisa.

**Hoy te presentamos.** Una franja durazno muestra a los animales del día de uno en uno, en grande, con su nombre detrás. `escenario.js` ajusta el ancho de la letra al largo de cada nombre. Se pasa con las miniaturas, las flechas o el dedo; nunca avanza solo.

**Encabezados.** Albergues, Cómo adoptar y Ayudar abren con una franja baja: a la izquierda el nombre de la página y para qué sirve; a la derecha, un círculo y un animal. El contenido empieza en la primera pantalla. En el celular el nombre va de lado a lado, y el texto y el animal comparten la línea de abajo.

**Entradas al buscador.** Cinco tiras que comparten el ancho: edades, gatos y Lima. La primera empieza abierta; al señalar otra, esa se abre y las demás ceden. La foto se ve sin velo y el nombre va en una etiqueta en la esquina. Se eligen fotos verticales, porque en una tira angosta se ve al animal casi entero.

**Albergues.** En Inicio, dos por línea, con su nombre, cuántos animales tienen y las caras de tres. En su página, uno por fila: a un lado quién es y sus dos botones; al otro, cuatro fotos que se abren al señalarlas (tres por debajo de 1080 px). Los seis se recorren rápido, así que no hace falta un índice.

**Cómo adoptar.** Los tres pasos van lado a lado. Cada uno muestra lo que la persona verá (la ficha, el botón de salida y el mensaje), dibujado con un animal del día. Son dibujos, no botones, y por debajo de 600 px se quitan: quedan el número y el texto. Las preguntas y las dudas comparten una sección. "Copiar las preguntas" las deja listas para pegar en un mensaje; en la ficha, además, con el nombre y el enlace del animal.

**Ayudar.** Primero lo que se hace en un toque: tres animales del día para compartir por WhatsApp. Después, apadrinar, donar y dar tiempo, una fila por cada forma, con sus enlaces.

**Vista previa al compartir.** `sitio/compartir.png` (1200 x 630) usa solo la marca, sin fotos de los albergues.

**Secciones que se abren.** Al abrir una se cierra la anterior y la página no se mueve: se reserva el alto de la respuesta más larga (`prepararDudas` en `sitio/js/vista/paginas.js`).

**Siluetas.** `recolector/recortes.py` las crea con el programa libre rembg y descarta las que salen incompletas, con más de una figura o con el borde borroso. Solo de albergues, nunca de avisos de particulares (Wukta). Si un animal no tiene silueta, se muestra su foto completa. Las que pasan el filtro y aun así se ven mal (con un pedazo del fondo, una mano o una parte cortada) se anotan en `RECORTES_MALOS`, en `sitio/js/modelo.js`. En los encabezados salen solo retratos de cerca y de pelaje claro, para que se distingan de las letras oscuras. Cambian cada día. En la ficha se ve siempre la foto original, con la firma de quien la tomó.

**Formas.** Franjas de borde a borde sin radio; fotos de 20 px de radio; tarjetas y ventanas de 28 px; botones de 12 px con la flecha en un cuadro durazno. Datos, filtros y enlaces cortos, en forma de píldora. Los albergues y los pasos van en tarjetas; las demás listas se separan con líneas.

**Ventanas.** La ficha y los filtros comparten el mismo fondo oscuro desenfocado, esquinas de 28 a 30 px, botón de cerrar arriba a la derecha y botones de acción siempre a la vista abajo. Solo se desliza el texto, entre la barra y los botones, con una barra delgada separada del borde. En la ficha, la foto va en su propio marco y la ventana toma su forma: se ve entera, con la firma de quien la tomó, y si sobra espacio lo llena la misma foto desenfocada. Al bajar, el nombre pasa a la barra. En el celular, al deslizar la foto se pasa al siguiente animal.

**Preloader.** El perro del logo sale desde abajo, luego el gato, y el perro le da palmadas mientras las huellas se pintan de durazno. Cada huella es un avance real: datos leídos, página dibujada y fotos listas. Aparece al llegar al sitio y al recargar, nunca entre una página y otra, y se retira a los 6 segundos aunque algo no haya cargado.

**Desplazamiento.** La rueda del mouse mueve la página con inercia (`sitio/js/rueda.js`): cada muesca suma distancia y se recorre frenando, también dentro de la ficha y de los filtros. El panel táctil, el dedo, el teclado y la barra conservan su movimiento normal, y si alguno interviene, toma el control.

**Al bajar.** Cada cosa llega a su manera y una sola vez: los títulos salen de su línea, las fotos se destapan de abajo hacia arriba, las filas suben y los animales se asoman. Pasada una pantalla aparece el botón para volver arriba, con un anillo que marca cuánto va de la página.

**Al pasar el cursor.** Todo lo que se puede tocar responde, y despacio: zandro pidió que ningún efecto se sienta rápido. Los colores tardan 0,45 s, lo que se mueve 0,75 s y las fotos 1,1 s, con una curva que arranca y termina suave (`--calma`). Los tiempos están juntos al inicio del CSS; no se escriben otros sueltos. El relleno sale del cuadro de la flecha y cubre el botón; una línea sigue al cursor por el menú; la fila de un albergue se llena de durazno claro desde abajo; la tarjeta sube y muestra dos líneas de su descripción. Los animales recortados siguen un poco al cursor. Lo elegido se desliza de una opción a otra.

**Movimiento.** Al entrar a Inicio suben la palabra, el círculo y los animales. Entre páginas el contenido se funde y la cabecera se queda quieta. La foto elegida crece hasta la ficha, y el siguiente animal entra desde el lado hacia el que se avanza. En pantallas táctiles no se pierde nada, y todo se desactiva, también la inercia, si la persona pide menos movimiento.

**Contenido.** La página no gestiona adopciones: cada ficha lleva a la publicación original; su botón dice a quién se va a ver y en qué sitio ("Ver a Crazy en WUF"), con el icono de salida y una línea que explica qué se hace allí. Lo que la fuente no publica se dice en una línea ("Voz Animal no indica su ciudad"), sin recuadros vacíos, y al filtrar se avisa cuántos animales quedan fuera por no indicar ese dato. Los avisos de más de seis meses van al final, con su mes sobre la foto y un aviso en durazno bajo el nombre en la ficha. Las cifras se cuentan en los datos del día; no se inventan cifras, testimonios ni requisitos.

**Tamaños.** Cada tramo aprovecha su pantalla; no es la misma página encogida.

- **Más de 1700 px:** crecen juntos el ancho útil (`--tope`), la letra y los botones. Por eso las medidas de los controles van en `rem`.
- **Menos de 1180 px:** la cabecera deja de mostrar el buscador, y "Hoy te presentamos" baja de alto y omite la descripción. El corazón lleva la palabra "Guardados" siempre que cabe.
- **Menos de 1080 px:** cada albergue muestra tres fotos y los pasos de Inicio van debajo de su título.
- **Menos de 960 px:** los filtros pasan a un panel que sube desde abajo, con Todos, Perros y Gatos siempre a la vista.
- **Menos de 860 px (tablet en vertical):** menú abajo, portada en columna con el titular a la izquierda y los botones a la derecha, ficha como hoja centrada y cada paso con su dibujo al lado. En "Hoy te presentamos" los datos van debajo del animal, sobre blanco.
- **Menos de 700 px:** las secciones pasan a una columna y las fotos del listado a dos.
- **Menos de 520 px (celular):** ficha a pantalla completa y especies con el número en un segundo renglón, para que quepan las cuatro.
- **Celular acostado (menos de 520 px de alto):** el menú vuelve a la cabecera, en una sola línea, porque dos barras ocupaban un tercio de la pantalla.

En la portada los animales toman el alto que sobra (`--resto` es lo que ocupa todo lo demás), para que "Encontrar compañero" se vea sin bajar aunque la barra del navegador reste espacio. Los titulares tienen un tope según el ancho de la pantalla, para que ninguna palabra se corte, tampoco con letra al doble.

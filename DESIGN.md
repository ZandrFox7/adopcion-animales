---
name: Animales en adopción
description: Explorador de perros y gatos en adopción en Perú, con la ficha fija al lado del muro de fotos.
colors:
  cielo: "#8fcbf7"
  cielo-claro: "#b9dffb"
  carmin: "#c4123c"
  noche: "#0a1c2e"
  fondo: "#ffffff"
  fondo-oscuro: "#0a1622"
  suave: "#e6f3fd"
  suave-oscuro: "#152838"
  tinta: "#0a1c2e"
  tinta-oscuro: "#eaf4fc"
  tenue: "#4b6072"
  tenue-oscuro: "#a3b9cb"
  linea: "#c9dceb"
  linea-oscuro: "#2b4358"
  control: "#6c8396"
  control-oscuro: "#6f8a9f"
  foco: "#0b5cad"
  foco-oscuro: "#8fcbf7"
typography:
  display:
    fontFamily: "Mona Sans, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 1.35rem + 2.5vw, 4.25rem)"
    fontWeight: 850
    lineHeight: 1.02
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 118"
  nombre:
    fontFamily: "Mona Sans, system-ui, sans-serif"
    fontSize: "clamp(2.75rem, 1.4rem + 4vw, 5.25rem)"
    fontWeight: 850
    lineHeight: 0.95
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 118"
  headline:
    fontFamily: "Mona Sans, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 1.2rem + 4vw, 4.75rem)"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 118"
  title:
    fontFamily: "Mona Sans, system-ui, sans-serif"
    fontSize: "1.625rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 118"
  dato:
    fontFamily: "Mona Sans, system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 750
    lineHeight: 1.2
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 108"
  body:
    fontFamily: "Mona Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  boton:
    fontFamily: "Mona Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 650
    lineHeight: 1.2
  label:
    fontFamily: "Mona Sans, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.35
rounded:
  etiqueta: "6px"
  foto: "8px"
  control: "10px"
  panel: "12px"
  hoja: "16px"
  chip: "22px"
  boton: "24px"
  boton-ficha: "27px"
  circulo: "50%"
spacing:
  controles: "10px"
  muro-columnas: "10px"
  muro-filas: "24px"
  ficha: "28px"
components:
  boton-primario:
    backgroundColor: "{colors.carmin}"
    textColor: "#ffffff"
    typography: "{typography.boton}"
    rounded: "{rounded.boton}"
    padding: "10px 22px"
  boton-primario-hover:
    backgroundColor: "{colors.noche}"
    textColor: "#ffffff"
  boton-claro:
    backgroundColor: "transparent"
    textColor: "{colors.tinta}"
    typography: "{typography.boton}"
    rounded: "{rounded.boton}"
    padding: "10px 22px"
  boton-claro-hover:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.fondo}"
  boton-icono:
    backgroundColor: "{colors.noche}"
    textColor: "#ffffff"
    rounded: "{rounded.circulo}"
    size: "48px"
  boton-icono-hover:
    backgroundColor: "{colors.carmin}"
  chip-especie:
    backgroundColor: "{colors.suave}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.chip}"
    padding: "0 15px"
    height: "44px"
  chip-especie-hover:
    backgroundColor: "{colors.cielo}"
    textColor: "{colors.noche}"
  chip-especie-elegido:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.fondo}"
  lista-filtro:
    backgroundColor: "{colors.fondo}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.control}"
    padding: "17px 24px 0 13px"
    height: "48px"
  lista-filtro-activa:
    backgroundColor: "{colors.cielo}"
    textColor: "{colors.noche}"
  busqueda:
    backgroundColor: "{colors.fondo}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.chip}"
    padding: "0 12px 0 44px"
    height: "44px"
  foto-muro:
    backgroundColor: "{colors.suave}"
    rounded: "{rounded.foto}"
  foto-muro-asoma:
    backgroundColor: "{colors.cielo}"
    textColor: "{colors.noche}"
    padding: "10px 12px"
  etiqueta-antiguo:
    backgroundColor: "{colors.noche}"
    textColor: "#ffffff"
    rounded: "{rounded.etiqueta}"
    padding: "3px 9px"
  ficha:
    backgroundColor: "{colors.cielo}"
    textColor: "{colors.noche}"
---
# Design System: Animales en adopción

## Overview

**Creative North Star: "El explorador a dos paneles"**

A la izquierda queda fija la ficha de un animal; a la derecha, el muro de fotos con sus filtros. Elegir otra foto cambia la ficha sin tapar la lista, así se pueden comparar animales. En pantallas de menos de 1024 px la ficha se abre a pantalla completa.

Las fotos llevan el peso de la página. El azul cielo identifica la ficha, el carmín señala qué hacer y el resto se queda en blanco o azul noche. Los títulos y los nombres de los animales van anchos y muy pesados; todo lo demás, en letra normal.

La página no gestiona adopciones: cada ficha lleva a la publicación original. Lo que la fuente no publica se dice ("No indica"). Los avisos de más de seis meses van al final, con su mes sobre la foto. El animal que se muestra al entrar es siempre de un albergue, nunca de un aviso de particulares (Wukta), porque algunas fotos son afiches con teléfonos; por eso esas fotos se ven enteras en la ficha.

**Key Characteristics:**

- Dos paneles desde 1024 px; ficha a pantalla completa por debajo.
- Muro de fotos en filas de igual alto, sin tarjetas.
- Dos colores con función: cielo para la ficha, carmín para la acción.
- Una sola familia tipográfica, con contraste de ancho y peso.
- Modo claro y oscuro; la ficha no cambia de color.

## Colors

Azul cielo, carmín y azul noche sobre blanco. Los nombres son los de las variables de `sitio/css/estilos.css`. En las variables que cambian con el modo, el valor oscuro lleva aquí el sufijo `-oscuro`; en el CSS es una sola variable con `light-dark()`.

### Primary

- **Carmín** (#c4123c): botón principal, contorno de la foto elegida, número de filtros activos, texto seleccionado y fondo de "Cómo adoptar". Con texto blanco da un contraste de 6,0:1.

### Secondary

- **Cielo** (#8fcbf7): fondo de la ficha en ambos modos, encabezado en celular y tableta, filtro activo, franja que asoma sobre la foto y la correa de "Cómo adoptar". Hace resaltar los pelajes marrones, negros y naranjas. Con texto noche da 9,9:1.
- **Cielo claro** (#b9dffb): solo el fondo detrás de la foto de la ficha.

### Neutral

- **Noche** (#0a1c2e): texto sobre cielo, advertencias, fecha de los avisos antiguos, botones de icono y pie de página. Es fijo en ambos modos.
- **Fondo** (#ffffff, oscuro #0a1622): la página y el muro.
- **Suave** (#e6f3fd, oscuro #152838): chips de especie, separador de avisos antiguos, enlaces de ayuda y espacio de las fotos mientras cargan.
- **Tinta** (#0a1c2e, oscuro #eaf4fc): texto general y chip elegido.
- **Tenue** (#4b6072, oscuro #a3b9cb): edad y sexo bajo la foto, conteos y etiquetas de los filtros. Al menos 5,8:1 sobre fondo y suave.
- **Línea** (#c9dceb, oscuro #2b4358): divisiones y borde de las listas en reposo.
- **Control** (#6c8396, oscuro #6f8a9f): borde de la búsqueda y del botón claro.
- **Foco** (#0b5cad, oscuro #8fcbf7): contorno al navegar con teclado. Dentro de la ficha es noche; dentro de "Cómo adoptar", blanco.

### Named Rules

**The Carmín Rule.** El carmín solo marca la acción principal, lo elegido, los filtros activos y la sección "Cómo adoptar". Al pasar el cursor puede llenar un botón de icono o un enlace de ayuda; no se usa de adorno.

**The Ficha Celeste Rule.** La ficha es azul cielo con texto noche en modo claro y en modo oscuro. Dentro de ella, `--tinta`, `--control` y `--foco` pasan a noche y `--fondo` a blanco.

**The Carmín sobre Cielo Rule.** Carmín y cielo juntos dan 3,4:1: sirven para formas y bordes, no para texto de lectura.

## Typography

**Display Font:** Mona Sans (con system-ui, sans-serif)
**Body Font:** Mona Sans (con system-ui, sans-serif)

Una sola familia variable, servida desde `sitio/tipografia/` con licencia OFL. El ancho se controla con `font-stretch`: 118 % en títulos, 108 % en nombres bajo la foto y datos clave, 100 % en el resto.

### Hierarchy

- **Display** (850, `clamp(2.25rem, 1.35rem + 2.5vw, 4.25rem)`, 1.02, -0.03em): el título de la página. Uno solo.
- **Nombre** (850, `clamp(2.75rem, 1.4rem + 4vw, 5.25rem)`, 0.95, -0.03em): el nombre del animal en la ficha. Es el texto más grande de la página.
- **Headline** (800, `clamp(2.25rem, 1.2rem + 4vw, 4.75rem)`, 1.02, -0.03em): "Cómo adoptar" y "Ayudar".
- **Title** (800, 1.625rem, 1.1, -0.03em): pasos para adoptar. Otros títulos menores van de 1.25rem a 2.125rem con el mismo ancho y peso; la cuenta de resultados usa 1.375rem y peso 750.
- **Dato** (750, 1.1875rem, 1.2, -0.01em, ancho 108 %): edad, tamaño, sexo y ciudad en la ficha. Un dato que falta baja a peso 450. El nombre bajo la foto usa el mismo tratamiento a 1.0625rem.
- **Body** (400, 1rem, 1.55): texto general. La descripción del animal sube a 1.0625rem, con un máximo de 65ch; la introducción, a 1.125rem y 48ch.
- **Botón** (650, 1rem, 1.2): botones, chips y enlaces de acción. En la ficha, 1.0625rem.
- **Label** (400, 0.9375rem, 1.35): rasgos bajo la foto. Etiquetas menores a 0.875rem y, dentro de las listas de filtro, 0.75rem.

### Named Rules

**The Ancho y Pesado Rule.** Solo los títulos y los nombres de animales se ensanchan. La jerarquía sale del ancho, el peso y el tamaño, nunca de otra familia ni de mayúsculas.

## Layout

- **Computadora (desde 1024 px):** dos columnas, 43 y 57 partes. La ficha queda fija y ocupa el alto de la pantalla: foto y datos clave arriba, nombre y texto con desplazamiento propio, acciones siempre visibles abajo.
- **Tableta y celular (hasta 1023 px):** una columna con encabezado azul cielo. La ficha se abre a pantalla completa, con las acciones fijas abajo.
- **Filtros:** la barra se queda arriba al bajar. Por encima de 1360 px las cinco listas están a la vista; hasta 1360 px pasan a un panel que sube desde abajo.
- **Muro:** filas de unos 250 px de alto, con 10 px entre columnas y 24 px entre filas. Hasta 600 px, filas de unos 200 px, con 8 y 20 px.
- **Márgenes:** la columna del muro usa `clamp(16px, 2.6vw, 44px)` a los lados. Las secciones de abajo se limitan a 1360 px y usan `clamp(56px, 8vw, 120px)` arriba y abajo.
- **Cómo adoptar:** tres columnas; una sola hasta 760 px.

## Elevation & Depth

La página es plana. La profundidad sale del contraste entre paneles de color, no de sombras: ni las fotos ni la ficha proyectan una.

### Shadow Vocabulary

- **Panel de filtros** (`box-shadow: 0 -12px 50px #0a1c2e40`): solo el panel que sube desde abajo, porque tapa el muro. Va sobre un velo `#0a1c2ea6`; el de la ficha a pantalla completa es `#0a1c2ec7`.

## Shapes

- **Fotos:** conservan su proporción (entre 0,62 y 1,5) en filas de igual alto, con esquinas de 8 px. En la ficha, la foto llega al borde y solo redondea la esquina interior (12 px).
- **Controles:** listas de filtro y avisos de 10 px; botones, chips y búsqueda en forma de píldora (radio igual a la mitad de su alto); botones de icono circulares de 48 px.
- **Bordes:** 1,5 px en controles; 1 px en la barra de filtros. Las divisiones de la ficha son noche al 30 % (`#0a1c2e4d`).
- **Iconos:** de línea, 22 px, trazo de 2 y puntas redondas.
- **La correa:** una línea ondulada azul cielo de 12 px une los tres pasos para adoptar. Es el único adorno de la página.

## Components

Los efectos de cursor viven en `@media(hover:hover)`. En pantallas táctiles no se pierde nada, porque todo está en la ficha. Todo control muestra un contorno de foco de 3 px, separado 2 px.

### Buttons

Píldoras sólidas, fáciles de tocar.

- **Principal:** carmín con texto blanco, alto mínimo de 48 px (54 px en la ficha) y relleno de 10 px 22 px. Al pasar el cursor se llena de noche de izquierda a derecha en 0,4 s.
- **Claro:** transparente con borde control. Al pasar el cursor se llena de tinta y el texto pasa a fondo.
- **Icono:** círculo noche de 48 px con icono blanco; pasa a carmín con el cursor. Anterior y siguiente mueven su flecha 4 px y cerrar gira 90°. Desactivado: noche al 20 % en computadora, blanco al 70 % en celular.
- **Enlace:** texto subrayado de peso 650, para "Quitar filtros" y "Verlos".

### Chips

- **Especie:** píldora suave de 44 px con su conteo en tenue. Con el cursor, cielo; elegida, tinta con texto fondo. Hasta 1023 px la fila se desliza de lado.

### Inputs / Fields

- **Lista de filtro:** 48 px de alto, etiqueta pequeña arriba y valor abajo. Borde línea en reposo y control con el cursor. Con un valor elegido se llena de cielo. Cada opción dice cuántos animales quedarían, y se desactiva si no queda ninguno.
- **Búsqueda:** píldora de 44 px con borde control y lupa a la izquierda.

### Cards / Containers

- **Foto del muro:** sin tarjeta, borde ni sombra; debajo van el nombre y, en tenue, edad y sexo. Con el cursor o el teclado la foto se acerca (1,07) y asoma una franja cielo con tamaño, ciudad y quién la publica. Solo con el cursor, las demás se atenúan al 60 %, menos la elegida.
- **Foto elegida:** contorno interior carmín de 4 px con un filete del color de fondo de 3 px. Solo se marca cuando la ficha está al lado.
- **Aviso antiguo:** etiqueta noche con texto blanco, arriba a la izquierda de la foto, con el mes del aviso o de la foto. Un separador suave explica el grupo.
- **Sin foto:** el espacio queda en suave y dice "Sin foto".

### Navigation

- Marca con icono y dos enlaces de peso 600. Con el cursor, una línea de 2,5 px se dibuja de izquierda a derecha y el icono de la marca se balancea. En celular los enlaces siguen visibles, a 14 px.

### Ficha

Es la pieza propia de esta página. Reúne la foto grande, cuatro datos clave siempre en el mismo orden (edad, tamaño, sexo, ciudad), el nombre, la fecha del aviso, la descripción, tres preguntas para quien publica y dos acciones: "Adoptar en…" (o "Ver aviso en…" si es de Wukta) y compartir por WhatsApp. La fecha se vuelve una advertencia noche si el aviso tiene más de seis meses.

La foto elegida crece desde el muro hasta la ficha en 0,45 s con `cubic-bezier(.16,1,.3,1)`, la curva de casi todos los efectos. Si la persona pide menos movimiento, se quitan las animaciones y las transiciones.

### Filas de ayuda

Lista de organizaciones separadas por líneas, no tarjetas. Con el cursor, la fila se llena de cielo de izquierda a derecha y sus enlaces pasan a blanco.

## Do's and Don'ts

### Do:

- **Do** dejar que las fotos conserven su proporción, entre 0,62 y 1,5.
- **Do** escribir "No indica" cuando la fuente no publica un dato.
- **Do** mostrar enteras en la ficha las fotos de Wukta, porque pueden ser afiches.
- **Do** poner al final los avisos de más de seis meses, con su mes sobre la foto.
- **Do** probar cada cambio en modo claro y oscuro, y con teclado.
- **Do** usar las variables de `:root`; ahí se cambia la identidad de la página.

### Don't:

- **Don't** usar carmín de adorno ni para texto sobre cielo.
- **Don't** poner bordes ni sombras a las fotos del muro.
- **Don't** abrir la página con un animal de Wukta.
- **Don't** esconder información que solo aparezca al pasar el cursor.
- **Don't** agregar otra familia tipográfica.
- **Don't** inventar cifras, requisitos ni historias de adopción.

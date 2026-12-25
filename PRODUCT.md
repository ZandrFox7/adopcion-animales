# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Principal (confirmado):** personas que quieren adoptar un perro o un gato. Necesitan encontrar un animal que encaje con ellas y llegar a quien lo publica.

**Secundario (inferido de la sección "Ayudar"):** personas que no pueden adoptar, pero quieren apadrinar, donar o ser voluntarias.

## Product Purpose

Reúne en un solo lugar animales en adopción que hoy están repartidos en sitios de albergues, fundaciones y avisos, para apoyar la causa de la adopción. Funciona bien cuando alguien encuentra un animal y llega a su publicación original.

**Por decidir:** si es un servicio público para difundir, un proyecto de portafolio o un aprendizaje.

## Positioning

Un solo buscador para varias fuentes, actualizado una vez al día. No es un albergue ni gestiona adopciones: cada ficha lleva a la publicación original.

## Operating Context

- La persona busca o filtra, abre una ficha, va a la publicación original y coordina la adopción allí. También puede compartir la ficha por WhatsApp.
- Las fuentes son WUF, Voz Animal, Ángeles Peludos, Fundación Vako (Trujillo), Callejeritos sin hogar y Wukta (avisos). Los animales de Patitas Felices, de la Municipalidad de Surco, solo se enlazan.
- GitHub Actions lee las fuentes a diario y publica en GitHub Pages. La hora puede atrasarse.

## Capabilities and Constraints

- Sin base de datos por ahora (confirmado): los datos salen de `sitio/animales.json`.
- Actualizar una vez al día es suficiente (confirmado).
- Organización MVC (confirmado): `recolector/` lee los datos y `sitio/` los muestra. HTML, CSS y JavaScript sin framework.
- Los datos son desiguales. Callejeritos solo da nombre y foto; Callejeritos y Ángeles Peludos no indican especie; las fichas de WUF se completan por tandas. La interfaz debe funcionar con campos vacíos.
- Un animal puede haber sido adoptado después de la última lectura. Hay que pedir que se confirme si sigue disponible.
- Los datos y las fotos no se guardan en el repositorio: pertenecen a quienes los publican.
- Alcance: Perú (supuesto; zandro no lo ha confirmado).

**Por decidir:** qué hacer con los avisos de particulares de Wukta, porque algunas fotos son afiches con teléfonos.

**Pendiente:** permiso de las fuentes para usar sus fotos y textos antes de difundir la página.

## Brand Commitments

- La página se llama "Animales en adopción" y está en español.
- El primer diseño solo servía para validar el funcionamiento: no hay que conservarlo (confirmado).

## Evidence on Hand

- Fichas y fotos reales de las fuentes, generadas con `python actualizar.py`.
- No hay testimonios, historias de adopción, cifras de adopciones ni acuerdos con albergues. No inventarlos ni sugerir que existen.

## Product Principles

1. El animal es lo principal; todo lo demás ayuda a encontrarlo.
2. Llevar pronto a quien lo publica, sin ponerse en medio.
3. Decir lo que no se sabe: fecha, especie o disponibilidad sin confirmar.
4. Dar crédito a la fuente en cada ficha.

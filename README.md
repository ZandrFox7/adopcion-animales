# Animales en adopción

Lee los perros y gatos en adopción publicados por [WUF](https://www.wuf.pe/adoptawuf) (Perú) y los muestra en una página con buscador y filtros. No usa base de datos: todo queda en un archivo JSON.

## Usarlo en tu computadora

Necesitas Python 3.

```
pip install -r requirements.txt
python actualizar.py
python -m http.server -d sitio
```

Luego abre http://localhost:8000. La lectura tarda unos 3 minutos, porque espera un segundo entre pedidos para no cargar el sitio de WUF.

## Organización (MVC)

| Parte | Lectura de datos (Python) | Página (JavaScript) |
|---|---|---|
| Modelo | `recolector/modelo.py`: guarda el JSON y las fotos | `sitio/js/modelo.js`: carga y filtra los animales |
| Vista | No tiene: su salida es `sitio/animales.json` | `sitio/index.html`, `sitio/css/estilos.css`, `sitio/js/vista.js` |
| Controlador | `recolector/controlador.py` | `sitio/js/controlador.js` |

`recolector/fuentes/wuf.py` sabe leer WUF y `recolector/cliente.py` hace las descargas.

**Para cambiar el diseño** basta con editar `sitio/css/estilos.css` y `sitio/index.html`. Conserva los `id` del HTML, porque `vista.js` los usa.

## GitHub Pages

`.github/workflows/pagina.yml` lee WUF cada día a las 5:42 a. m. (hora de Lima) y publica la página. También la publica cuando subes cambios a `main`, reutilizando los datos del día.

Para activarlo: **Settings > Pages > Source > GitHub Actions**. Luego, en **Actions**, ejecuta "Actualizar y publicar la página" con **Run workflow**. Con GitHub Free el repositorio debe ser público.

Los datos y las fotos no se guardan en el repositorio, porque cambian a diario y pertenecen a WUF y a sus fotógrafos. Pide permiso antes de difundir la página.

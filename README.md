# Animales en adopción

Lee los perros y gatos en adopción publicados por [WUF](https://www.wuf.pe/adoptawuf) (Perú) y los muestra en una página con buscador y filtros. No usa base de datos: todo queda en un archivo JSON.

## Cómo usarlo

Necesitas Python 3.

```
pip install -r requirements.txt
python wuf.py
python -m http.server -d sitio
```

Luego abre http://localhost:8000. `wuf.py` tarda unos 3 minutos, porque espera un segundo entre pedidos para no cargar el sitio de WUF.

Vuelve a ejecutar `wuf.py` para actualizar: agrega los animales nuevos y quita los que ya no están disponibles.

## Archivos

- `wuf.py`: lee WUF y genera `sitio/animales.json` y `sitio/fotos/`.
- `sitio/index.html`: la página.

Los datos y las fotos no se guardan en el repositorio: cambian a diario y pertenecen a WUF y a sus fotógrafos. Pide permiso antes de publicarlos.

"""Fuente WUF (www.wuf.pe): sabe leer sus listados y fichas."""
import json
import math
import re
from urllib.parse import quote

import requests
from bs4 import BeautifulSoup

from ..modelo import normalizar_tamano, sin_tildes

BASE = "https://www.wuf.pe"
LISTADOS = {"perro": "/adoptawuf", "gato": "/adoptamiau"}
POR_PAGINA = 15

# Nombre que usa WUF en la ficha (sin tildes ni mayúsculas) -> campo del JSON
CAMPOS = [
    (r"^sexo", "sexo"),
    (r"^tamano|^talla", "tamano"),
    (r"^edad", "edad_publicada"),
    (r"nacimiento", "nacimiento"),
    (r"llegada", "llegada_albergue"),
    (r"actividad|^energia", "actividad"),
    (r"salud", "salud"),
    (r"vacuna", "vacunas"),
    (r"castra|esteriliza", "esterilizacion"),
    (r"personalidad", "personalidad"),
    (r"compatib|sociab", "compatibilidad"),
]


def leer_listado(html):
    """Devuelve (total anunciado, [{slug, nombre, disponible}])."""
    total = re.search(r'"totalCount":(\d+)', html)
    animales = []
    for tarjeta in BeautifulSoup(html, "html.parser").select('[data-hook="product-item-root"]'):
        texto = tarjeta.get_text(" ", strip=True)
        etiqueta = re.sub(r"^Galería de ", "", tarjeta.get("aria-label", ""))
        animales.append({
            "slug": tarjeta["data-slug"],
            "nombre": re.sub(r"\. Adoptado$", "", etiqueta).strip(),
            "disponible": "No disponible" not in texto and "Adoptado" not in texto,
        })
    return int(total.group(1)) if total else None, animales


def leer_ficha(html):
    """Extrae los datos estructurados (schema.org) que publica cada ficha."""
    for etiqueta in BeautifulSoup(html, "html.parser").select('script[type="application/ld+json"]'):
        datos = json.loads(etiqueta.string or "{}")
        if isinstance(datos, dict) and datos.get("@type") == "Product":
            break
    else:
        raise ValueError("la ficha no trae datos de producto")

    ficha = {campo: None for _, campo in CAMPOS}
    descripcion = []
    for linea in (datos.get("description") or "").splitlines():
        linea = linea.replace("\xa0", " ").strip()
        clave, dos_puntos, valor = linea.partition(":")
        campo = None
        if dos_puntos and valor.strip() and len(clave) <= 45:
            campo = next((c for patron, c in CAMPOS if re.search(patron, sin_tildes(clave))), None)
        if campo and ficha[campo] is None:
            ficha[campo] = valor.strip()
        elif linea:
            descripcion.append(linea)
    ficha["tamanos"] = normalizar_tamano(ficha["tamano"])
    ficha["descripcion"] = "\n".join(descripcion)
    imagenes = datos.get("image") or []
    if isinstance(imagenes, dict):
        imagenes = [imagenes]
    ficha["fotos"] = [i["contentUrl"] for i in imagenes if i.get("contentUrl")]
    return ficha


def miniatura(url):
    """Dirección de la misma foto en tamaño pequeño."""
    return re.sub(r"/v1/fit/[^/]+/", "/v1/fit/w_480,h_480,q_75/", url)


def leer(cliente, anteriores, limite=None):
    """Lee todo WUF. Si una ficha falla, conserva la versión anterior de ese animal."""
    animales, fallas = {}, []
    for especie, ruta in LISTADOS.items():
        total, tarjetas = leer_listado(cliente.texto(BASE + ruta))
        if not total or not tarjetas:
            raise RuntimeError(f"No encontré animales en {ruta}; quizá WUF cambió su página")
        for pagina in range(2, math.ceil(total / POR_PAGINA) + 1):
            tarjetas += leer_listado(cliente.texto(f"{BASE}{ruta}?page={pagina}"))[1]
        unicos = {t["slug"]: t for t in tarjetas}
        print(f"{ruta}: {len(unicos)} de {total} anunciados, "
              f"{sum(t['disponible'] for t in unicos.values())} disponibles")
        if len(unicos) < total * 0.9:
            raise RuntimeError(f"Listado incompleto en {ruta}: {len(unicos)} de {total}")
        if len(unicos) < total:
            fallas.append(f"{ruta}: se leyeron {len(unicos)} de {total}")
        for slug, t in unicos.items():
            if t["disponible"]:
                animales[slug] = {"especie": especie, **t}

    resultado = []
    for slug, t in list(animales.items())[:limite]:
        url = f"{BASE}/product-page/{quote(slug)}"
        try:
            ficha = leer_ficha(cliente.texto(url))
        except (requests.RequestException, ValueError) as e:
            fallas.append(f"{url}: {e}")
            if f"wuf:{slug}" in anteriores:
                resultado.append(anteriores[f"wuf:{slug}"])
            continue
        nombre = t["nombre"].title() if t["nombre"].isupper() and len(t["nombre"]) > 3 else t["nombre"]
        resultado.append({"id": f"wuf:{slug}", "nombre": nombre, "especie": t["especie"],
                          **ficha, "url": url, "fuente": "WUF", "pais": "PE"})
    return resultado, fallas

"""Lee los animales en adopción de WUF (www.wuf.pe) y los guarda en un JSON.

Uso:
    pip install requests beautifulsoup4
    python wuf.py                     # genera sitio/animales.json y sitio/fotos/
    python wuf.py --limite 5 --salida prueba/animales.json   # prueba rápida
"""
import argparse
import hashlib
import json
import math
import os
import re
import time
import unicodedata
from datetime import datetime, timezone
from urllib.parse import quote
from urllib.robotparser import RobotFileParser

import requests
from bs4 import BeautifulSoup

BASE = "https://www.wuf.pe"
AGENTE = "Mozilla/5.0 (compatible; adopcion-bot/0.1)"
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


def sin_tildes(texto):
    texto = unicodedata.normalize("NFD", texto.lower())
    return "".join(c for c in texto if unicodedata.category(c) != "Mn").strip()


def normalizar_tamano(texto):
    """'Mediana', 'Chico', 'Mediano/Grande'... -> lista con pequeño, mediano y/o grande."""
    t = sin_tildes(texto or "")
    grupos = {"pequeño": "pequen|chic", "mediano": "median", "grande": "grande"}
    return [nombre for nombre, patron in grupos.items() if re.search(patron, t)]


class Cliente:
    """Descarga páginas con pausa entre pedidos, reintentos y respeto al robots.txt."""

    def __init__(self, pausa):
        self.pausa = pausa
        self.sesion = requests.Session()
        self.sesion.headers["User-Agent"] = AGENTE
        self.robots = None
        robots = RobotFileParser()
        robots.parse(self.texto(BASE + "/robots.txt").splitlines())
        self.robots = robots

    def texto(self, url):
        if self.robots and not self.robots.can_fetch(AGENTE, url):
            raise RuntimeError(f"robots.txt no permite leer {url}")
        for intento in range(3):
            time.sleep(self.pausa * (1 + 3 * intento))
            try:
                r = self.sesion.get(url, timeout=60)
                if r.status_code < 500 and r.status_code != 429:
                    r.raise_for_status()
                    r.encoding = "utf-8"
                    return r.text
                error = f"HTTP {r.status_code}"
            except (requests.ConnectionError, requests.Timeout) as e:
                error = str(e)
        raise requests.RequestException(f"{url}: {error}")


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


def guardar_fotos(cliente, animales, carpeta, fallas):
    """Baja una miniatura por animal; solo las que faltan, y borra las que ya no se usan."""
    os.makedirs(carpeta, exist_ok=True)
    antes, usadas = set(os.listdir(carpeta)), set()
    for animal in animales:
        animal["foto"] = None
        if not animal["fotos"]:
            continue
        original = animal["fotos"][0]
        nombre = hashlib.sha1(original.encode()).hexdigest()[:8]
        nombre += ".png" if original.lower().endswith(".png") else ".jpg"
        destino = os.path.join(carpeta, nombre)
        if not os.path.exists(destino):
            miniatura = re.sub(r"/v1/fit/[^/]+/", "/v1/fit/w_480,h_480,q_75/", original)
            try:
                time.sleep(0.2)
                r = cliente.sesion.get(miniatura, timeout=60)
                r.raise_for_status()
                if not r.content.startswith((b"\xff\xd8", b"\x89PNG")):
                    raise ValueError("la foto no es JPEG ni PNG")
            except (requests.RequestException, ValueError) as e:
                fallas.append(f"foto de {animal['nombre']}: {e}")
                continue
            with open(destino, "wb") as f:
                f.write(r.content)
        usadas.add(nombre)
        animal["foto"] = f"fotos/{nombre}"
    for nombre in antes - usadas:
        os.remove(os.path.join(carpeta, nombre))
    print("Fotos nuevas:", sorted(usadas - antes))
    print("Fotos borradas:", sorted(antes - usadas))


def recolectar(cliente, anteriores, limite=None):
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


def main():
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument("--salida", default="sitio/animales.json")
    p.add_argument("--limite", type=int, help="máximo de fichas, para pruebas")
    p.add_argument("--pausa", type=float, default=1.0, help="segundos entre pedidos")
    a = p.parse_args()

    anteriores = {}
    if os.path.exists(a.salida):
        with open(a.salida, encoding="utf-8") as f:
            anteriores = {x["id"]: x for x in json.load(f)["animales"]}

    animales, fallas = recolectar(Cliente(a.pausa), anteriores, a.limite)
    if not animales:
        raise SystemExit("No se obtuvo ningún animal; no se tocó el archivo anterior.")
    carpeta = os.path.dirname(os.path.abspath(a.salida))
    os.makedirs(carpeta, exist_ok=True)
    guardar_fotos(Cliente(a.pausa), animales, os.path.join(carpeta, "fotos"), fallas)
    salida = {"actualizado": datetime.now(timezone.utc).isoformat(timespec="seconds"),
              "total": len(animales), "fallas": fallas, "animales": animales}
    temporal = a.salida + ".tmp"
    with open(temporal, "w", encoding="utf-8") as f:
        json.dump(salida, f, ensure_ascii=False, indent=2)
    os.replace(temporal, a.salida)
    if anteriores and not a.limite:
        ids = {x["id"] for x in animales}
        print("Nuevos:", [x["nombre"] for x in animales if x["id"] not in anteriores])
        print("Ya no están disponibles:", [x["nombre"] for i, x in anteriores.items() if i not in ids])
    print(f"{len(animales)} animales en {a.salida}; {len(fallas)} fallas")
    for falla in fallas:
        print("  -", falla)


if __name__ == "__main__":
    main()

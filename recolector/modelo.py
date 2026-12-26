"""Modelo: cómo son los datos y cómo se guardan (un JSON y una carpeta de fotos)."""
import hashlib
import io
import json
import os
import re
import unicodedata
from datetime import datetime, timezone

from PIL import Image, ImageOps

LADO_FOTO = 480  # para el listado
LADO_GRANDE = 960  # para la ficha


def sin_tildes(texto):
    texto = unicodedata.normalize("NFD", texto.lower())
    return "".join(c for c in texto if unicodedata.category(c) != "Mn").strip()


def normalizar_tamano(texto):
    """'Mediana', 'Chico', 'Mediano/Grande'... -> lista con pequeño, mediano y/o grande."""
    t = sin_tildes(texto or "")
    grupos = {"pequeño": "pequen|chic", "mediano": "median", "grande": "grande"}
    return [nombre for nombre, patron in grupos.items() if re.search(patron, t)]


def nuevo_animal(**datos):
    """Un animal con todos sus campos; los que la fuente no publica quedan en None."""
    animal = dict.fromkeys((
        "id", "nombre", "especie", "sexo", "tamano", "peso", "edad_publicada", "nacimiento",
        "llegada_albergue", "actividad", "salud", "vacunas", "esterilizacion", "personalidad",
        "compatibilidad", "ciudad", "publicado", "leido", "descripcion", "fotos", "url", "fuente"))
    desconocidos = datos.keys() - animal.keys()
    if desconocidos:
        raise TypeError(f"campos desconocidos: {desconocidos}")
    animal.update(datos)
    animal["descripcion"] = quitar_contactos(animal["descripcion"] or "")
    animal["fotos"] = animal["fotos"] or []
    animal["tamanos"] = normalizar_tamano(animal["tamano"])
    return animal


def quitar_contactos(texto):
    """Los teléfonos y correos de personas se consultan en la ficha original, no se copian."""
    texto = re.sub(r"[\w.+-]+@[\w-]+\.[\w.]+", "(ver ficha original)", texto)
    return re.sub(r"(?:\+?51[\s-]?)?\b9\d{2}[\s-]?\d{3}[\s-]?\d{3}\b", "(ver ficha original)", texto)


def reducir_foto(contenido):
    """Devuelve la foto en dos JPEG, para el listado y para la ficha, sin los metadatos del original."""
    try:
        foto = ImageOps.exif_transpose(Image.open(io.BytesIO(contenido))).convert("RGB")
    except (OSError, Image.DecompressionBombError) as e:
        raise ValueError(f"no se pudo leer la foto: {e}") from e
    tamanos = []
    for lado in (LADO_GRANDE, LADO_FOTO):
        foto.thumbnail((lado, lado))
        salida = io.BytesIO()
        foto.save(salida, "JPEG", quality=78)
        tamanos.insert(0, salida.getvalue())
    return tamanos


class Repositorio:
    """Guarda los animales en animales.json y sus fotos en fotos/, sin base de datos."""

    def __init__(self, carpeta):
        self.carpeta = carpeta
        self.archivo = os.path.join(carpeta, "animales.json")
        os.makedirs(carpeta, exist_ok=True)

    def cargar(self):
        """Devuelve {id: animal} de la última actualización."""
        if not os.path.exists(self.archivo):
            return {}
        with open(self.archivo, encoding="utf-8") as f:
            return {x["id"]: x for x in json.load(f)["animales"]}

    def guardar(self, animales, fallas):
        salida = {"actualizado": datetime.now(timezone.utc).isoformat(timespec="seconds"),
                  "total": len(animales), "fallas": fallas, "animales": animales}
        temporal = self.archivo + ".tmp"
        with open(temporal, "w", encoding="utf-8") as f:
            json.dump(salida, f, ensure_ascii=False, indent=2)
        os.replace(temporal, self.archivo)

    def guardar_fotos(self, animales, descargar, fallas):
        """Baja una foto por animal, en dos tamaños; solo las que faltan, y borra las que ya no se usan."""
        carpeta = os.path.join(self.carpeta, "fotos")
        os.makedirs(carpeta, exist_ok=True)
        antes, usadas = set(os.listdir(carpeta)), set()
        for animal in animales:
            animal["foto"] = animal["foto_grande"] = animal["proporcion"] = None
            if not animal["fotos"]:
                continue
            clave = hashlib.sha1(animal["fotos"][0].encode()).hexdigest()[:8]
            chica, grande = f"{clave}.jpg", f"{clave}-g.jpg"
            if not {chica, grande} <= antes | usadas:
                try:
                    contenidos = reducir_foto(descargar(animal))
                except (OSError, ValueError) as e:
                    fallas.append(f"foto de {animal['nombre']}: {e}")
                    if chica not in antes:
                        continue
                    contenidos = []  # se conserva la chica que ya había
                for nombre, contenido in zip((chica, grande), contenidos):
                    with open(os.path.join(carpeta, nombre), "wb") as f:
                        f.write(contenido)
                    usadas.add(nombre)
            usadas |= {chica, grande} & (antes | usadas)
            animal["foto"] = f"fotos/{chica}"
            animal["foto_grande"] = f"fotos/{grande}" if grande in usadas else None
            with Image.open(os.path.join(carpeta, chica)) as foto:
                animal["proporcion"] = round(foto.width / foto.height, 3)
        for nombre in antes - usadas:
            os.remove(os.path.join(carpeta, nombre))
        return sorted(usadas - antes), sorted(antes - usadas)

"""Modelo: cómo son los datos y cómo se guardan (un JSON y una carpeta de fotos)."""
import hashlib
import io
import json
import os
import re
import unicodedata
from datetime import datetime, timezone

from PIL import Image, ImageOps

LADO_FOTO = 480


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
    """Convierte la foto a un JPEG pequeño, sin los metadatos del original."""
    try:
        foto = ImageOps.exif_transpose(Image.open(io.BytesIO(contenido))).convert("RGB")
    except (OSError, Image.DecompressionBombError) as e:
        raise ValueError(f"no se pudo leer la foto: {e}") from e
    foto.thumbnail((LADO_FOTO, LADO_FOTO))
    salida = io.BytesIO()
    foto.save(salida, "JPEG", quality=78)
    return salida.getvalue()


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
        """Baja una miniatura por animal; solo las que faltan, y borra las que ya no se usan."""
        carpeta = os.path.join(self.carpeta, "fotos")
        os.makedirs(carpeta, exist_ok=True)
        antes, usadas = set(os.listdir(carpeta)), set()
        for animal in animales:
            animal["foto"] = None
            if not animal["fotos"]:
                continue
            original = animal["fotos"][0]
            nombre = hashlib.sha1(original.encode()).hexdigest()[:8] + ".jpg"
            destino = os.path.join(carpeta, nombre)
            if not os.path.exists(destino):
                try:
                    contenido = reducir_foto(descargar(animal))
                except (OSError, ValueError) as e:
                    fallas.append(f"foto de {animal['nombre']}: {e}")
                    continue
                with open(destino, "wb") as f:
                    f.write(contenido)
            usadas.add(nombre)
            animal["foto"] = f"fotos/{nombre}"
        for nombre in antes - usadas:
            os.remove(os.path.join(carpeta, nombre))
        return sorted(usadas - antes), sorted(antes - usadas)

"""Modelo: cómo son los datos y cómo se guardan (un JSON y una carpeta de fotos)."""
import hashlib
import json
import os
import re
import unicodedata
from datetime import datetime, timezone


def sin_tildes(texto):
    texto = unicodedata.normalize("NFD", texto.lower())
    return "".join(c for c in texto if unicodedata.category(c) != "Mn").strip()


def normalizar_tamano(texto):
    """'Mediana', 'Chico', 'Mediano/Grande'... -> lista con pequeño, mediano y/o grande."""
    t = sin_tildes(texto or "")
    grupos = {"pequeño": "pequen|chic", "mediano": "median", "grande": "grande"}
    return [nombre for nombre, patron in grupos.items() if re.search(patron, t)]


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
            nombre = hashlib.sha1(original.encode()).hexdigest()[:8]
            nombre += ".png" if original.lower().endswith(".png") else ".jpg"
            destino = os.path.join(carpeta, nombre)
            if not os.path.exists(destino):
                try:
                    contenido = descargar(original)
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

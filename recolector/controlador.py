"""Controlador: pide los animales a la fuente y se los entrega al modelo."""
from .cliente import Cliente
from .fuentes import wuf
from .modelo import Repositorio


def actualizar(carpeta, limite=None, pausa=1.0):
    repositorio = Repositorio(carpeta)
    anteriores = repositorio.cargar()
    cliente = Cliente(wuf.BASE, pausa)

    animales, fallas = wuf.leer(cliente, anteriores, limite)
    if not animales:
        raise RuntimeError("No se obtuvo ningún animal; no se tocó el archivo anterior.")
    nuevas, borradas = repositorio.guardar_fotos(
        animales, lambda url: cliente.foto(wuf.miniatura(url)), fallas)
    repositorio.guardar(animales, fallas)

    ids = {x["id"] for x in animales}
    return {
        "Animales": len(animales),
        "Nuevos": [x["nombre"] for x in animales if x["id"] not in anteriores],
        "Ya no están": [x["nombre"] for i, x in anteriores.items() if i not in ids],
        "Fotos nuevas": nuevas,
        "Fotos borradas": borradas,
        "Fallas": fallas,
    }

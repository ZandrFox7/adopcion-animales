"""Acceso a internet: descarga páginas y fotos sin sobrecargar a los sitios."""
import time
from urllib.robotparser import RobotFileParser

import requests

AGENTE = "Mozilla/5.0 (compatible; adopcion-bot/0.1)"


class Cliente:
    """Descarga páginas con pausa entre pedidos, reintentos y respeto al robots.txt."""

    def __init__(self, base, pausa):
        self.pausa = pausa
        self.sesion = requests.Session()
        self.sesion.headers["User-Agent"] = AGENTE
        self.robots = None
        robots = RobotFileParser()
        try:
            robots.parse(self.texto(base + "/robots.txt").splitlines())
        except requests.HTTPError:
            robots.parse([])  # sin robots.txt, el sitio no pone restricciones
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

    def foto(self, url):
        time.sleep(min(self.pausa, 0.2))
        r = self.sesion.get(url, timeout=60)
        r.raise_for_status()
        return r.content

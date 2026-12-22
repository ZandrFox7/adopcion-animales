// Modelo: carga los animales y los filtra. No toca la página.
const plano = t => (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export class Animales {
  lista = [];
  actualizado = null;

  async cargar(url = 'animales.json') {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const datos = await r.json();
    this.actualizado = new Date(datos.actualizado);
    this.lista = datos.animales.map(a => ({
      ...a,
      buscar: plano([a.nombre, a.descripcion, a.personalidad, a.compatibilidad, a.salud].join(' ')),
    }));
  }

  fuentes() {
    return [...new Set(this.lista.map(a => a.fuente))];
  }

  filtrar({ q = '', especie = '', sexo = '', tamano = '', fuente = '' }) {
    const texto = plano(q.trim());
    return this.lista.filter(a =>
      (!especie || (a.especie || 'sin-dato') === especie) &&
      (!sexo || a.sexo === sexo) &&
      (!fuente || a.fuente === fuente) &&
      (!tamano || a.tamanos.includes(tamano)) &&
      (!texto || a.buscar.includes(texto)));
  }
}

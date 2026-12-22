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

  filtrar({ q = '', especie = '', sexo = '', tamano = '' }) {
    const texto = plano(q.trim());
    return this.lista.filter(a =>
      (!especie || a.especie === especie) &&
      (!sexo || a.sexo === sexo) &&
      (!tamano || a.tamanos.includes(tamano)) &&
      (!texto || a.buscar.includes(texto)));
  }
}

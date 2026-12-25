// Modelo: carga los animales y los filtra. No toca la página.
const plano = t => (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Reparte las fuentes a lo largo de la lista, para que ningún albergue quede siempre al final.
function intercalar(animales) {
  const total = {}, vistos = {};
  for (const a of animales) total[a.fuente] = (total[a.fuente] || 0) + 1;
  return animales
    .map(a => {
      vistos[a.fuente] = (vistos[a.fuente] || 0) + 1;
      return { a, orden: (vistos[a.fuente] - 0.5) / total[a.fuente] };
    })
    .sort((x, y) => x.orden - y.orden)
    .map(x => x.a);
}

export class Animales {
  lista = [];
  actualizado = null;

  async cargar(url = 'animales.json') {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const datos = await r.json();
    this.actualizado = new Date(datos.actualizado);
    this.lista = intercalar(datos.animales.map(a => ({
      ...a,
      // Algunas fichas traen pegado el campo siguiente ("2019Sexo: Macho...").
      nacimiento: a.nacimiento?.split(/Sexo:|Tamaño:/)[0].trim(),
      buscar: plano([a.nombre, a.descripcion, a.personalidad, a.compatibilidad, a.salud].join(' ')),
    })));
  }

  fuentes() {
    return [...new Set(this.lista.map(a => a.fuente))].sort((a, b) => a.localeCompare(b, 'es'));
  }

  porEspecie() {
    const cuentas = { '': this.lista.length, perro: 0, gato: 0, 'sin-dato': 0 };
    for (const a of this.lista) cuentas[a.especie || 'sin-dato']++;
    return cuentas;
  }

  buscarPorId(id) {
    return this.lista.find(a => a.id === id);
  }

  // Animales para la portada: cambian cada día. Solo de albergues, porque en Wukta
  // publican personas particulares y algunas fotos son afiches con su teléfono.
  destacados(cantidad, dia = Math.floor(Date.now() / 864e5)) {
    const aptos = this.lista.filter(a => a.foto && a.especie && a.fuente !== 'Wukta');
    const elegidos = new Set();
    for (let i = 0; i < aptos.length && elegidos.size < cantidad; i++) {
      elegidos.add(aptos[(dia * cantidad + i * 7) % aptos.length]);
    }
    return [...elegidos];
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

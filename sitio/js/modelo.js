// Modelo: carga los animales y los filtra. No toca la página.
const plano = t => (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'se', 'oct', 'nov', 'dic'];
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

// Edad en años, para filtrar, y como se le muestra a la persona. Si la fuente solo da el
// nacimiento, se calcula y se escribe "unos 3 años"; null si no publica ninguno de los dos.
function calcularEdad({ edad_publicada, nacimiento }, hoy) {
  const [, numero, unidad] = plano(edad_publicada).match(/(\d+)\s*(ano|mes)/) || [];
  if (numero) {
    const aprox = /aprox/i.test(edad_publicada);
    return {
      anios: unidad === 'mes' ? numero / 12 : +numero,
      texto: aprox ? `unos ${plural(+numero, unidad === 'mes' ? 'mes' : 'año', unidad === 'mes' ? 'meses' : 'años')}` : edad_publicada,
    };
  }
  const fecha = plano(nacimiento), anio = +fecha.match(/20\d\d/)?.[0];
  if (!anio) return null;
  const mes = MESES.findIndex(m => new RegExp(`(^|[^a-z])${m}[a-z]*`).test(fecha));
  const meses = Math.max(0, (hoy.getFullYear() - anio) * 12 + hoy.getMonth() - (mes < 0 ? 5 : mes));
  if (meses < 12) {
    return { anios: meses / 12, texto: mes < 0 ? 'menos de 1 año' : meses < 2 ? 'cerca de 1 mes' : `unos ${meses} meses` };
  }
  const anios = Math.floor(meses / 12);
  return { anios, texto: anios === 1 ? 'cerca de 1 año' : `unos ${anios} años` };
}

const grupoDeEdad = edad => !edad ? 'sin-dato' : edad.anios < 1 ? 'menos-1' : edad.anios < 8 ? '1-7' : '8-mas';

// Si solo se sabe el mes, se cuenta desde su último día.
function esAntiguo({ publicado }, hoy) {
  if (!publicado) return false;
  const limite = new Date(hoy);
  limite.setMonth(limite.getMonth() - 6);
  return new Date(`${publicado.length === 7 ? `${publicado}-28` : publicado}T12:00:00`) < limite;
}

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
    const lista = intercalar(datos.animales.map(a => {
      // Algunas fichas traen pegado el campo siguiente ("2019Sexo: Macho...").
      const nacimiento = a.nacimiento?.split(/Sexo:|Tamaño:/)[0].trim();
      const edad = calcularEdad({ ...a, nacimiento }, this.actualizado);
      return {
        ...a, nacimiento, edad, grupoEdad: grupoDeEdad(edad),
        antiguo: esAntiguo(a, this.actualizado),
        // En Wukta publican particulares y algunas fotos son afiches con su teléfono.
        particular: a.fuente === 'Wukta',
        buscar: plano([a.nombre, a.descripcion, a.personalidad, a.compatibilidad, a.salud].join(' ')),
      };
    }));
    // Los avisos de más de seis meses van siempre al final, también al filtrar.
    this.lista = [...lista.filter(a => !a.antiguo), ...lista.filter(a => a.antiguo)];
  }

  fuentes() {
    return [...new Set(this.lista.map(a => a.fuente))].sort((a, b) => a.localeCompare(b, 'es'));
  }

  ciudades() {
    return [...new Set(this.lista.map(a => a.ciudad).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));
  }

  // Cuántos animales quedarían con ese valor, sin tocar los demás filtros.
  contar(filtros, campo, valor) {
    return this.filtrar({ ...filtros, [campo]: valor }).length;
  }

  buscarPorId(id) {
    return this.lista.find(a => a.id === id);
  }

  // El primero que se muestra en grande cambia cada día y es siempre de un albergue.
  delDia(dia = Math.floor(Date.now() / 864e5)) {
    const aptos = this.lista.filter(a => a.foto && a.descripcion && a.edad && !a.particular && !a.antiguo);
    return aptos[dia % aptos.length] || this.lista[0];
  }

  filtrar({ q = '', especie = '', edad = '', sexo = '', tamano = '', ciudad = '', fuente = '' }) {
    const texto = plano(q.trim());
    return this.lista.filter(a =>
      (!especie || (a.especie || 'sin-dato') === especie) &&
      (!edad || a.grupoEdad === edad) &&
      (!sexo || a.sexo === sexo) &&
      (!tamano || a.tamanos.includes(tamano)) &&
      (!ciudad || (a.ciudad || 'sin-dato') === ciudad) &&
      (!fuente || a.fuente === fuente) &&
      (!texto || a.buscar.includes(texto)));
  }
}

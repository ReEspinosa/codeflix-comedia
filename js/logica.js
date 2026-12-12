/**
 * Lógica de CodeFlix Comedia.
 * Funciones puras: reciben datos y regresan resultados sin modificar
 * la lista original ni tocar el HTML, para poder probarlas con node --test.
 */

/** Pasa el texto a minúsculas y le quita los acentos. */
function normalizar(texto) {
  return String(texto ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[¿?¡!]/g, "")
    .trim();
}

/** Busca por título o director, sin distinguir mayúsculas ni acentos. */
function buscar(peliculas, texto) {
  const consulta = normalizar(texto);
  if (consulta === "") return [...peliculas];
  return peliculas.filter(
    (p) => normalizar(p.titulo).includes(consulta) || normalizar(p.director).includes(consulta)
  );
}

/** Regresa la década de un año: 2007 → 2000. */
function decadaDe(anio) {
  return Math.floor(anio / 10) * 10;
}

/** Filtra por subgénero y década. Un filtro vacío no se aplica. */
function filtrar(peliculas, { subgenero = "", decada = "" } = {}) {
  return peliculas.filter((p) => {
    const pasaSubgenero = subgenero === "" || p.subgenero === subgenero;
    const pasaDecada = decada === "" || decadaDe(p.anio) === Number(decada);
    return pasaSubgenero && pasaDecada;
  });
}

const CRITERIOS_ORDEN = {
  "anio-asc": (a, b) => a.anio - b.anio,
  "anio-desc": (a, b) => b.anio - a.anio,
  "calificacion-desc": (a, b) => b.calificacion - a.calificacion,
  "calificacion-asc": (a, b) => a.calificacion - b.calificacion,
  titulo: (a, b) => normalizar(a.titulo).localeCompare(normalizar(b.titulo), "es"),
};

/** Ordena una copia de la lista según el criterio elegido. */
function ordenar(peliculas, criterio) {
  const comparar = CRITERIOS_ORDEN[criterio];
  const copia = [...peliculas];
  return comparar ? copia.sort(comparar) : copia;
}

/** Aplica búsqueda, filtros y orden en un solo paso (lo usa el catálogo). */
function consultarCatalogo(peliculas, { texto = "", subgenero = "", decada = "", orden = "" } = {}) {
  return ordenar(filtrar(buscar(peliculas, texto), { subgenero, decada }), orden);
}

/** Regresa la película con ese id, o null si no existe. */
function buscarPorId(peliculas, id) {
  return peliculas.find((p) => p.id === id) ?? null;
}

/** Lista de subgéneros sin repetir, en orden alfabético. */
function subgeneros(peliculas) {
  return [...new Set(peliculas.map((p) => p.subgenero))].sort((a, b) => a.localeCompare(b, "es"));
}

/** Lista de décadas sin repetir, de la más antigua a la más reciente. */
function decadas(peliculas) {
  return [...new Set(peliculas.map((p) => decadaDe(p.anio)))].sort((a, b) => a - b);
}

/** Elige una película al azar distinta a la anterior. */
function peliculaAlAzar(peliculas, idAnterior = "", aleatorio = Math.random) {
  const opciones = peliculas.filter((p) => p.id !== idAnterior);
  const lista = opciones.length > 0 ? opciones : peliculas;
  return lista[Math.floor(aleatorio() * lista.length)];
}

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Valida el formulario de recomendación.
 * Regresa un objeto con un mensaje por cada campo con error; vacío si todo está bien.
 */
function validarRecomendacion({ nombre = "", correo = "", titulo = "", motivo = "" } = {}) {
  const errores = {};
  if (nombre.trim().length < 2) errores.nombre = "Escribe tu nombre (mínimo 2 letras).";
  if (!CORREO_VALIDO.test(correo.trim())) errores.correo = "Escribe un correo válido, como ana@correo.com.";
  if (titulo.trim() === "") errores.titulo = "Escribe el título de la comedia.";
  if (motivo.trim().length < 10) errores.motivo = "Cuéntanos por qué (mínimo 10 caracteres).";
  return errores;
}

/** Formatea la duración: 108 → "1 h 48 min". */
function formatearDuracion(minutos) {
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  return horas > 0 ? `${horas} h ${resto} min` : `${resto} min`;
}

if (typeof module !== "undefined") {
  module.exports = {
    normalizar,
    buscar,
    decadaDe,
    filtrar,
    ordenar,
    consultarCatalogo,
    buscarPorId,
    subgeneros,
    decadas,
    peliculaAlAzar,
    validarRecomendacion,
    formatearDuracion,
  };
}

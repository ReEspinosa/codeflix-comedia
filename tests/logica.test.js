// Pruebas unitarias de CodeFlix Comedia. Correr con: node --test
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { PELICULAS } = require("../js/datos.js");
const L = require("../js/logica.js");

const titulos = (lista) => lista.map((p) => p.titulo);

test("PU-01 buscar encuentra por título", () => {
  assert.deepEqual(titulos(L.buscar(PELICULAS, "nosotros")), ["Nosotros los Nobles"]);
});

test("PU-02 buscar encuentra por director sin importar mayúsculas", () => {
  assert.deepEqual(titulos(L.buscar(PELICULAS, "ALAZRAKI")), ["Nosotros los Nobles"]);
});

test("PU-03 buscar ignora acentos y signos", () => {
  assert.deepEqual(titulos(L.buscar(PELICULAS, "que culpa")), ["¿Qué culpa tiene el niño?"]);
});

test("PU-04 buscar sin coincidencias regresa lista vacía", () => {
  assert.equal(L.buscar(PELICULAS, "xyz").length, 0);
});

test("PU-05 filtrar por subgénero", () => {
  const resultado = L.filtrar(PELICULAS, { subgenero: "Romántica" });
  assert.equal(resultado.length, 3);
  assert.ok(resultado.every((p) => p.subgenero === "Romántica"));
});

test("PU-06 filtrar por década", () => {
  const resultado = L.filtrar(PELICULAS, { decada: "2000" });
  assert.equal(resultado.length, 5);
  assert.ok(resultado.every((p) => p.anio >= 2000 && p.anio <= 2009));
});

test("PU-07 filtrar sin filtros regresa las 12 películas", () => {
  assert.equal(L.filtrar(PELICULAS).length, 12);
});

test("PU-08 ordenar por año ascendente", () => {
  const resultado = L.ordenar(PELICULAS, "anio-asc");
  assert.equal(resultado[0].titulo, "Una Eva y dos Adanes");
  assert.equal(resultado.at(-1).anio, 2016);
});

test("PU-09 ordenar por calificación no modifica la lista original", () => {
  const original = titulos(PELICULAS);
  const resultado = L.ordenar(PELICULAS, "calificacion-desc");
  assert.equal(resultado[0].titulo, "Shrek");
  assert.deepEqual(titulos(PELICULAS), original);
});

test("PU-10 validarRecomendacion acepta datos correctos", () => {
  const errores = L.validarRecomendacion({
    nombre: "Ana",
    correo: "ana@correo.com",
    titulo: "La familia P. Luche",
    motivo: "Me hace reír cada vez que la veo.",
  });
  assert.deepEqual(errores, {});
});

test("PU-11 validarRecomendacion rechaza un correo incompleto", () => {
  const errores = L.validarRecomendacion({ nombre: "Ana", correo: "ana@", titulo: "X", motivo: "Muy divertida" });
  assert.ok(errores.correo);
  assert.equal(Object.keys(errores).length, 1);
});

test("PU-12 validarRecomendacion pide un motivo de al menos 10 caracteres", () => {
  const errores = L.validarRecomendacion({ nombre: "Ana", correo: "ana@correo.com", titulo: "X", motivo: "corta" });
  assert.match(errores.motivo, /10 caracteres/);
});

test("PU-13 buscarPorId regresa null si no existe", () => {
  assert.equal(L.buscarPorId(PELICULAS, "noexiste"), null);
  assert.equal(L.buscarPorId(PELICULAS, "shrek").titulo, "Shrek");
});

test("PU-14 peliculaAlAzar nunca repite la anterior", () => {
  for (const r of [0, 0.25, 0.5, 0.99]) {
    assert.notEqual(L.peliculaAlAzar(PELICULAS, "shrek", () => r).id, "shrek");
  }
});

test("consultarCatalogo combina búsqueda, filtros y orden", () => {
  const resultado = L.consultarCatalogo(PELICULAS, { subgenero: "Parodia", orden: "anio-desc" });
  assert.deepEqual(titulos(resultado), ["Hot Fuzz", "¿Y dónde está el piloto?"]);
});

test("formatearDuracion convierte minutos a horas", () => {
  assert.equal(L.formatearDuracion(108), "1 h 48 min");
  assert.equal(L.formatearDuracion(45), "45 min");
});

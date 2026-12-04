const { test } = require("node:test");
const assert = require("node:assert/strict");
const { lunesDeSemana, minutosSemanaActual, progresoSemanal, esSemanaNueva, objetivoValido } = require("../app.js");

// RF-1: el objetivo semanal solo es valido si es un entero de al menos 15 min.
test("objetivoValido acepta un entero de 15 minutos o mas", () => {
  assert.equal(objetivoValido(15), true);
  assert.equal(objetivoValido(120), true);
});

test("objetivoValido rechaza valores menores que 15, nulos o decimales", () => {
  assert.equal(objetivoValido(14), false);
  assert.equal(objetivoValido(0), false);
  assert.equal(objetivoValido(null), false);
  assert.equal(objetivoValido(1.5), false);
});

test("lunesDeSemana devuelve el lunes de la semana del viernes", () => {
  assert.equal(lunesDeSemana("2026-11-27"), "2026-11-23");
});

test("lunesDeSemana devuelve el lunes de la semana del domingo", () => {
  assert.equal(lunesDeSemana("2026-12-06"), "2026-11-30");
});

test("lunesDeSemana devuelve el lunes de la semana que empieza en lunes", () => {
  assert.equal(lunesDeSemana("2026-11-30"), "2026-11-30");
});

test("minutosSemanaActual suma la semana actual y excluye futuras", () => {
  const sesiones = [
    { fecha: "2026-11-23", minutos: 30 },
    { fecha: "2026-11-27", minutos: 45 },
    { fecha: "2026-11-27", minutos: 30 },
    { fecha: "2026-11-28", minutos: 60 }, // futura: se excluye
    { fecha: "2026-11-20", minutos: 90 }, // otra semana: se excluye
  ];

  assert.equal(minutosSemanaActual(sesiones, "2026-11-27"), 105);
});

test("minutosSemanaActual devuelve 0 sin sesiones", () => {
  assert.equal(minutosSemanaActual([], "2026-11-27"), 0);
});

test("progresoSemanal con objetivo no valido devuelve sin-objetivo", () => {
  const resultado = progresoSemanal([], null, "2026-11-27");
  assert.deepEqual(resultado, {
    semana: "2026-11-23",
    estudiado: 0,
    objetivo: 0,
    restante: 0,
    estado: "sin-objetivo",
  });
});

test("progresoSemanal con objetivo y sin sesiones devuelve estudiado 0 y restante = objetivo", () => {
  const resultado = progresoSemanal([], 120, "2026-11-27");
  assert.deepEqual(resultado, {
    semana: "2026-11-23",
    estudiado: 0,
    objetivo: 120,
    restante: 120,
    estado: "en-curso",
  });
});

test("progresoSemanal en semana parcial solo cuenta los dias transcurridos", () => {
  const sesiones = [
    { fecha: "2026-11-23", minutos: 30 },
    { fecha: "2026-11-27", minutos: 15 },
  ];

  const resultado = progresoSemanal(sesiones, 120, "2026-11-27");
  assert.equal(resultado.estado, "en-curso");
  assert.equal(resultado.estudiado, 45);
  assert.equal(resultado.restante, 75);
});

test("progresoSemanal suma las sesiones de la semana actual", () => {
  const sesiones = [
    { fecha: "2026-11-27", minutos: 45 },
    { fecha: "2026-11-27", minutos: 30 },
  ];

  const resultado = progresoSemanal(sesiones, 120, "2026-11-27");
  assert.equal(resultado.estudiado, 75);
});

test("progresoSemanal indica cumplido cuando estudia el objetivo", () => {
  const resultado = progresoSemanal([{ fecha: "2026-11-27", minutos: 45 }], 45, "2026-11-27");
  assert.equal(resultado.estado, "cumplido");
  assert.equal(resultado.restante, 0);
});

test("progresoSemanal indica superado cuando estudia mas del objetivo", () => {
  const resultado = progresoSemanal([{ fecha: "2026-11-27", minutos: 60 }], 30, "2026-11-27");
  assert.equal(resultado.estado, "superado");
  assert.equal(resultado.restante, 0);
});

test("progresoSemanal excluye las sesiones con fecha futura", () => {
  const resultado = progresoSemanal([{ fecha: "2026-11-28", minutos: 60 }], 120, "2026-11-27");
  assert.equal(resultado.estudiado, 0);
  assert.equal(resultado.estado, "en-curso");
});

// RF-5: reinicio semanal del progreso.
test("esSemanaNueva es false en la misma semana (lunes a domingo)", () => {
  const lunes = "2026-11-23";
  assert.equal(esSemanaNueva(lunes, "2026-11-23"), false);
  assert.equal(esSemanaNueva(lunes, "2026-11-29"), false);
});

test("esSemanaNueva es true al entrar en el lunes siguiente", () => {
  assert.equal(esSemanaNueva("2026-11-23", "2026-11-30"), true);
});

test("esSemanaNueva es false si aun no hay semana anterior registrada", () => {
  assert.equal(esSemanaNueva(null, "2026-11-30"), false);
});

test("al empezar una semana nueva el progreso vuelve a 0 y el objetivo sigue vigente", () => {
  const sesiones = [{ fecha: "2026-11-27", minutos: 45 }];

  const anterior = progresoSemanal(sesiones, 120, "2026-11-29"); // domingo
  assert.equal(anterior.semana, "2026-11-23");
  assert.equal(anterior.estudiado, 45);

  const nueva = progresoSemanal(sesiones, 120, "2026-11-30"); // lunes
  assert.equal(nueva.semana, "2026-11-30");
  assert.equal(nueva.estudiado, 0);
  assert.equal(nueva.objetivo, 120);
  assert.equal(nueva.restante, 120);
  assert.equal(nueva.estado, "en-curso");
});

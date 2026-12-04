const { test } = require("node:test");
const assert = require("node:assert/strict");
const { semanasDelMapa, minutosPorDia, intensidad, textoAFecha } = require("../app.js");

test("semanasDelMapa devuelve 10 semanas lun-dom por defecto", () => {
  const semanas = semanasDelMapa("2026-11-27");
  assert.equal(semanas.length, 10);
});

test("la ultima semana es parcial si hoy no es domingo", () => {
  const semanas = semanasDelMapa("2026-11-27", 10);
  assert.deepEqual(semanas[0].dias, [
    "2026-11-23",
    "2026-11-24",
    "2026-11-25",
    "2026-11-26",
    "2026-11-27",
  ]);
});

test("la primera semana empieza en lunes", () => {
  const semanas = semanasDelMapa("2026-11-27", 10);
  assert.equal(semanas[9].lunes, "2026-09-21");
});

test("minutosPorDia suma las sesiones por dia e ignora las futuras", () => {
  const sesiones = [
    { fecha: "2026-11-27", minutos: 45 },
    { fecha: "2026-11-27", minutos: 30 },
    { fecha: "2026-12-05", minutos: 60 },
  ];

  const mapa = minutosPorDia(sesiones, "2026-11-27");

  assert.equal(mapa["2026-11-27"], 75);
  assert.ok(!("2026-12-05" in mapa));
});

test("intensidad: sin sesion es 0", () => {
  assert.equal(intensidad(0), 0);
  assert.equal(intensidad(undefined), 0);
});

test("intensidad: con pocos minutos usa la minima", () => {
  assert.equal(intensidad(10), 15 / 180);
});

test("intensidad: lineal en 15-180 y saturada a partir de 180", () => {
  assert.ok(Math.abs(intensidad(45) - 0.25) < 1e-9);
  assert.equal(intensidad(180), 1);
  assert.equal(intensidad(240), 1);
});

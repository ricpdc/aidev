# Tasks 001 — Mapa de calor de estudio

Tareas pequeñas (máx. ~20-30 min cada una), en orden de dependencia. Cada una marca los RF que cubre y su condición de aceptación.

## Tareas

- [x] **Task 1 — Añadir pruebas para `semanasDelMapa` (10 semanas)**
  - RF cubiertos: RF-1, RF-10.
  - Hecho cuando: las pruebas de `semanasDelMapa` pasan con `node --test` y devuelven las 10 semanas lun–dom, siendo la última la parcial.
  - Nota (Fase 6): la función usaba 8 semanas por defecto mientras el render y los tests pedían 10; se alineó a `cantidad = 10` y las pruebas ahora comprueban el valor por defecto y la primera semana (`2026-09-21`).

- [x] **Task 2 — Añadir pruebas para `intensidad` y `minutosPorDia`**
  - RF cubiertos: RF-2, RF-3, RF-4, RF-5, RF-6, RF-11.
  - Hecho cuando: las pruebas pasan con `node --test` (intensidad 0 / mínima / lineal / saturación; suma de minutos por día y exclusión de futuras).

- [x] **Task 3 — Implementar las funciones puras en `app.js`**
  - RF cubiertos: RF-2, RF-3, RF-4, RF-5, RF-6.
  - Hecho cuando: `node --check app.js` sin errores y las pruebas de las funciones puras pasan.

- [x] **Task 4 — Añadir el contenedor `#mapa-calor` en `index.html`**
  - RF cubiertos: RF-1, RF-8, RF-10.
  - Hecho cuando: el markup contiene el contenedor y el render del mapa lo usa, situado tras el formulario.

- [x] **Task 5 — Añadir estilos del mapa en `styles.css`**
  - RF cubiertos: RF-1, RF-6, RF-7, RF-10, RF-11, RF-12.
  - Hecho cuando: el mapa se pinta con celdas, estado vacío, escala verde tipo GitHub, celdas más pequeñas, gris para celdas sin sesión, etiquetas, sin desbordamiento en 320–390 px.

- [x] **Task 6 — Implementar el render del mapa en `app.js`**
  - RF cubiertos: RF-1, RF-6, RF-10.
  - Hecho cuando: el mapa muestra la cuadrícula de 10 semanas × 7 días, sin errores de consola.

- [x] **Task 7 — Implementar handler: celda sin sesión → modo alta**
  - RF cubiertos: RF-8, RF-10.
  - Hecho cuando: en Chrome DevTools, pulsar una celda vacía abre el formulario en modo alta con esa fecha y permite guardar.

- [x] **Task 8 — Implementar handler: celda con sesión → tooltip**
  - RF cubiertos: RF-9, RF-13.
  - Hecho cuando: en Chrome DevTools, posicionar el cursor en una celda con sesión muestra el tooltip con las sesiones y la duración de cada una.

- [x] **Task 9 — Verificación final (criterios de finalización)**
  - RF cubiertos: RF-1, RF-7, RF-8, RF-9, RF-10…RF-13.
  - Hecho cuando: verificación en Chrome DevTools (consola limpia, vista móvil 375 px, «Mejor racha» intacta) y pruebas `node --test` en verde.

- [ ] **Task 10 — Añadir pruebas para las funciones puras de objetivo y progreso (RF-14).**
  - RF cubiertos: RF-14.
  - Hecho cuando: las pruebas de `lunesDeSemana`, `minutosSemanaActual` y `progresoSemanal` pasan con `node --test`.

- [ ] **Task 11 — Implementar el cálculo del progreso semanal y su estado (RF-14).**
  - RF cubiertos: RF-14.
  - Hecho cuando: `node --check app.js` sin errores y las pruebas de progreso pasan (exclusión de futuras, semana parcial, cumplido/superado, sin objetivo).

- [ ] **Task 12 — Implementar el almacenamiento del objetivo semanal en localStorage (RF-14).**
  - RF cubiertos: RF-14.
  - Hecho cuando: el objetivo se guarda y recupera en localStorage sin afectar las sesiones existentes.

- [ ] **Task 13 — Añadir campo de objetivo y visualización de progreso en la interfaz (RF-14).**
  - RF cubiertos: RF-14.
  - Hecho cuando: en Chrome DevTools se configura el objetivo y se muestra «minutos estudiados / minutos objetivo»; sin objetivo → estado sin objetivo.

- [ ] **Task 14 — Implementar el reinicio semanal del progreso (RF-14).**
  - RF cubiertos: RF-14.
  - Hecho cuando: al entrar en una nueva semana natural (lunes) el progreso se reinicia.

- [ ] **Task 15 — Verificación final del requisito RF-14 (criterios de finalización).**
  - RF cubiertos: RF-14.
  - Hecho cuando: verificación en Chrome DevTools (campo objetivo, progreso parcial/cumplido, reinicio semanal, estado sin objetivo), pruebas `node --test` en verde y «Mejor racha» intacta.

## Orden de dependencia

1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10 → 11 → 12 → 13 → 14 → 15.

## Criterios generales de la fase

- Respetar `docs/constitution.md` (HTML/CSS/JS puros, lógica pura con «hoy», tests con `node --test`, datos sagrados, español en interfaz).
- Cubrir todos los RF de la spec: RF-1…RF-14.
- No avanzar con tests en rojo: las pruebas de lógica se escriben antes de implementar las funciones puras.

## Cambios respecto a la fase anterior (por el nuevo requisito)

- Las tareas 4–9 se reabren porque el requisito cambió (nueva cuadrícula, disposición, tamaño, grises, tooltip).
- Las tareas 1–3 se mantienen, con la expectativa de `semanasDelMapa` usando 10 semanas.
- Con RF-14 (objetivo semanal): las tareas 1–9 NO se reabren; el nuevo requisito añade comportamientos sin cambiar los ya implementados del mapa, por lo que corresponden las tareas nuevas 10–15. Si el requisito hubiera cambiado algo ya hecho, se justificaría reabrir esa tarea concreta.

## Propuesta de división (por exceder el máximo de tareas)

- Con las tareas nuevas, la spec pasa de 9 a 15 tareas, superando el máximo de 10 tareas por spec.
- Proponer dividir la spec: p. ej., crear `specs/002-objetivo-semanal/` para el RF-14 (objetivo semanal), o reutilizar la estructura numerando la nueva fase como spec independiente. Pendiente de decisión del usuario antes de aprobar plan y tasks.

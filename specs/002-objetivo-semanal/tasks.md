# Tasks 002 — Objetivo semanal de estudio

Tareas pequeñas (máx. ~20-30 min cada una), en orden de dependencia. Cada una marca los RF que cubre y su condición de aceptación.

## Tareas

- [x] **Task 1 — Añadir pruebas para las funciones puras de objetivo y progreso.**
  - RF cubiertos: RF-2, RF-3, RF-5.
  - Hecho cuando: las pruebas de `lunesDeSemana`, `minutosSemanaActual` y `progresoSemanal` pasan con `node --test`.

- [x] **Task 2 — Implementar el cálculo del progreso semanal y su estado.**
  - RF cubiertos: RF-2, RF-3, RF-4, RF-5.
  - Hecho cuando: `node --check app.js` sin errores y las pruebas de progreso pasan (exclusión de futuras, semana parcial, cumplido/superado, sin objetivo).

- [x] **Task 3 — Implementar el almacenamiento del objetivo semanal en localStorage.**
  - RF cubiertos: RF-1.
  - Hecho cuando: el objetivo se guarda y recupera en localStorage sin afectar las sesiones existentes.

- [x] **Task 4 — Añadir campo de objetivo y visualización de progreso en la interfaz.**
  - RF cubiertos: RF-1, RF-2, RF-4.
  - Hecho cuando: en Chrome DevTools se configura el objetivo y se muestra «minutos estudiado / minutos objetivo»; sin objetivo → estado sin objetivo.

- [x] **Task 5 — Implementar el reinicio semanal del progreso.**
  - RF cubiertos: RF-5.
  - Hecho cuando: al entrar en una nueva semana natural (lunes) el progreso se reinicia manteniendo el objetivo vigente.

- [x] **Task 6 — Verificación final (criterios de finalización).**
  - RF cubiertos: RF-1…RF-5.
  - Hecho cuando: verificación en Chrome DevTools (campo objetivo, progreso parcial/cumplido, reinicio semanal, estado sin objetivo), pruebas `node --test` en verde y «Mejor racha» intacta.

- [x] **Task 7 — Validar el objetivo semanal (entero ≥ 15 minutos).**
  - RF cubiertos: RF-1.
  - Hecho cuando: al introducir un valor no válido (vacío, menor que 15 o no entero) el objetivo no se guarda y se muestra el estado sin objetivo; un entero ≥ 15 se guarda y persiste. Cubre el caso límite añadido tras la validación (Fase 6).
  - Nota: función pura `objetivoValido(valor)` exportada y usada en el handler y en `cargarObjetivo`; `#objetivo` con `min="15"`. Verificado en Chrome DevTools (10 y 14 → sin objetivo; 15 y 125 → guardado y progreso) y `node --test`: 25 pass / 0 fail.

## Orden de dependencia

1 → 2 → 3 → 4 → 5 → 6 → 7.

## Criterios generales de la fase

- Respetar `docs/constitution.md` (HTML/CSS/JS puros, lógica pura con «hoy», tests con `node --test`, datos sagrados, español en interfaz).
- Cubrir todos los RF de la spec: RF-1…RF-5.
- No avanzar con tests en rojo: las pruebas de lógica se escriben antes de implementar las funciones puras.

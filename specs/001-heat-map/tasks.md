# Tasks 001 — Mapa de calor de estudio

Tareas pequeñas (máx. ~20-30 min cada una), en orden de dependencia. Cada una marca los RF que cubre y su condición de aceptación.

## Tareas

- [x] **Task 1 — Añadir pruebas para `semanasDelMapa` (10 semanas)**
  - RF cubiertos: RF-1, RF-10.
  - Hecho cuando: las pruebas de `semanasDelMapa` pasan con `node --test` y devuelven las 10 semanas lun–dom, siendo la última la parcial.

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

## Orden de dependencia

1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9.

## Criterios generales de la fase

- Respetar `docs/constitution.md` (HTML/CSS/JS puros, lógica pura con «hoy», tests con `node --test`, datos sagrados, español en interfaz).
- Cubrir todos los RF de la spec: RF-1…RF-13.
- No avanzar con tests en rojo: las pruebas de lógica se escriben antes de implementar las funciones puras.

## Cambios respecto a la fase anterior (por el nuevo requisito)

- Las tareas 4–9 se reabren porque el requisito cambió (nueva cuadrícula, disposición, tamaño, grises, tooltip).
- Las tareas 1–3 se mantienen, con la expectativa de `semanasDelMapa` usando 10 semanas.

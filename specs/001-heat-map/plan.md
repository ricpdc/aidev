# Plan 001 — Mapa de calor de estudio

## Objetivo del plan

Convertir la spec en acciones concretas sobre los tres artefactos del proyecto, respetando la constitución y cubriendo los requisitos funcionales RF-1…RF-14.

## Archivos: qué se crean o modifica y su responsabilidad

| Archivo | Acción | Responsabilidad | RF cubiertos |
|---|---|---|---|
| `index.html` | Modificar | Añadir la sección/tarjeta del mapa de calor con el contenedor `#mapa-calor` donde se renderiza el mapa, situada después del formulario. Sin cambios en el formulario (reutilizar). Para RF-14: añadir la zona/tarjeta dedicada con el campo de objetivo semanal y el indicador de progreso. | RF-1, RF-8, RF-10, RF-14 |
| `styles.css` | Modificar | Estilos del mapa: semanas, filas, celdas, estado vacío, intensidad, escala verde tipo GitHub, celdas más pequeñas, gris para celdas sin sesión, etiquetas, responsive 320–390 px. Para RF-14: estilos del campo objetivo y del indicador de progreso semanal. | RF-1, RF-6, RF-7, RF-10, RF-11, RF-12, RF-14 |
| `app.js` | Modificar | Funciones puras de cálculo, render del mapa, handlers de clic, tooltip, persistencia de sesiones y, para RF-14, persistencia del objetivo semanal en localStorage, cálculo del progreso semanal y render del objetivo/progreso. | RF-1…RF-14 |
| `tests/mapa-calor.test.js` | Crear | Pruebas con `node --test` para las funciones puras. | RF-2, RF-3, RF-4, RF-5, RF-6, RF-14 |

## Funciones puras de lógica (con «hoy» como parámetro)

- `semanasDelMapa(hoy: string, cantidad = 10): Array<{ lunes: string; dias: string[] }>`: devuelve las N semanas lun–dom. La última puede ser parcial (incluye solo días hasta «hoy»).
- `minutosPorDia(sesiones: Array, hoy: string): Record<string, number>`: suma los minutos por fecha («AAAA-MM-DD») de las sesiones con fecha ≤ «hoy». Excluye fechas futuras.
- `intensidad(minutos: number): number`: devuelve un valor de 0 a 1. 0 si no hay sesión; < 15 → mínima; entre 15 y 180 → proporcional lineal; > 180 → saturado en 1.

Funciones nuevas para RF-14 (misma regla de pureza: sin DOM ni localStorage, reciben «hoy»):

- `lunesDeSemana(hoy: string): string`: devuelve el lunes («AAAA-MM-DD») de la semana natural (lunes–domingo) que contiene a «hoy».
- `minutosSemanaActual(sesiones: Array, hoy: string): number`: suma los minutos de las sesiones de la semana actual (lunes–domingo) con fecha ≤ «hoy». Excluye las fechas futuras.
- `progresoSemanal(sesiones: Array, objetivo: number, hoy: string): { semana: string; estudiado: number; objetivo: number; restante: number; estado: string }`: devuelve el estado del progreso hacia el objetivo de la semana actual. `estado`: `sin-objetivo`, `en-curso`, `cumplido` o `superado`.

## Algoritmo del mapa y del progreso (pseudocódigo)

```
funcion renderizarMapa(sesiones, hoy):
    semanas = semanasDelMapa(hoy, 10)
    mapa = minutosPorDia(sesiones, hoy)
    para cada semana en semanas:
        fila = []
        para cada dia en semana.dias:
            minutos = mapa[dia]
            fila.append({ fecha: dia, intensidad: intensidad(minutos) })
        pintarFila(fila)

funcion progresoSemanal(sesiones, objetivo, hoy):
    lunes = lunesDeSemana(hoy)
    domingo = diaDeSemana(lunes, 6)
    estudiado = 0
    para cada sesion en sesiones:
        si sesion.fecha >= lunes y sesion.fecha <= domingo and sesion.fecha <= hoy:
            estudiado = estudiado + sesion.minutos
    si objetivo no es un numero valido:
        return { semana: lunes, estudiado: 0, objetivo: 0, restante: 0, estado: "sin-objetivo" }
    restante = maximo(0, objetivo - estudiado)
    si estudiado > objetivo:
        estado = "superado"
    si estudiado == objetivo:
        estado = "cumplido"
    sino:
        estado = "en-curso"
    return { semana: lunes, estudiado: estudiado, objetivo: objetivo, restante: restante, estado: estado }
```

## Cómo se pinta en la interfaz

- Una fila por semana: 7 celdas (lunes…domingo), alineadas en columnas.
- Celda con intensidad > 0: fondo verde tipo GitHub con intensidad proporcional (más minutos → más oscura).
- Celda sin sesión (intensidad 0 o día futuro): vacía, sin color.
- Click en celda sin sesión: rellenar formulario en modo alta con esa fecha (patrón ya existente).
- Click en celda con sesión: mostrar listado de sesiones del día y tiempo total.

Tras el nuevo requisito, la interfaz cambia a: cuadrícula de 10 semanas por 7 días, celdas más pequeñas, situada después del formulario; celdas sin sesión en gris; etiqueta con la fecha del lunes por semana; tooltip al posicionar el cursor en una celda con sesiones y duración de cada una.

Para RF-14 se añade:

- Campo numérico nuevo para el objetivo semanal, en la zona/tarjeta dedicada de la interfaz (decisión tomada: campo numérico nuevo en zona/tarjeta dedicada; alternativa descartada: reutilizar el formulario de sesión).
- Visualización del progreso: «minutos estudiados / minutos objetivo», p. ej. «Has estudiado 45 de 120 min».
- Estado sin objetivo cuando el usuario no tiene objetivo configurado.
- Indicación de cumplimiento o superación cuando el objetivo se alcanza o se supera.

## Decisiones técnicas justificadas (y alternativa descartada)

- **Calcular el mapa al vuelo** desde `sesiones` + «hoy», sin persistirlo: alternativa descartada — persistir estado derivado (violaría principio de datos derivados).
- **Escala verde tipo GitHub** con intensidad por nivel: alternativa descartada — escala roja del sello (identidad visual original).
- **Todo el render en `app.js`** sin crear clases ni archivos nuevos de lógica: alternativa descartada — dividir en módulo nuevo (rompería simplicidad del stack actual).
- **Funciones puras en `app.js`** para cálculo (constitución): alternativa descartada — cálculo inline en el render.

Decisiones nuevas para RF-14:

- **Persistencia del objetivo semanal en localStorage** con clave propia (p. ej. `diario-de-estudio-objetivo`), guardando un número entero; las sesiones siguen en `diario-de-estudio-sesiones`. Alternativa descartada: no persistir el objetivo (se perdería al recargar).
- **Reinicio semanal del progreso**: la semana actual se identifica por su lunes; al entrar en un lunes nuevo el progreso se reinicia con el objetivo vigente. Alternativa descartada: reiniciar el valor del objetivo a un valor por defecto fijo.
- **Campo objetivo numérico en zona/tarjeta dedicada** (no en el formulario de sesión). Alternativa descartada: reutilizar el formulario de sesión para el objetivo (mezcla de dominios).

## Estrategia de tests con `node --test`

- Crear `tests/mapa-calor.test.js` con pruebas de las funciones puras:
  - `semanasDelMapa` (8 semanas, última parcial).
  - `intensidad` (casos: 0, mínima, lineal, saturación).
  - `minutosPorDia` (suma de varios sesiones, exclusión de futuras).
- Para RF-14 añadir pruebas de las funciones puras nuevas:
  - `lunesDeSemana` (devuelve el lunes correcto de la semana de «hoy»).
  - `minutosSemanaActual` (suma solo la semana actual y excluye futuras).
  - `progresoSemanal` (sin objetivo → `sin-objetivo`; con objetivo y sin sesiones → estudiado 0 y restante = objetivo; parcial → solo días transcurridos; varias sesiones → suma; cumplido/superado).

## Cobertura de requisitos por parte del plan

| RF | Cubierto por |
|---|---|
| RF-1 | `index.html`, `styles.css`, `app.js` + verificación visual |
| RF-2 | `app.js` (función pura) + test |
| RF-3 | `app.js` (función pura) + test |
| RF-4 | `app.js` (función pura) + test |
| RF-5 | `app.js` (función pura) + test |
| RF-6 | `app.js` + test (intensidad 0 / vacío) |
| RF-7 | `styles.css` (escala verde) |
| RF-8 | `app.js` (handler) + `index.html` (formulario existente) |
| RF-9 | `app.js` (handler/listado) |
| RF-10 | `app.js` (render con 10 semanas), `styles.css`, `index.html` |
| RF-11 | `styles.css` (gris celdas sin sesión) |
| RF-12 | `app.js` / `styles.css` (etiquetas lunes) |
| RF-13 | `app.js` (tooltip) |
| RF-14 | `app.js` (funciones puras + localStorage + render), `tests/mapa-calor.test.js` (funciones puras), verificación manual (campo objetivo, progreso, reinicio semanal) |

## Criterios de finalización derivados del plan

- Las funciones puras pasan `node --check` y los tests nuevos.
- Con objetivo configurado (p. ej. 120 min) y 45 min esta semana: mostrarse «Has estudiado 45 de 120 min».
- Al llegar al lunes siguiente, el progreso se reinicia (nueva semana natural).
- El mapa renderiza las semanas sin desbordimiento en 375 px.
- RF-8/RF-9 verificados con flujo real (alta y detalle) en Chrome DevTools.

## Dudas abiertas

- Tras las respuestas de clarificación y decisiones tomadas (RF-14): sin pendientes en la spec.
- Pendientes detectados para el plan:
  - Validación del objetivo semanal (mínimo entero).
  - Interpretación del reinicio semanal.
  - Incoherencia detectada: tareas/plan indican 10 semanas y las pruebas/`semanasDelMapa` usan 8.
  - Ubicación exacta de la zona/tarjeta dedicada para el campo de objetivo.

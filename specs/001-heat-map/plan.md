# Plan 001 — Mapa de calor de estudio

## Objetivo del plan

Convertir la spec en acciones concretas sobre los tres artefactos del proyecto, respetando la constitución y cubriendo los requisitos funcionales RF-1…RF-13.

## Archivos: qué se crean o modifican y su responsabilidad

| Archivo | Acción | Responsabilidad | RF cubiertos |
|---|---|---|---|
| `index.html` | Modificar | Añadir la sección/tarjeta del mapa de calor con el contenedor `#mapa-calor` donde se renderiza el mapa, situada después del formulario. Sin cambios en el formulario (reutilizar). | RF-1, RF-8, RF-10 |
| `styles.css` | Modificar | Estilos del mapa: semanas, filas, celdas, estado vacío, intensidad, escala verde tipo GitHub, celdas más pequeñas, gris para celdas sin sesión, etiquetas, responsive 320–390 px. | RF-1, RF-6, RF-7, RF-10, RF-11, RF-12 |
| `app.js` | Modificar | Funciones puras de cálculo, render del mapa, handlers de clic, tooltip. | RF-1…RF-13 |
| `tests/mapa-calor.test.js` | Crear | Pruebas con `node --test` para las funciones puras. | RF-2, RF-3, RF-4, RF-5, RF-6 |

## Funciones puras de lógica (con «hoy» como parámetro)

- `semanasDelMapa(hoy: string, cantidad = 10): Array<{ lunes: string; dias: string[] }>`: devuelve las N semanas lun–dom. La última puede ser parcial (incluye solo días hasta «hoy»).
- `minutosPorDia(sesiones: Array, hoy: string): Record<string, number>`: suma los minutos por fecha («AAAA-MM-DD») de las sesiones con fecha ≤ «hoy». Excluye fechas futuras.
- `intensidad(minutos: number): number`: devuelve un valor de 0 a 1. 0 si no hay sesión; < 15 → mínima; entre 15 y 180 → proporcional lineal; > 180 → saturado en 1.

## Algoritmo del mapa (pseudocódigo)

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
```

## Cómo se pinta en la interfaz

- Una fila por semana: 7 celdas (lunes…domingo), alineadas en columnas.
- Celda con intensidad > 0: fondo verde tipo GitHub con intensidad proporcional (más minutos → más oscura).
- Celda sin sesión (intensidad 0 o día futuro): vacía, sin color.
- Click en celda sin sesión: rellenar formulario en modo alta con esa fecha (patrón ya existente).
- Click en celda con sesión: mostrar listado de sesiones del día y tiempo total.

Tras el nuevo requisito, la interfaz cambia a: cuadrícula de 10 semanas por 7 días, celdas más pequeñas, situada después del formulario; celdas sin sesión en gris; etiqueta con la fecha del lunes por semana; tooltip al posicionar el cursor en una celda con sesiones y duración de cada una.

## Decisiones técnicas justificadas (y alternativa descartada)

- **Calcular el mapa al vuelo** desde `sesiones` + «hoy», sin persistirlo: alternativa descartada — persistir estado derivado (violaría principio de datos derivados).
- **Escala verde tipo GitHub** con intensidad por nivel: alternativa descartada — escala roja del sello (identidad visual original).
- **Todo el render en `app.js`** sin crear clases ni archivos nuevos de lógica: alternativa descartada — dividir en módulo nuevo (rompería simplicidad del stack actual).
- **Funciones puras en `app.js`** para cálculo (constitución): alternativa descartada — cálculo inline en el render.

## Estrategia de tests con `node --test`

- Crear `tests/mapa-calor.test.js` con pruebas de las funciones puras:
  - `semanasDelMapa` (8 semanas, última parcial).
  - `intensidad` (casos: 0, mínima, lineal, saturación).
  - `minutosPorDia` (suma de varios sesiones, exclusión de futuras).
- Las RF funcionales de cálculo (RF-2…RF-6) se cubren con tests; RF-1, RF-7, RF-8, RF-9 se cubren en verificación manual (Chrome DevTools) según criterios de finalización.
- RF-10…RF-13 se cubren con verificación manual en Chrome DevTools (render, colores, tooltip, disposición) y con los tests actuales para las funciones puras relacionadas.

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

## Criterios de finalización derivados del plan

- Las funciones puras pasan `node --check` y los tests nuevos.
- El mapa renderiza las 8 semanas sin desbordamiento en 375 px.
- RF-8/RF-9 verificados con flujo real (alta y detalle) en Chrome DevTools.

## Dudas abiertas

- Ninguna tras las respuestas de clarificación y decisiones tomadas.

# Plan 002 — Objetivo semanal de estudio

## Objetivo del plan

Convertir la spec en acciones concretas sobre los tres artefactos del proyecto, respetando la constitución y cubriendo los requisitos funcionales RF-1…RF-5.

## Archivos: qué se crean o modifica y su responsabilidad

| Archivo | Acción | Responsabilidad | RF cubiertos |
|---|---|---|---|
| `index.html` | Modificar | Añadir la zona/tarjeta dedicada con el campo de objetivo semanal y el indicador de progreso («minutos estudiado / minutos objetivo»). | RF-1, RF-2 |
| `styles.css` | Modificar | Estilos del campo objetivo y del indicador de progreso, responsive 320–390 px. | RF-1, RF-2 |
| `app.js` | Modificar | Persistencia del objetivo semanal en localStorage, cálculo del progreso semanal y render del objetivo/progreso. | RF-1…RF-5 |
| `tests/objetivo-semanal.test.js` | Crear | Pruebas con `node --test` para las funciones puras de objetivo y progreso. | RF-2, RF-3, RF-5 |

## Funciones puras de lógica (con «hoy» como parámetro)

- `lunesDeSemana(hoy: string): string`: devuelve el lunes («AAAA-MM-DD») de la semana natural (lunes–domingo) que contiene a «hoy».
- `minutosSemanaActual(sesiones: Array, hoy: string): number`: suma los minutos de las sesiones de la semana actual (lunes–domingo) con fecha ≤ «hoy». Excluye las fechas futuras.
- `progresoSemanal(sesiones: Array, objetivo: number, hoy: string): { semana: string; estudiado: number; objetivo: number; restante: number; estado: string }`: devuelve el estado del progreso hacia el objetivo de la semana actual. `estado`: `sin-objetivo`, `en-curso`, `cumplido` o `superado`.

Funciones ya existentes que se reutilizan sin cambios:

- `diasDeEstaSemana()` y `calcularMinutosSemana()`: cálculo de la semana actual y total ya existente, que sirven de referencia para el lunes y el total semanal.

## Algoritmo del progreso (pseudocódigo)

```
funcion lunesDeSemana(hoy):
    fecha = textoAFecha(hoy)
    lunes = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate() - ((fecha.getDay() + 6) % 7))
    return fechaATexto(lunes)

funcion minutosSemanaActual(sesiones, hoy):
    lunes = lunesDeSemana(hoy)
    domingo = lunes + 6 dias
    total = 0
    para cada sesion en sesiones:
        si sesion.fecha >= lunes and sesion.fecha <= domingo and sesion.fecha <= hoy:
            total = total + sesion.minutos
    return total

funcion progresoSemanal(sesiones, objetivo, hoy):
    lunes = lunesDeSemana(hoy)
    domingo = lunes + 6 dias
    estudiado = 0
    para cada sesion en sesiones:
        si sesion.fecha >= lunes and sesion.fecha <= domingo and sesion.fecha <= hoy:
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

- Campo numérico nuevo para el objetivo semanal, en la zona/tarjeta dedicada (decisión tomada: tarjeta «Objetivo semanal» bajo el resumen de racha).
- Validación del objetivo: solo se acepta un número entero ≥ 15 minutos; si el valor no es entero o es menor que 15 (o está vacío), no se guarda y se muestra el estado sin objetivo.
- Visualización del progreso: «minutos estudiado / minutos objetivo», p. ej. «Has estudiado 45 de 120 min».
- Estado sin objetivo cuando el usuario no tiene objetivo configurado.

## Decisiones técnicas justificadas (y alternativa descartada)

- **Persistencia del objetivo semanal en localStorage** con clave propia (p. ej. `diario-de-estudio-objetivo`), guardando un número entero; las sesiones siguen en `diario-de-estudio-sesiones`. Alternativa descartada: no persistir el objetivo (se perdería al recargar) o persistirlo dentro del array de sesiones (mezclaría dominios).
- **Validación del objetivo: entero ≥ 15 minutos**; un valor no válido (vacío, < 15 o no entero) no se guarda y deja el estado sin objetivo. Alternativa descartada: aceptar 0 o cualquier valor (permitiría objetivos inalcanzables o sin sentido).
- **Reinicio semanal del progreso**: la semana actual se identifica por su lunes; al entrar en un lunes nuevo el progreso se reinicia con el objetivo vigente. Alternativa descartada: reiniciar el valor del objetivo a un valor por defecto fijo.
- **Campo objetivo numérico en zona/tarjeta dedicada** (no en el formulario de sesión). Alternativa descartada: reutilizar el formulario de sesión para el objetivo (mezcla de dominios).
- **Calcular el progreso al vuelo** desde `sesiones` + objetivo + «hoy», sin persistirlo. Alternativa descartada: persistir el progreso calculado (estado derivado que puede desincronizarse).

## Estrategia de tests con `node --test`

- Crear `tests/objetivo-semanal.test.js` con pruebas de las funciones puras:
  - `lunesDeSemana` (devuelve el lunes correcto de la semana de «hoy»).
  - `minutosSemanaActual` (suma solo la semana actual y excluye futuras).
  - `progresoSemanal` (sin objetivo → `sin-objetivo`; con objetivo y sin sesiones → estudiado 0 y restante = objetivo; parcial → solo días transcurridos; varias sesiones → suma; cumplido/superado).

## Cobertura de requisitos por parte del plan

| RF | Cubierto por |
|---|---|
| RF-1 | `app.js` (localStorage), `index.html`, `styles.css` |
| RF-2 | `app.js` (función pura + render), `tests/objetivo-semanal.test.js` |
| RF-3 | `app.js` (función pura), `tests/objetivo-semanal.test.js` |
| RF-4 | `app.js` (función pura + render) |
| RF-5 | `app.js` (función pura + render) |

## Criterios de finalización derivados del plan

- Las funciones puras pasan `node --check` y los tests nuevos.
- Con objetivo configurado (p. ej. 120 min) y 45 min esta semana: mostrarse «Has estudiado 45 de 120 min».
- Al llegar al lunes siguiente, el progreso se reinicia (nueva semana natural).
- El estado sin objetivo se muestra cuando no hay objetivo configurado.

## Dudas abiertas

- Resueltas en la fase de validación (Fase 6): la tarjeta «Objetivo semanal» va bajo el resumen de racha; el objetivo se valida como entero ≥ 15 minutos (un valor no válido no se guarda y muestra el estado sin objetivo).
- Pendientes: Ninguna.

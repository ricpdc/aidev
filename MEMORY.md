# MEMORY.md — Diario de Estudio 
Memoria del proyecto entre sesiones. Máximo ~50 líneas: resume o elimina lo que ya no aporte. 
 
## Estado actual 
- v1.5 funcionando: registrar, editar y borrar sesiones (fecha, tema, minutos), racha actual, mejor racha, total semanal, total mensual y lista. 
- Rediseño visual tipo cuaderno de estudio. 
- Probada en Chrome (DevTools) con 3 sesiones seguidas a 375 px: racha 3, mejor racha 3, sin errores de consola ni desbordamiento. 
- Iconos (fuego de racha y editar/borrar) ahora SVG en línea en vez de emoji. 
- Spec 001 «mapa de calor» creada (`specs/001-heat-map/`): spec.md + plan.md + tasks.md; clarificaciones resueltas (8 semanas lun-dom, última parcial, reutilizar formulario, saturación a 180 min, clic con sesión muestra listado+tiempo).
- Implementada la fase 001: funciones puras en app.js (semanasDelMapa, minutosPorDia, intensidad + helpers), render del mapa en app.js, contenedor/estilos en index.html/styles.css, tests `node --test` (7/7 en verde). Mapa: 8 semanas, verde tipo GitHub, clic sin sesión → alta, con sesión → detalle. 
- Cambio de requisitos fase 001 (nueva): cuadrícula 10×7, celdas más pequeñas, tras el formulario, gris para vacías, tooltip con sesiones y duración; RF-10…RF-13 añadidos, plan y tasks actualizados, spec aprobado.
- Cambio de requisito: al tocar tasks, solo se reabren las tareas afectadas por el cambio; no se resetean todas las tareas. Comando `sdd-change` actualizado en consecuencia.
- Datos en localStorage, clave `diario-de-estudio-sesiones`. 
- Probada en Chrome (DevTools) con 3 sesiones seguidas a 375 px: racha 3, mejor racha 3, sin errores de consola ni desbordamiento. 
- Task 1 de la spec 002 (objetivo semanal) completada: creado `tests/objetivo-semanal.test.js` con pruebas de `lunesDeSemana`, `minutosSemanaActual` y `progresoSemanal` (RF-2, RF-3, RF-5). Estado `node --test`: 7 pass / 12 fail (rojo) porque la implementación de las funciones puras se reserva a la Task 2. 
- Task 2 de la spec 002 (objetivo semanal) completada: implementadas las funciones puras `lunesDeSemana`, `minutosSemanaActual` y `progresoSemanal` en `app.js` (cálculo del progreso semanal; RF-2…RF-5). Estado `node --test`: 19 pass / 0 fail. Sin UI ni almacenamiento (siguen pendientes Tasks 3, 4 y 5). 
- Task 3 de la spec 002 (objetivo semanal) completada: el objetivo semanal se guarda/recupera en localStorage con clave propia `diario-de-estudio-objetivo` (número entero o null) mediante `cargarObjetivo`/`guardarObjetivo` y carga inicial en `app.js` (RF-1). Sin UI ni reinicio (pendientes Tasks 4 y 5). `node --check app.js` y `node --test` en verde (19 pass / 0 fail). 
- Task 4 de la spec 002 (objetivo semanal) completada: tarjeta «Objetivo semanal» bajo el resumen de racha (`index.html`), estilos responsive 320–390 px con estados cumplido/superado en verde (`styles.css`) y `renderObjetivo()` en `app.js` que pinta «Has estudiado X de Y min» o el estado sin objetivo (RF-1, RF-2, RF-4). Verificado en Chrome DevTools a 375 y 320 px: persistencia tras recargar, cumplido/superado, sin objetivo, foco visible y sin errores de consola. `node --test` en verde.
 - Task 5 de la spec 002 (objetivo semanal) completada: reinicio semanal (RF-5) con la función pura `esSemanaNueva(semanaAnterior, hoy)` + `semanaDelProgreso` en `app.js`; al cambiar de lunes el progreso vuelve a 0 (se calcula al vuelo) y el objetivo no se toca; al recuperar el foco/visibilidad se repinta si cambió la semana. `node --check` y `node --test` en verde (23 pass / 0 fail).
 - Task 6 de la spec 002 completada (spec 002 terminada): verificación final en Chrome DevTools. Con objetivo 120 y 45 min de la semana → «Has estudiado 45 de 120 min»; 45 → cumplido; 30 → superado; campo vacío → estado sin objetivo y clave `diario-de-estudio-objetivo` eliminada; solo sesiones de la semana anterior → «0 de 120 min» con el objetivo persistido (reinicio semanal); «Mejor racha» sin cambios (5). Sin errores de consola ni desbordamiento a 375 y 320 px. `node --check app.js` OK y `node --test`: 23 pass / 0 fail.

- Fase 6 (correcciones post-validación) completada:
  - Spec 002 Task 7: el objetivo semanal exige entero ≥ 15 min. Nueva función pura exportada `objetivoValido(valor)`, usada en el handler de `#objetivo` y en `cargarObjetivo`; `#objetivo` con `min="15" step="1"`. Pruebas añadidas (15 → true; 14/0/null/1.5 → false). En Chrome: 10 y 14 → sin objetivo (clave borrada); 15 y 125 → guardado y «Has estudiado 45 de 125 min».
  - Spec 001 Task 1: `semanasDelMapa(hoy, cantidad = 10)` (antes 8, desalineado con el render); tests actualizados a 10 semanas y primera semana `2026-09-21`. Render sigue usando 10.
  - Verificado: `node --check app.js` OK y `node --test` 25 pass / 0 fail. Chrome a 320 y 375 px: 10 filas, sin desbordamiento ni errores de consola.

## Decisiones (y por qué) 
- Sin backend ni dependencias: cualquiera debe poder abrirlo con doble clic. 
- Fecha editable en el formulario: permite registrar días pasados y ver la racha crecer. 
- La mejor racha se calcula al vuelo desde las sesiones, no se almacena: así no se desincroniza y no necesita migración. Incluye la racha activa y excluye fechas futuras. 
- Total semanal: semana natural lunes–domingo en hora local, calculado al vuelo, excluye fechas futuras y se muestra como «X h Y min». Sin almacenamiento nuevo. 
- Total mensual: mes natural actual, mismo criterio que la semana (al vuelo, sin almacenar, futuro excluido, formato «X h Y min»). 
- Editar reutiliza el formulario principal (con «Cancelar») en vez de un modal: una sola validación y menos código; se compensa con scroll y el título «Editar sesión». 
- Borrar usa `confirm()` nativo y muestra tema y fecha. 
- Sin `id` en las sesiones: editar y borrar usan la referencia al objeto, así no hay que migrar datos. Editar conserva `creadoEn`. 
- Identidad visual de cuaderno: papel cuadriculado, tinta oscura, sello rojo con la racha y serif Palatino para títulos y cifras. Sin fuentes externas para seguir funcionando offline. 
- `AGENTS.md` refleja el código real (clave y campos), que es la fuente de verdad. 
- Objetivo semanal mínimo 15 min y entero: un objetivo menor es irrelevante y evita valores absurdos. La regla vive en una sola función pura (`objetivoValido`) para que UI y carga usen el mismo criterio; `cargarObjetivo` ignora valores inválidos ya guardados (no migra ni borra datos de sesiones).
- Mapa de calor siempre 10 semanas: el requisito es 10, así que el valor por defecto de `semanasDelMapa` es 10 (el render sigue pasando 10 explícitamente; ambos deben coincidir: al cambiar el tamaño del mapa hay que tocar función, render y tests a la vez).
 
## Aprendizajes y errores a evitar 
- No comparar días restando milisegundos: con el cambio de hora un día puede durar 23 o 25 horas. Sumar con `setDate(getDate() + 1)` y comparar textos. 
- No usar `toISOString()` ni `new Date("AAAA-MM-DD")`: desplazan el día fuera de UTC. 
- Para comparar meses, usar el prefijo `AAAA-MM` del texto de fecha: evita aritmética de fechas y problemas de fin de mes. 
- `getDay()` devuelve domingo = 0; para empezar la semana en lunes: `(getDay() + 6) % 7`. 
- No cargar fuentes ni imágenes externas: la app debe funcionar con `file://` y sin red. 
- Los botones de icono deben sobrescribir los estilos globales de `button` (ancho, fondo, márgenes). 
 
## Próximos pasos 
- Spec 001 (tasks 10–15 duplican la 002) y spec 002: pendiente decidir si se cierran/eliminan las tareas duplicadas de 001. Spec 002 cerrada (Tasks 1–7). Sin tareas de código pendientes; esperar propuesta del usuario. 

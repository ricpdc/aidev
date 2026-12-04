# Spec 002 — Objetivo semanal de estudio

Estado: implementada

## Contexto y objetivo

El Diario de Estudio ya registra sesiones de estudio, calcula la racha actual y la mejor racha, y muestra los totales semanal y mensual. El usuario quiere una meta semanal de estudio: el sistema mostrará un objetivo semanal de estudio configurable por el usuario en minutos, con persistencia en localStorage y, para la semana actual, indicará el progreso hacia ese objetivo con el tiempo efectivamente estudiado, mostrando «minutos estudiado / minutos objetivo» (p. ej., «Has estudiado 45 de 120 min»).

El requisito nació como RF-14 de la spec 001 (mapa de calor), fue aprobado por el usuario y sus decisiones finales ya se integraron en esa fase. Al tratarse de un requisito nuevo e independiente, se redacta aquí como una spec propia: **Spec 002 — Objetivo semanal de estudio**.

**Objetivo:** que el estudiante fije una meta semanal de estudio en minutos y vea, para la semana actual, el progreso hacia esa meta con el tiempo realmente estudiado.

## Usuarios

- Estudiante que registra sesiones de estudio y desea fijar una meta semanal para motivarse y hacer seguimiento de su avance.

## Historias de usuario

- HU-1: Como estudiante, quiero tener un objetivo semanal de estudio configurable en minutos, para fijar mi meta de la semana.
- HU-2: Como estudiante, quiero ver el progreso hacia mi objetivo semanal (minutos estudiados / minutos objetivo) durante la semana actual, para saber si voy bien encaminado.
- HU-3: Como estudiante, quiero que el progreso se reinicie cada semana natural (lunes–domingo), para comenzar la semana siguiente con el objetivo vigente.

## Requisitos funcionales

- RF-1: EL SISTEMA MOSTRARÁ un objetivo semanal de estudio configurable por el usuario en minutos, con un mínimo de 15 minutos, con persistencia en localStorage.
- RF-2: EL SISTEMA MOSTRARÁ para la semana actual el progreso hacia el objetivo con el tiempo efectivamente estudiado, mostrando «minutos estudiado / minutos objetivo» (p. ej., «Has estudiado 45 de 120 min»).
- RF-3: WHEN la semana actual está parcial, THEN el sistema SHALL calcular el progreso solo con las sesiones de los días transcurridos hasta hoy; las sesiones con fecha futura SHALL excluirse.
- RF-4: Cuando el objetivo semanal ya está cumplido o superado, el sistema SHALL indicar el cumplimiento o la superación del objetivo.
- RF-5: Cuando comienza una nueva semana natural (lunes–domingo), el sistema SHALL reiniciar el progreso de la semana actual; el objetivo SHALL permanecer vigente hasta que el usuario lo cambie.

## Requisitos no funcionales

- RF-NF-1: La app SHALL seguir cumpliendo HTML, CSS y JS puros sin dependencias ni build, y funcionar abriendo `index.html` con doble clic.
- RF-NF-2: La lógica del cálculo del progreso semanal SHALL estar separada de la interfaz, como funciones puras que reciben «hoy» como parámetro.
- RF-NF-3: La interfaz SHALL mantenerse responsive (diseño correcto en 320–390 px) y los textos en español.

## Casos límite

- El usuario no tiene objetivo semanal configurado: el sistema SHALL mostrar el estado sin objetivo.
- SI el valor introducido para el objetivo semanal no es un número entero mayor o igual que 15 (vacío, menor que 15 o no entero), ENTONCES el sistema SHALL no guardarlo y mostrar el estado sin objetivo.
- El usuario tiene objetivo semanal configurado y la semana actual no tiene sesiones registradas: el sistema SHALL mostrar 0 minutos estudiados y los minutos objetivo restantes iguales al objetivo configurado.
- El objetivo semanal ya está cumplido o superado: el sistema SHALL indicar el cumplimiento o la superación del objetivo.
- La semana actual tiene varias sesiones: el sistema SHALL calcular el progreso como la suma de los minutos de todas las sesiones de esa semana.
- El progreso SHALL calcularse solo para la semana actual.
- Cuando la semana actual está parcial, el sistema SHALL calcular el progreso solo con las sesiones de los días transcurridos hasta hoy; las sesiones con fecha futura SHALL excluirse.
- Cuando comienza una nueva semana natural (lunes–domingo), el sistema SHALL reiniciar el progreso; el objetivo SHALL persistir hasta que se cambie.

## Fuera de alcance

- Establecer objetivos semanales por tema o por área concreta.
- Configurar recordatorios o notificaciones para alcanzar el objetivo.

## Criterios de finalización

- Con objetivo configurado (p. ej., 120 min) y 45 min esta semana: mostrarse «Has estudiado 45 de 120 min».
- Al llegar al lunes siguiente, el progreso se reinicia y el objetivo persiste.
- El estado sin objetivo SHALL mostrarse cuando el usuario no tenga configurado.
- La verificación en Chrome DevTools SHALL confirmar la vista móvil (375 px), sin errores de consola y sin desbordamiento.

## Dudas abiertas

- Resueltas en la fase de clarificación y QA (RF-14): ventana (semana natural lunes–domingo), persistencia en localStorage, reinicio semanal, wording «minutos estudiado / minutos objetivo», cálculo del progreso solo con días transcurridos.
- Resueltas en la fase de validación (Fase 6):
  - Ubicación de la tarjeta dedicada para el campo de objetivo semanal: tarjeta «Objetivo semanal» bajo el resumen de racha.
  - Validación del objetivo semanal configurable: número entero con mínimo de 15 minutos; si el valor no es un entero ≥ 15 (vacío, < 15 o no entero) no se guarda y se muestra el estado sin objetivo; no se admite 0.
- Pendientes: Ninguna.

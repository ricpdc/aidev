# Spec 001 — Mapa de calor de estudio

Estado: aprobada

## Contexto y objetivo

El Diario de Estudio ya registra sesiones, calcula la racha actual y la mejor racha, y muestra totales semanal y mensual. El usuario quiere una vista visual que muestre, de forma compacta, qué días de las últimas semanas ha estudiado y cuánto.

**Objetivo:** aumentar la motivación mostrando un mapa de calor tipo GitHub de los días estudiados en las últimas 8 semanas, con intensidad proporcional a los minutos estudiados.

El mapa cubre las **8 semanas naturales** de lunes a domingo, siendo la última de ellas la semana actual, que puede estar incompleta. El frontend puede marcar visualmente la semana actual.

## Usuarios

- Estudiante que registra sesiones de estudio y quiere visualizar su constancia a lo largo del tiempo.

## Historias de usuario

- HU-1: Como estudiante, quiero ver un mapa de calor de las últimas 8 semanas con los días estudiados, para saber visualmente mi constancia.
- HU-2: Como estudiante, quiero que el mapa se califique por minutos estudiados, para distinguir días de poco y días intensos.
- HU-3: Como estudiante, quiero poder pulsar una celda para añadir una sesión en ese día, o ver las sesiones ya registradas.

## Requisitos funcionales

- RF-1: El usuario SHALL ver un mapa de calor con las últimas 8 semanas naturales, cada una de lunes a domingo, siendo la última la semana actual (parcial si no está completa).
- RF-2: WHEN el usuario tenga sesiones registradas en un día, THEN el mapa SHALL calcular los minutos del día como la suma de todas las sesiones de ese día.
- RF-3: WHEN la suma de minutos de un día sea menor que 15, THEN la celda SHALL mostrarse con intensidad mínima.
- RF-4: WHEN la suma de minutos de un día supere las 180, THEN la celda SHALL saturarse en el color máximo.
- RF-5: WHEN la suma de minutos de un día esté en el rango de 15 a 180, THEN la intensidad SHALL ser proporcional y lineal respecto a los minutos estudiados; WHEN la suma supere las 180, THEN la intensidad SHALL saturarse en el color máximo.
- RF-6: WHEN un día no tenga sesiones, THEN el mapa SHALL mostrar la celda vacía.
- RF-7: El mapa SHALL usar una escala de colores verde, tipo GitHub, según la intensidad calculada.
- RF-8: El usuario SHALL reutilizar el formulario de alta/edición; WHEN el usuario pulse una celda sin sesión, THEN el formulario SHALL abrirse en modo alta con la fecha de esa celda.
- RF-9: WHEN el usuario pulse una celda con sesión, THEN el mapa SHALL mostrar el listado de sesiones del día y el tiempo total estudiado.
- RF-10: EL SISTEMA MOSTRARÁ el mapa de calor como una cuadrícula de 10 semanas por 7 días, con las celdas más pequeñas que las actuales y situada después del formulario.
- RF-11: EL SISTEMA MOSTRARÁ en gris las celdas de la cuadrícula que no tengan sesión.
- RF-12: EL SISTEMA MOSTRARÁ la fecha del lunes de cada semana como etiqueta.
- RF-13: CUANDO el usuario se sitúe en una celda, ENTONCES el sistema MOSTRARÁ un tooltip con las sesiones y la duración de cada una.
- RF-14: EL SISTEMA MOSTRARÁ un objetivo semanal de estudio configurable por el usuario en minutos, con persistencia en localStorage y, para la semana actual, indicará el progreso hacia ese objetivo con el tiempo efectivamente estudiado, mostrando «minutos estudiados / minutos objetivo» (p. ej., «Has estudiado 45 de 120 min»). WHEN la semana actual está parcial, THEN el sistema SHALL calcular el progreso solo con las sesiones de los días transcurridos hasta hoy; las sesiones con fecha futura SHALL excluirse. El objetivo semanal SHALL reiniciarse cada semana natural (lunes–domingo).

## Requisitos no funcionales

- RF-NF-1: La app SHALL seguir cumpliendo HTML, CSS y JS puros sin dependencias ni build, y funcionar abriendo `index.html` con doble clic.
- RF-NF-2: La lógica del cálculo del mapa SHALL estar separada de la interfaz, como funciones puras que reciben «hoy» como parámetro.
- RF-NF-3: La interfaz SHALL mantenerse responsive (diseño correcto en 320–390 px) y los textos en español.

## Casos límite

- El usuario no tiene sesiones: el mapa SHALL mostrarse vacío.
- El usuario tiene sesiones con fecha futura: SHALL excluirse del mapa.
- Hoy no hay sesión pero ayer sí: SHALL mostrarse la celda de ayer y la racha continuar.
- La cuadrícula de 10 semanas puede terminar en una semana parcial: las celdas de días posteriores a hoy se mostrarán en gris.
- Si una semana tiene varias sesiones, el tooltip muestra todas y la duración total.
- El usuario no tiene objetivo semanal configurado: el sistema SHALL mostrar el estado sin objetivo.
- SI el usuario tiene objetivo semanal configurado y la semana actual no tiene sesiones registradas, ENTONCES el sistema SHALL mostrar 0 minutos estudiados y los minutos objetivo restantes iguales al objetivo configurado.
- El objetivo semanal ya está cumplido o superado: el sistema SHALL indicar el cumplimiento o la superación del objetivo.
- La semana actual tiene varias sesiones: el sistema SHALL calcular el progreso como la suma de los minutos de todas las sesiones de esa semana.
- El progreso SHALL calcularse solo para la semana actual.
- Cuando la semana actual está parcial, el sistema SHALL calcular el progreso hacia el objetivo semanal solo con las sesiones de los días transcurridos hasta hoy; las sesiones con fecha futura SHALL excluirse.
- Cuando comienza una nueva semana natural (lunes–domingo), el sistema SHALL reiniciar el objetivo semanal y recalcular el progreso de la semana actual.

## Fuera de alcance

- Selector o paginación de semanas.
- Exportación del mapa a imagen.
- Animaciones o interacciones de transición de color.
- Animación del tooltip.
- Cambios de las celdas anteriores (tamaño, colores, disposición) ya aplicados en esta fase.
- Establecer objetivos semanales por tema o por área concreta.
- Configurar recordatorios o notificaciones para alcanzar el objetivo.

## Criterios de finalización

- Con tres sesiones seguidas (racha 3), el mapa SHALL mostrar tres celdas con intensidad creciente.
- La verificación en Chrome DevTools SHALL confirmar la vista móvil (375 px), sin errores de consola y sin desbordamiento.
- El «Mejor racha» SHALL seguir calculándose desde las sesiones, sin cambios de datos.

## Dudas abiertas

- Resueltas en la fase de clarificación y QA:
  - Ventana: últimas 8 semanas naturales (lun-dom), última parcial si aplica.
  - Formulario: reutilización del de alta/edición confirmada.
  - Saturación: decisión tomada (saturar a 180 min, lineal en 15–180).
  - RF-9 y resto: decisiones tomadas (clic en celda con sesión muestra listado y tiempo).
  - RF-14: progreso como «minutos estudiados / minutos objetivo», con objetivo semanal configurable en minutos y cálculo del progreso en semanas parciales (aclarado en esta fase).
  - RF-14: mecanismo de introducción del objetivo semanal: decisión tomada (campo numérico nuevo en zona/tarjeta dedicada de la interfaz).
  - RF-14: persistencia del objetivo semanal en localStorage: decisión tomada (persistir en localStorage).
  - RF-14: reinicio semanal del objetivo semanal: decisión tomada (reinicio cada semana natural, lunes–domingo).
- Pendientes:
  - Ninguna.

# AGENTS.md

# AGENTS.md — Diario de Estudio 
 
Web estática para registrar sesiones de estudio y motivarse viendo la racha de días seguidos. Proyecto didáctico: el código debe poder entenderlo alguien que empieza a programar. 
 
## Stack y estructura 
- HTML, CSS y JavaScript puros: sin frameworks, librerías, npm, bundler ni build. 
- `index.html` (estructura), `styles.css` (estilos), `app.js` (lógica y datos). 
- Debe funcionar abriendo `index.html` con doble clic (`file://`): nada de módulos ES (`type="module"`), `fetch` a archivos locales ni nada que requiera servidor. 
 
## Convenciones 
- Textos de la interfaz en español. 
- Código simple, nombres descriptivos y comentarios solo donde aporten. 
- Diseño limpio y responsive; cualquier pantalla nueva debe verse bien en el móvil. 
- Identidad visual: cuaderno de estudio (papel cuadriculado, tinta azul-negra y sello rojo para la racha). Sin fuentes ni imágenes externas: debe funcionar sin conexión.
 
## Datos 
- localStorage, clave `diario-de-estudio-sesiones`: array de `{ fecha: "AAAA-MM-DD", tema, minutos, creadoEn }` (`creadoEn` ordena las sesiones del mismo día). 
- Si cambias la forma de los datos, mantén compatibilidad con lo ya guardado o el usuario perderá sus sesiones.

## Edición y borrado
- Editar reutiliza el formulario principal (título, botón y «Cancelar»); no añadas un modal salvo que se pida.
- Borrar siempre pide confirmación con `confirm()`, mostrando tema y fecha.
- No añadas `id` a las sesiones ni cambies el formato guardado: edita y borra usando la referencia al objeto de `sesiones`. Editar conserva `creadoEn`.

## Fechas y racha (fácil equivocarse)
- Trabaja siempre con la fecha local del usuario. Nunca uses `toISOString()` ni `new Date("AAAA-MM-DD")`: se interpretan en UTC y desplazan el día. 
- Racha = días consecutivos con al menos 1 sesión que terminan hoy. Si hoy no hay sesión pero ayer sí, la racha sigue viva y se cuenta desde ayer. 
- Varias sesiones el mismo día cuentan como un solo día. Las fechas futuras no suman.
- Mejor racha = máximo de días consecutivos con sesión. Se calcula al vuelo desde las sesiones (no se guarda), incluye la racha activa y excluye las fechas futuras.
- Total semanal = suma de minutos de las sesiones de la semana actual (lunes a domingo, hora local). Se calcula al vuelo, no se guarda, excluye fechas futuras y se muestra en horas y minutos.
- Total mensual = suma de minutos de las sesiones del mes natural actual (hora local). Se calcula al vuelo, no se guarda, excluye fechas futuras y se muestra en horas y minutos.

## Forma de trabajar 
- Haz solo lo que se pide: no añadas funcionalidades por tu cuenta. 
- Cambios pequeños y enfocados; no reescribas lo que ya funciona. 
- Al terminar, resume qué has cambiado y cualquier decisión que deba revisar. 

## Memoria 
- Al empezar, lee `MEMORY.md` para conocer el estado del proyecto y las decisiones tomadas. 
- Al terminar una tarea, actualízalo: estado actual, decisiones importantes (con su porqué) y errores a evitar. 
- Mantenlo breve (máximo ~50 líneas): resume o elimina lo que ya no aporte. 
- Si algo se convierte en una regla permanente, propón moverlo a `AGENTS.md` en lugar de dejarlo en la memoria. 
- No guardes nunca datos sensibles (claves, tokens, datos personales). 


## Comandos 
- Tests: `node --test` 
 
## Reglas 
- Lee `docs/constitution.md` y la spec activa (`specs/NNN-*/`) antes de tocar código.


## Límites 
- ✅ Siempre: respetar las reglas de fechas y racha, mantener los textos en español. 
- ✅ Siempre: actualizar 'MEMORY.md' al terminar cada tarea.
- ⚠ Pregunta antes: crear archivos nuevos, cambiar el formato de los datos guardados. 
- 🚫 Nunca: añadir dependencias, frameworks o un paso de build. 
 
## Verificación 
- No hay tests automáticos. Después de cada cambio, verifica con el MCP de Chrome 
DevTools: abre `index.html`, prueba la funcionalidad, revisa la consola y comprueba la 
vista móvil.
- Comprobar que «Mejor racha» coincide con el tramo más largo y que una fecha futura no la aumenta.
- Probar editar (incluido cancelar) y borrar (aceptar y rechazar); las dos rachas deben recalcularse.
- Comprobar que «Esta semana» incluye lunes y domingo, ignora fechas futuras y se actualiza al editar o borrar.
- Comprobar que «Este mes» incluye el día 1 y el último del mes, cambia al pasar de mes e ignora fechas futuras.
- Revisar el diseño a 320–390 px y la navegación con teclado (foco visible).
- Para empezar de cero: DevTools → Application → Local Storage → borrar la clave `diario-de-estudio-sesiones`.

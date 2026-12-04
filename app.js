// Clave con la que guardamos las sesiones en el navegador.
const CLAVE = "diario-de-estudio-sesiones";

// Clave con la que guardamos el objetivo semanal en el navegador.
const CLAVE_OBJETIVO = "diario-de-estudio-objetivo";

// Iconos dibujados en SVG: así se ven igual en cualquier sistema y encajan
// con el estilo de cuaderno (los emoji cambian de forma según el dispositivo).
const ICONO_EDITAR = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
  <path d="M4 20h4L19.5 8.5a2.5 2.5 0 0 0-3.5-3.5L4.5 16.5 4 20Z"/>
  <path d="M14.5 6.5l3.5 3.5"/>
</svg>`;

const ICONO_BORRAR = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
  <path d="M4 7h16"/>
  <path d="M9.5 7V4.5h5V7"/>
  <path d="M6.5 7l.9 12.5h9.2L17.5 7"/>
  <path d="M10 11v5.5M14 11v5.5"/>
</svg>`;

// --- Mapa de calor: funciones puras (sin DOM ni localStorage) ---

// Devuelve las "cantidad" semanas (por defecto 10) de lunes a domingo sobre las
// que se dibuja el mapa de calor. La última semana puede estar parcial (hasta
// el dia de "hoy").
function semanasDelMapa(hoy, cantidad = 10) {
  const lunesActual = textoAFecha(hoy);
  lunesActual.setDate(lunesActual.getDate() - ((lunesActual.getDay() + 6) % 7));

  const semanas = [];

  for (let i = 0; i < cantidad; i++) {
    const lunes = new Date(lunesActual);
    lunes.setDate(lunesActual.getDate() - (7 * i));

    const dias = [];
    const cursor = new Date(lunes);
    for (let d = 0; d < 7; d++) {
      const fecha = fechaATexto(cursor);
      if (i > 0 || fecha <= hoy) {
        dias.push(fecha);
      }
      cursor.setDate(cursor.getDate() + 1);
    }

    semanas.push({ lunes: dias[0], dias });
  }

  return semanas;
}

// Suma los minutos de todas las sesiones por dia ("AAAA-MM-DD").
// Las fechas futuras se ignoran.
function minutosPorDia(sesiones, hoy) {
  const mapa = {};

  for (const sesion of sesiones) {
    if (typeof sesion.fecha !== "string" || sesion.fecha > hoy) {
      continue;
    }
    const minutos = Number(sesion.minutos);
    if (!Number.isFinite(minutos)) {
      continue;
    }
    mapa[sesion.fecha] = (mapa[sesion.fecha] || 0) + minutos;
  }

  return mapa;
}

// Intensidad del dia: 0 sin sesion, minima con menos de 15 min, proporcional
// en 15-180 min y saturada (1) a partir de 180 min.
function intensidad(minutos) {
  const valor = Number(minutos);
  if (!Number.isFinite(valor) || valor <= 0) {
    return 0;
  }
  const minima = 15;
  const maxima = 180;
  if (valor < minima) {
    return minima / maxima;
  }
  if (valor >= maxima) {
    return 1;
  }
  return valor / maxima;
}

// En Node (para los tests) exponemos las funciones puras. En el navegador no
// existe "module", asi que esto no hace nada.
if (typeof module !== "undefined") {
  module.exports = { semanasDelMapa, minutosPorDia, intensidad, textoAFecha, fechaATexto, lunesDeSemana, minutosSemanaActual, progresoSemanal, esSemanaNueva, objetivoValido };
}

  // --- Fechas (siempre en hora local) ---

  // Devuelve la fecha de hoy como texto "AAAA-MM-DD".
  function fechaDeHoy() {
    return fechaATexto(new Date());
  }

  // Convierte un objeto Date a texto "AAAA-MM-DD" usando su hora local.
  function fechaATexto(fecha) {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const dia = String(fecha.getDate()).padStart(2, "0");
    return `${anio}-${mes}-${dia}`;
  }

  // Convierte "AAAA-MM-DD" a un Date local. Usamos las 12:00 para evitar
  // problemas con los cambios de hora.
  function textoAFecha(texto) {
    const [anio, mes, dia] = texto.split("-").map(Number);
    return new Date(anio, mes - 1, dia, 12);
  }

  // Formatea "AAAA-MM-DD" como "26 nov 2026" en español.
  function formatearFecha(texto) {
    return new Intl.DateTimeFormat("es-ES", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(textoAFecha(texto));
  }

  // --- Progreso semanal: funciones puras (sin DOM ni localStorage) ---

  // Devuelve el lunes ("AAAA-MM-DD") de la semana natural (lunes a domingo)
  // que contiene a "hoy".
  function lunesDeSemana(hoy) {
    const fecha = textoAFecha(hoy);
    // getDay() devuelve domingo = 0; lo pasamos a lunes = 0.
    const lunes = new Date(
      fecha.getFullYear(),
      fecha.getMonth(),
      fecha.getDate() - ((fecha.getDay() + 6) % 7)
    );
    return fechaATexto(lunes);
  }

  // Suma los minutos de las sesiones de la semana actual (lunes a domingo) con
  // fecha <= "hoy". Excluye las futuras y las de otras semanas.
  function minutosSemanaActual(sesiones, hoy) {
    const lunes = lunesDeSemana(hoy);
    const domingoFecha = textoAFecha(lunes);
    domingoFecha.setDate(domingoFecha.getDate() + 6);
    const domingo = fechaATexto(domingoFecha);

    let total = 0;

    for (const sesion of sesiones) {
      if (
        typeof sesion.fecha !== "string" ||
        sesion.fecha < lunes ||
        sesion.fecha > domingo ||
        sesion.fecha > hoy
      ) {
        continue;
      }

      const minutos = Number(sesion.minutos);
      if (Number.isFinite(minutos)) {
        total += minutos;
      }
    }

    return total;
  }

  // Progreso hacia el objetivo de la semana actual: { semana, estudiado,
  // objetivo, restante, estado }.
  function progresoSemanal(sesiones, objetivo, hoy) {
    const lunes = lunesDeSemana(hoy);
    const estudiado = minutosSemanaActual(sesiones, hoy);

    if (!Number.isFinite(objetivo)) {
      return {
        semana: lunes,
        estudiado: 0,
        objetivo: 0,
        restante: 0,
        estado: "sin-objetivo",
      };
    }

    const restante = Math.max(0, objetivo - estudiado);
    let estado;
    if (estudiado > objetivo) {
      estado = "superado";
    } else if (estudiado === objetivo) {
      estado = "cumplido";
    } else {
      estado = "en-curso";
    }

    return { semana: lunes, estudiado, objetivo, restante, estado };
  }

  // ¿Hemos entrado en una semana natural distinta a la del último cálculo?
  // "semanaAnterior" es el lunes de esa semana. Sirve para reiniciar el
  // progreso al llegar un lunes nuevo (el objetivo no cambia).
  function esSemanaNueva(semanaAnterior, hoy) {
    if (!semanaAnterior) {
      return false;
    }
    return lunesDeSemana(hoy) !== semanaAnterior;
  }

  // ¿Es válido como objetivo semanal? Debe ser un número entero de al menos
  // 15 minutos (un objetivo menor no tendría sentido).
  function objetivoValido(valor) {
    return Number.isInteger(valor) && valor >= 15;
  }

if (typeof document !== "undefined") {
  const formulario = document.getElementById("form-sesion");
  const campoFecha = document.getElementById("fecha");
  const campoTema = document.getElementById("tema");
  const campoMinutos = document.getElementById("minutos");
  const mensajeError = document.getElementById("error");
  const rachaNumero = document.getElementById("racha");
  const rachaTexto = document.getElementById("racha-texto");
  const mejorRachaNumero = document.getElementById("mejor-racha");
  const minutosSemana = document.getElementById("minutos-semana");
  const minutosMes = document.getElementById("minutos-mes");
  const lista = document.getElementById("lista-sesiones");
  const vacio = document.getElementById("vacio");
  const tituloFormulario = document.getElementById("titulo-formulario");
  const botonGuardar = document.getElementById("boton-guardar");
  const botonCancelar = document.getElementById("boton-cancelar");
  const mapaCalor = document.getElementById("mapa-calor");
  const campoObjetivo = document.getElementById("objetivo");
  const mensajeObjetivo = document.getElementById("objetivo-progreso");

  let sesiones = cargarSesiones();

  // Objetivo semanal de estudio guardado (minutos); null si no hay ninguno.
  let objetivo = cargarObjetivo();

  // Lunes ("AAAA-MM-DD") de la semana del último progreso mostrado. Nos sirve
  // para detectar que ha empezado una semana natural nueva (reinicio semanal).
  let semanaDelProgreso = null;

  // Sesión que se está editando, o null si el formulario crea una nueva.
  let sesionEnEdicion = null;

  // --- Rachas ---

  // Conjunto de días ("AAAA-MM-DD") con al menos una sesión.
  // Ignoramos las fechas con formato incorrecto para que un dato
  // corrupto no rompa los cálculos.
  function obtenerDiasConSesion() {
    const dias = new Set();

    for (const sesion of sesiones) {
      if (typeof sesion.fecha === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sesion.fecha)) {
        dias.add(sesion.fecha);
      }
    }

    return dias;
  }

  function calcularRacha() {
    const diasConSesion = obtenerDiasConSesion();

    // Empezamos en hoy. Si hoy aún no hay sesión, empezamos en ayer:
    // la racha sigue viva hasta que termine el día.
    const cursor = textoAFecha(fechaDeHoy());
    if (!diasConSesion.has(fechaATexto(cursor))) {
      cursor.setDate(cursor.getDate() - 1);
    }

    let racha = 0;
    while (diasConSesion.has(fechaATexto(cursor))) {
      racha++;
      cursor.setDate(cursor.getDate() - 1);
    }

    return racha;
  }

  // Mejor racha: el máximo de días consecutivos con al menos una sesión.
  // Se calcula al vuelo y no se guarda, así nunca se desincroniza.
  function calcularMejorRacha() {
    const dias = [...obtenerDiasConSesion()].sort();
    const hoy = fechaDeHoy();

    let mejor = 0;
    let racha = 0;
    let diaAnterior = null;

    for (const dia of dias) {
      // Las fechas futuras todavía no cuentan.
      if (dia > hoy) {
        continue;
      }

      if (diaAnterior !== null && esDiaSiguiente(diaAnterior, dia)) {
        racha++;
      } else {
        racha = 1;
      }

      if (racha > mejor) {
        mejor = racha;
      }

      diaAnterior = dia;
    }

    return mejor;
  }

  // ¿El día "dia" es exactamente el siguiente a "diaAnterior"?
  // Sumamos un día con setDate para que funcione también con los
  // cambios de hora, en los que un día no dura 24 horas.
  function esDiaSiguiente(diaAnterior, dia) {
    const fecha = textoAFecha(diaAnterior);
    fecha.setDate(fecha.getDate() + 1);
    return fechaATexto(fecha) === dia;
  }

  // --- Total de la semana ---

  // Días (texto "AAAA-MM-DD") de la semana actual, de lunes a domingo.
  function diasDeEstaSemana() {
    const dias = new Set();
    const lunes = textoAFecha(fechaDeHoy());

    // getDay() devuelve domingo = 0. Lo pasamos a lunes = 0.
    lunes.setDate(lunes.getDate() - ((lunes.getDay() + 6) % 7));

    for (let i = 0; i < 7; i++) {
      dias.add(fechaATexto(lunes));
      lunes.setDate(lunes.getDate() + 1);
    }

    return dias;
  }

  function calcularMinutosSemana() {
    const dias = diasDeEstaSemana();
    const hoy = fechaDeHoy();

    let total = 0;

    for (const sesion of sesiones) {
      // Solo sesiones de esta semana y que ya hayan ocurrido.
      if (!dias.has(sesion.fecha) || sesion.fecha > hoy) {
        continue;
      }

      const minutos = Number(sesion.minutos);
      if (Number.isFinite(minutos)) {
        total += minutos;
      }
    }

    return total;
  }

  // Convierte minutos a un texto legible: "0 min", "45 min", "1 h" o "2 h 15 min".
  function formatearDuracion(total) {
    const horas = Math.floor(total / 60);
    const minutos = total % 60;

    if (horas === 0) {
      return `${minutos} min`;
    }

    if (minutos === 0) {
      return `${horas} h`;
    }

    return `${horas} h ${minutos} min`;
  }

  // --- Total del mes ---

  function calcularMinutosMes() {
    const hoy = fechaDeHoy();
    const mes = hoy.slice(0, 7); // "AAAA-MM"

    let total = 0;

    for (const sesion of sesiones) {
      if (typeof sesion.fecha !== "string" || sesion.fecha.slice(0, 7) !== mes) {
        continue;
      }

      // Mismo criterio que en la semana: el futuro todavía no cuenta.
      if (sesion.fecha > hoy) {
        continue;
      }

      const minutos = Number(sesion.minutos);
      if (Number.isFinite(minutos)) {
        total += minutos;
      }
    }

    return total;
  }

  // --- Almacenamiento ---

  function cargarSesiones() {
    const guardado = localStorage.getItem(CLAVE);
    if (!guardado) {
      return [];
    }

    try {
      const datos = JSON.parse(guardado);
      return Array.isArray(datos) ? datos : [];
    } catch (error) {
      return [];
    }
  }

  function guardarSesiones() {
    localStorage.setItem(CLAVE, JSON.stringify(sesiones));
  }

  // --- Objetivo semanal: almacenamiento ---

  // Guarda el objetivo semanal en minutos. Con null borra el objetivo guardado.
  function guardarObjetivo(objetivo) {
    if (objetivo === null) {
      localStorage.removeItem(CLAVE_OBJETIVO);
      return;
    }
    localStorage.setItem(CLAVE_OBJETIVO, String(objetivo));
  }

  // Carga el objetivo semanal guardado o null si no hay ninguno.
  function cargarObjetivo() {
    const guardado = localStorage.getItem(CLAVE_OBJETIVO);
    if (guardado === null) {
      return null;
    }
    const objetivo = Number(guardado);
    return objetivoValido(objetivo) ? objetivo : null;
  }

  // --- Dibujar la interfaz ---

  // Renderiza la zona del objetivo semanal: el campo guardado y el indicador
  // de progreso «estudiado / objetivo» con el estado correspondiente.
  function renderObjetivo() {
    const hoy = fechaDeHoy();
    const resultado = progresoSemanal(sesiones, objetivo, hoy);

    // Reinicio semanal (RF-5): al entrar en un lunes nuevo el progreso de la
    // semana vuelve a empezar, porque se calcula al vuelo solo con las sesiones
    // de la semana actual. El objetivo sigue vigente hasta que el usuario lo
    // cambie: aquí no se toca ni se guarda.
    semanaDelProgreso = resultado.semana;

    if (objetivo === null) {
      campoObjetivo.value = "";
      mensajeObjetivo.dataset.estado = "sin-objetivo";
      mensajeObjetivo.textContent = "Sin objetivo configurado. Añade tu meta semanal para empezar a ver el progreso.";
      return;
    }

    campoObjetivo.value = String(objetivo);
    mensajeObjetivo.dataset.estado = resultado.estado;

    if (resultado.estado === "cumplido") {
      mensajeObjetivo.textContent = `Objetivo cumplido: has estudiado ${resultado.estudiado} de ${resultado.objetivo} min`;
    } else if (resultado.estado === "superado") {
      mensajeObjetivo.textContent = `Objetivo superado: has estudiado ${resultado.estudiado} de ${resultado.objetivo} min`;
    } else {
      mensajeObjetivo.textContent = `Has estudiado ${resultado.estudiado} de ${resultado.objetivo} min`;
    }
  }

  function render() {
    renderMapa();

    const racha = calcularRacha();
    rachaNumero.textContent = racha;
    rachaTexto.textContent = racha === 1 ? "día seguido" : "días seguidos";
    mejorRachaNumero.textContent = calcularMejorRacha();
    minutosSemana.textContent = formatearDuracion(calcularMinutosSemana());
    minutosMes.textContent = formatearDuracion(calcularMinutosMes());

    renderObjetivo();

    // De la más reciente a la más antigua. Si dos sesiones son del mismo
    // día, primero la que se añadió más tarde.
    const ordenadas = [...sesiones].sort((a, b) => {
      if (a.fecha !== b.fecha) {
        return b.fecha.localeCompare(a.fecha);
      }
      return b.creadoEn - a.creadoEn;
    });

    lista.innerHTML = "";

    for (const sesion of ordenadas) {
      const item = document.createElement("li");
      item.className = "sesion";

      const info = document.createElement("div");
      info.className = "sesion-info";

      const tema = document.createElement("p");
      tema.className = "sesion-tema";
      tema.textContent = sesion.tema;

      const meta = document.createElement("p");
      meta.className = "sesion-meta";
      meta.textContent = formatearFecha(sesion.fecha);

      info.append(tema, meta);

      const minutos = document.createElement("span");
      minutos.className = "sesion-minutos";
      minutos.textContent = `${sesion.minutos} min`;

      // Botones para editar y borrar esta sesión concreta.
      const acciones = document.createElement("div");
      acciones.className = "sesion-acciones";

      const botonEditar = document.createElement("button");
      botonEditar.type = "button";
      botonEditar.className = "boton-icono boton-editar";
      botonEditar.innerHTML = ICONO_EDITAR;
      botonEditar.title = "Editar sesión";
      botonEditar.setAttribute("aria-label", `Editar la sesión de ${sesion.tema}`);
      botonEditar.addEventListener("click", () => entrarEnEdicion(sesion));

      const botonBorrar = document.createElement("button");
      botonBorrar.type = "button";
      botonBorrar.className = "boton-icono boton-borrar";
      botonBorrar.innerHTML = ICONO_BORRAR;
      botonBorrar.title = "Borrar sesión";
      botonBorrar.setAttribute("aria-label", `Borrar la sesión de ${sesion.tema}`);
      botonBorrar.addEventListener("click", () => borrarSesion(sesion));

      acciones.append(botonEditar, botonBorrar);

      item.append(info, minutos, acciones);
      lista.append(item);
    }

    vacio.hidden = ordenadas.length > 0;
  }

  function renderMapa() {
    const contenedor = document.getElementById("mapa-calor");
    const tooltip = document.getElementById("mapa-tooltip");

    if (!contenedor) {
      return;
    }

    contenedor.innerHTML = "";
    tooltip.innerHTML = "";

    const hoy = fechaDeHoy();
    const mapa = minutosPorDia(sesiones, hoy);
    const semanas = semanasDelMapa(hoy, 10);

    for (const semana of semanas) {
      const fila = document.createElement("div");
      fila.className = "semana-mapa";

      const etiqueta = document.createElement("div");
      etiqueta.className = "semana-eticapa";
      etiqueta.textContent = semana.lunes;

      const celdas = document.createElement("div");
      celdas.className = "celdas-semana";

      for (const dia of semana.dias) {
        const celda = document.createElement("div");
        celda.className = "celda-mapa";
        celda.dataset.fecha = dia;

        const nivel = intensidad(mapa[dia] || 0);

        if (nivel > 0) {
          celda.classList.add("llena");
          celda.style.opacity = String(nivel);
        }

        celdas.append(celda);
      }

      fila.append(etiqueta, celdas);
      contenedor.append(fila);
    }

    tooltip.hidden = true;
  }

  function abrirAltaEnFecha(fecha) {
    sesionEnEdicion = null;

    campoFecha.value = fecha;
    campoTema.value = "";
    campoMinutos.value = "";
    mensajeError.hidden = true;
    document.getElementById("mapa-tooltip").hidden = true;

    tituloFormulario.textContent = "Nueva sesión";
    botonGuardar.textContent = "Añadir sesión";
    botonCancelar.hidden = true;

    formulario.scrollIntoView({ behavior: "smooth", block: "center" });
    campoTema.focus();
  }

  function mostrarTooltip(fecha) {
    const tooltip = document.getElementById("mapa-tooltip");
    const delDia = sesiones
      .filter((s) => s.fecha === fecha)
      .sort((a, b) => b.creadoEn - a.creadoEn);

    if (delDia.length === 0) {
      tooltip.hidden = true;
      return;
    }

    const total = delDia.reduce((suma, s) => suma + Number(s.minutos), 0);

    tooltip.innerHTML = "";
    const tiempo = document.createElement("p");
    tiempo.className = "mapa-tooltip-tiempo";
    tiempo.textContent = `${formatearDuracion(total)} de estudio`;

    const lista = document.createElement("ul");
    lista.className = "lista";

    for (const s of delDia) {
      const item = document.createElement("li");
      item.textContent = `${s.tema} · ${formatearFecha(s.fecha)} · ${s.minutos} min`;
      lista.append(item);
    }

    tooltip.append(tiempo, lista);
    tooltip.hidden = false;
  }

  // --- Editar y borrar sesiones ---

  function entrarEnEdicion(sesion) {
    sesionEnEdicion = sesion;

    campoFecha.value = sesion.fecha;
    campoTema.value = sesion.tema;
    campoMinutos.value = sesion.minutos;
    mensajeError.hidden = true;

    tituloFormulario.textContent = "Editar sesión";
    botonGuardar.textContent = "Guardar cambios";
    botonCancelar.hidden = false;

    formulario.scrollIntoView({ behavior: "smooth", block: "center" });
    campoTema.focus();
  }

  // Vuelve al modo "nueva sesión" y limpia el formulario.
  function salirDeEdicion() {
    sesionEnEdicion = null;

    formulario.reset();
    campoFecha.value = fechaDeHoy();
    mensajeError.hidden = true;

    tituloFormulario.textContent = "Nueva sesión";
    botonGuardar.textContent = "Añadir sesión";
    botonCancelar.hidden = true;
  }

  function borrarSesion(sesion) {
    const pregunta = `¿Borrar la sesión «${sesion.tema}» del ${formatearFecha(sesion.fecha)}?`;
    if (!confirm(pregunta)) {
      return;
    }

    // Si estábamos editando justo esa sesión, salimos del modo edición.
    if (sesionEnEdicion === sesion) {
      salirDeEdicion();
    }

    // Quitamos exactamente esa sesión (misma referencia de objeto).
    sesiones = sesiones.filter((s) => s !== sesion);
    guardarSesiones();
    render();
  }

  // --- Formulario ---

  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();

    const fecha = campoFecha.value;
    const tema = campoTema.value.trim();
    const minutos = Number(campoMinutos.value);

    if (!fecha || !tema || !Number.isFinite(minutos) || minutos <= 0) {
      mensajeError.textContent = "Rellena la fecha, el tema y unos minutos mayores que 0.";
      mensajeError.hidden = false;
      return;
    }

    mensajeError.hidden = true;

    if (sesionEnEdicion) {
      // Actualizamos la sesión existente (conservamos su creadoEn).
      sesionEnEdicion.fecha = fecha;
      sesionEnEdicion.tema = tema;
      sesionEnEdicion.minutos = minutos;
    } else {
      sesiones.push({
        fecha,
        tema,
        minutos,
        creadoEn: Date.now(),
      });
    }

    guardarSesiones();
    render();
    salirDeEdicion();
    campoTema.focus();
  });

  botonCancelar.addEventListener("click", salirDeEdicion);

  // --- Objetivo semanal ---

  // Al salir del campo guardamos el objetivo (o null si está vacío o no es un
  // número válido) y refrescamos el indicador de progreso.
  // Al salir del campo guardamos el objetivo (o null si está vacío o no llega
  // al mínimo de 15 minutos) y refrescamos el indicador de progreso.
  campoObjetivo.addEventListener("change", () => {
    const valor = Number(campoObjetivo.value);
    objetivo = objetivoValido(valor) ? valor : null;
    guardarObjetivo(objetivo);
    renderObjetivo();
  });

  mapaCalor.addEventListener("click", (evento) => {
    const celda = evento.target.closest("[data-fecha]");
    if (!celda) {
      return;
    }

    const fecha = celda.getAttribute("data-fecha");

    // Si estamos editando, el clic sobre el mapa no debe interferir.
    if (sesionEnEdicion) {
      return;
    }

    const mapa = minutosPorDia(sesiones, fechaDeHoy());
    const minutos = mapa[fecha] || 0;

    if (minutos > 0) {
      mostrarTooltip(fecha);
    } else {
      abrirAltaEnFecha(fecha);
    }
  });

  // --- Reinicio semanal (RF-5) ---

  // La página puede quedarse abierta de un domingo a un lunes. Al volver a
  // ella comprobamos si ha empezado una semana nueva y, si es así, volvemos a
  // pintar: el progreso arranca de 0 y el objetivo sigue vigente.
  function refrescarSiCambiaLaSemana() {
    if (esSemanaNueva(semanaDelProgreso, fechaDeHoy())) {
      render();
    }
  }

  window.addEventListener("focus", refrescarSiCambiaLaSemana);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      refrescarSiCambiaLaSemana();
    }
  });

  // --- Arranque ---

  campoFecha.value = fechaDeHoy();
  render();

}


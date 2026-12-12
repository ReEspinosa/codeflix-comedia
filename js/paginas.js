/**
 * Código de cada página. Cada función conecta la lógica (logica.js)
 * con el HTML de su página y se llama desde la etiqueta <body data-pagina>.
 */

const CLAVE_RECOMENDACIONES = "codeflix-comedia-recomendaciones";
const CLAVE_ULTIMA_AZAR = "codeflix-comedia-ultima-azar";

/** Lee de localStorage sin romper la página si el navegador lo bloquea. */
function leerGuardado(clave, porDefecto) {
  try {
    return JSON.parse(localStorage.getItem(clave)) ?? porDefecto;
  } catch {
    return porDefecto;
  }
}

function guardar(clave, valor) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
    return true;
  } catch {
    return false;
  }
}

/** Conecta todos los botones «Comedia al azar» de la página. */
function activarBotonesAzar() {
  document.querySelectorAll("[data-azar]").forEach((boton) => {
    boton.addEventListener("click", () => {
      const anterior = leerGuardado(CLAVE_ULTIMA_AZAR, "");
      const elegida = peliculaAlAzar(PELICULAS, anterior);
      guardar(CLAVE_ULTIMA_AZAR, elegida.id);
      location.href = `pelicula.html?id=${encodeURIComponent(elegida.id)}`;
    });
  });
}

/* ---------- Inicio ---------- */
function iniciarInicio() {
  const destacada = ordenar(PELICULAS, "calificacion-desc")[0];
  document.getElementById("destacada").innerHTML = `
    ${crearPoster(destacada, "poster-grande")}
    <div class="destacada-texto">
      <p class="etiqueta">La favorita del equipo</p>
      <h2>${escaparHTML(destacada.titulo)}</h2>
      <p class="meta">${destacada.anio} · ${escaparHTML(destacada.director)} · ${formatearDuracion(destacada.duracion)}</p>
      <p>${escaparHTML(destacada.sinopsis)}</p>
      <a class="boton" href="pelicula.html?id=${destacada.id}">Ver ficha</a>
    </div>`;

  const top = ordenar(PELICULAS, "calificacion-desc").slice(1, 5);
  document.getElementById("top").innerHTML = top.map(crearTarjeta).join("");
  document.getElementById("total-peliculas").textContent = PELICULAS.length;
  document.getElementById("total-subgeneros").textContent = subgeneros(PELICULAS).length;
  activarBotonesAzar();
}

/* ---------- Catálogo ---------- */
function iniciarCatalogo() {
  const formulario = document.getElementById("filtros");
  const selectSubgenero = document.getElementById("subgenero");
  const selectDecada = document.getElementById("decada");
  const resultados = document.getElementById("resultados");
  const contador = document.getElementById("contador");

  selectSubgenero.insertAdjacentHTML(
    "beforeend",
    subgeneros(PELICULAS).map((s) => `<option value="${s}">${s}</option>`).join("")
  );
  selectDecada.insertAdjacentHTML(
    "beforeend",
    decadas(PELICULAS).map((d) => `<option value="${d}">Años ${String(d).slice(2)}</option>`).join("")
  );

  function mostrar() {
    const consulta = Object.fromEntries(new FormData(formulario));
    const lista = consultarCatalogo(PELICULAS, consulta);
    contador.textContent = `${lista.length} de ${PELICULAS.length} comedias`;
    resultados.innerHTML =
      lista.length > 0
        ? lista.map(crearTarjeta).join("")
        : `<p class="vacio">No encontramos esa comedia. Prueba con otro título o limpia los filtros.</p>`;
  }

  formulario.addEventListener("input", mostrar);
  formulario.addEventListener("submit", (e) => e.preventDefault());
  formulario.addEventListener("reset", () => setTimeout(mostrar, 0));
  mostrar();
  activarBotonesAzar();
}

/* ---------- Ficha de detalle ---------- */
function iniciarDetalle() {
  const id = new URLSearchParams(location.search).get("id");
  const pelicula = buscarPorId(PELICULAS, id);
  const contenedor = document.getElementById("detalle");

  if (!pelicula) {
    document.title = "Película no encontrada · CodeFlix Comedia";
    contenedor.innerHTML = `<div class="no-encontrada">
      <p class="poster-emoji" aria-hidden="true">🤷</p>
      <h1>Película no encontrada</h1>
      <p>Esa comedia no está en nuestro catálogo (todavía).</p>
      <a class="boton" href="catalogo.html">Volver al catálogo</a>
    </div>`;
    return;
  }

  document.title = `${pelicula.titulo} · CodeFlix Comedia`;
  contenedor.innerHTML = `
    ${crearPoster(pelicula, "poster-grande")}
    <div class="detalle-texto">
      <p class="etiqueta">${escaparHTML(pelicula.subgenero)}</p>
      <h1>${escaparHTML(pelicula.titulo)}</h1>
      <p class="calificacion grande" aria-label="Calificación CodeFlix ${pelicula.calificacion} de 10">★ ${pelicula.calificacion.toFixed(1)} <span>/ 10</span></p>
      <p class="sinopsis">${escaparHTML(pelicula.sinopsis)}</p>
      <dl class="datos">
        <div><dt>Año</dt><dd>${pelicula.anio}</dd></div>
        <div><dt>Duración</dt><dd>${formatearDuracion(pelicula.duracion)}</dd></div>
        <div><dt>Clasificación</dt><dd>${pelicula.clasificacion}</dd></div>
        <div><dt>Dirección</dt><dd>${escaparHTML(pelicula.director)}</dd></div>
        <div class="ancho"><dt>Reparto</dt><dd>${pelicula.reparto.map(escaparHTML).join(", ")}</dd></div>
      </dl>
      <div class="acciones">
        <a class="boton" href="catalogo.html">← Catálogo</a>
        <button class="boton boton-claro" data-azar>Otra comedia al azar</button>
      </div>
    </div>`;
  guardar(CLAVE_ULTIMA_AZAR, pelicula.id);
  activarBotonesAzar();
}

/* ---------- Recomendar ---------- */
function iniciarRecomendar() {
  const formulario = document.getElementById("form-recomendar");
  const confirmacion = document.getElementById("confirmacion");
  const lista = document.getElementById("lista-recomendaciones");

  function pintarLista() {
    const recomendaciones = leerGuardado(CLAVE_RECOMENDACIONES, []);
    lista.innerHTML =
      recomendaciones.length === 0
        ? `<li class="vacio">Aún no hay recomendaciones. ¡Sé la primera persona!</li>`
        : recomendaciones
            .map(
              (r) => `<li><strong>${escaparHTML(r.titulo)}</strong>
                <span>recomendada por ${escaparHTML(r.nombre)}</span>
                <p>${escaparHTML(r.motivo)}</p></li>`
            )
            .join("");
  }

  function mostrarErrores(errores) {
    formulario.querySelectorAll("[data-error]").forEach((p) => {
      const campo = p.dataset.error;
      const input = formulario.elements[campo];
      p.textContent = errores[campo] ?? "";
      input.setAttribute("aria-invalid", errores[campo] ? "true" : "false");
    });
  }

  formulario.addEventListener("submit", (e) => {
    e.preventDefault();
    const datos = Object.fromEntries(new FormData(formulario));
    const errores = validarRecomendacion(datos);
    mostrarErrores(errores);
    confirmacion.hidden = true;

    if (Object.keys(errores).length > 0) {
      formulario.querySelector('[aria-invalid="true"]').focus();
      return;
    }

    const recomendaciones = leerGuardado(CLAVE_RECOMENDACIONES, []);
    const nueva = { nombre: datos.nombre.trim(), titulo: datos.titulo.trim(), motivo: datos.motivo.trim(), fecha: new Date().toISOString() };
    guardar(CLAVE_RECOMENDACIONES, [nueva, ...recomendaciones]);
    formulario.reset();
    confirmacion.textContent = `¡Gracias, ${nueva.nombre}! Recibimos tu recomendación de «${nueva.titulo}».`;
    confirmacion.hidden = false;
    pintarLista();
  });

  pintarLista();
}

/* ---------- Arranque ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const pagina = document.body.dataset.pagina;
  montarMarco(pagina);
  const iniciar = { inicio: iniciarInicio, catalogo: iniciarCatalogo, detalle: iniciarDetalle, recomendar: iniciarRecomendar }[pagina];
  if (iniciar) iniciar();
});

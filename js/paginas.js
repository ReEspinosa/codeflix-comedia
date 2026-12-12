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
  const ranking = ordenar(PELICULAS, "calificacion-desc");
  const destacadas = ranking.slice(0, 4);
  const portada = document.getElementById("portada");
  let actual = 0;

  function pintarPortada() {
    const p = destacadas[actual];
    portada.setAttribute("style", coloresDe(p));
    portada.innerHTML = `
      <div class="portada-arte" aria-hidden="true"><span>${escaparHTML(p.titulo)}</span></div>
      <div class="portada-texto">
        <p class="chip">${actual === 0 ? "La favorita del equipo" : "Top " + (actual + 1) + " del equipo"}</p>
        <h1>${escaparHTML(p.titulo)}</h1>
        <p class="meta"><span class="calificacion">${icono("estrella", "icono-mini")} ${p.calificacion.toFixed(1)}</span>
          <span>${p.anio}</span><span>${formatearDuracion(p.duracion)}</span><span class="clasif">${p.clasificacion}</span><span>${escaparHTML(p.subgenero)}</span></p>
        <p class="sinopsis">${escaparHTML(p.sinopsis)}</p>
        <div class="acciones">
          <a class="boton boton-sol" href="pelicula.html?id=${p.id}">${icono("play")} Ver ficha</a>
          <button class="boton boton-vidrio" data-azar>${icono("dado")} Comedia al azar</button>
        </div>
      </div>
      <div class="portada-miniaturas" role="group" aria-label="Elegir destacada">
        ${destacadas.map((d, i) => `<button class="miniatura${i === actual ? " activa" : ""}" data-indice="${i}" aria-label="Destacar ${escaparHTML(d.titulo)}" aria-pressed="${i === actual}">${crearPoster(d, "poster-mini")}</button>`).join("")}
      </div>`;
    portada.querySelectorAll(".miniatura").forEach((b) =>
      b.addEventListener("click", () => {
        actual = Number(b.dataset.indice);
        pintarPortada();
      })
    );
    activarBotonesAzar();
  }
  pintarPortada();

  const filas = [
    crearFila("Las mejor calificadas", ranking, "catalogo.html"),
    crearFila("Del 2000 para acá", ordenar(PELICULAS.filter((p) => p.anio >= 2000), "anio-desc")),
    crearFila("Clásicos de antes del 2000", ordenar(PELICULAS.filter((p) => p.anio < 2000), "anio-asc")),
  ];
  document.getElementById("filas").innerHTML = filas.join("");
  activarFilas();
}

/* ---------- Catálogo ---------- */
function iniciarCatalogo() {
  const formulario = document.getElementById("filtros");
  const chips = document.getElementById("chips");
  const selectDecada = document.getElementById("decada");
  const resultados = document.getElementById("resultados");
  const contador = document.getElementById("contador");

  chips.innerHTML = ["", ...subgeneros(PELICULAS)]
    .map((s) => `<label class="chip-filtro"><input type="radio" name="subgenero" value="${s}"${s === "" ? " checked" : ""}><span>${s || "Todas"}</span></label>`)
    .join("");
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
        : `<p class="vacio vidrio">No encontramos esa comedia. Prueba con otro título o limpia los filtros.</p>`;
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
    contenedor.innerHTML = `<div class="no-encontrada vidrio">
      <p class="grande">404</p>
      <h1>Película no encontrada</h1>
      <p>Esa comedia no está en nuestro catálogo (todavía).</p>
      <a class="boton boton-sol" href="catalogo.html">Volver al catálogo</a>
    </div>`;
    return;
  }

  document.title = `${pelicula.titulo} · CodeFlix Comedia`;
  contenedor.setAttribute("style", coloresDe(pelicula));
  contenedor.innerHTML = `
    <div class="detalle-fondo" aria-hidden="true"></div>
    ${crearPoster(pelicula, "poster-grande")}
    <div class="detalle-texto vidrio">
      <p class="chip">${escaparHTML(pelicula.subgenero)}</p>
      <h1>${escaparHTML(pelicula.titulo)}</h1>
      <p class="meta"><span class="calificacion">${icono("estrella", "icono-mini")} ${pelicula.calificacion.toFixed(1)} / 10</span>
        <span>${pelicula.anio}</span><span>${formatearDuracion(pelicula.duracion)}</span><span class="clasif">${pelicula.clasificacion}</span></p>
      <p class="sinopsis">${escaparHTML(pelicula.sinopsis)}</p>
      <dl class="datos">
        <div><dt>Dirección</dt><dd>${escaparHTML(pelicula.director)}</dd></div>
        <div><dt>Reparto</dt><dd>${pelicula.reparto.map(escaparHTML).join(", ")}</dd></div>
      </dl>
      <div class="acciones">
        <a class="boton boton-vidrio" href="catalogo.html">${icono("flecha")} Catálogo</a>
        <button class="boton boton-sol" data-azar>${icono("dado")} Otra al azar</button>
      </div>
    </div>`;

  const parecidas = PELICULAS.filter((p) => p.subgenero === pelicula.subgenero && p.id !== pelicula.id);
  const otras = parecidas.length > 0 ? parecidas : ordenar(PELICULAS, "calificacion-desc").filter((p) => p.id !== pelicula.id).slice(0, 6);
  document.getElementById("relacionadas").innerHTML = crearFila(parecidas.length > 0 ? "Más comedia " + pelicula.subgenero.toLowerCase() : "También te puede gustar", otras);
  activarFilas();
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

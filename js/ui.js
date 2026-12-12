/**
 * Piezas de interfaz que comparten todas las páginas:
 * encabezado, pie, póster y tarjeta de película.
 */

const PAGINAS = [
  { id: "inicio", texto: "Inicio", url: "index.html" },
  { id: "catalogo", texto: "Catálogo", url: "catalogo.html" },
  { id: "recomendar", texto: "Recomendar", url: "recomendar.html" },
];

/** Evita que un texto escrito por el usuario se interprete como HTML. */
function escaparHTML(texto) {
  return String(texto).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

/** Pone el encabezado y el pie en la página, marcando la sección activa. */
function montarMarco(paginaActiva) {
  const enlaces = PAGINAS.map(
    (p) => `<a href="${p.url}"${p.id === paginaActiva ? ' aria-current="page"' : ""}>${p.texto}</a>`
  ).join("");

  document.body.insertAdjacentHTML(
    "afterbegin",
    `<a class="saltar" href="#contenido">Saltar al contenido</a>
    <header class="encabezado">
      <a class="marca" href="index.html" aria-label="CodeFlix Comedia, inicio">
        <span class="marca-logo" aria-hidden="true">CF</span>
        <span class="marca-texto">CodeFlix <strong>Comedia</strong></span>
      </a>
      <button class="menu-boton" aria-expanded="false" aria-controls="menu">
        <span class="sr">Abrir menú</span><span aria-hidden="true">☰</span>
      </button>
      <nav id="menu" class="menu" aria-label="Principal">${enlaces}</nav>
    </header>`
  );

  document.body.insertAdjacentHTML(
    "beforeend",
    `<footer class="pie">
      <p><strong>CodeFlix Comedia</strong> es parte de <strong>CodeFlix</strong>, la compañía de cine por género
      del curso de Ingeniería de Software · Facultad de Ciencias, UNAM.</p>
      <p class="pie-equipo">Equipo Comedia · 2026</p>
    </footer>`
  );

  const boton = document.querySelector(".menu-boton");
  const menu = document.getElementById("menu");
  boton.addEventListener("click", () => {
    const abierto = menu.classList.toggle("abierto");
    boton.setAttribute("aria-expanded", String(abierto));
  });
}

/** Póster ilustrado: el emoji de la película sobre fondo amarillo. */
function crearPoster(pelicula, clase = "") {
  return `<div class="poster ${clase}" role="img" aria-label="Póster de ${escaparHTML(pelicula.titulo)}">
    <span class="poster-emoji" aria-hidden="true">${pelicula.emoji}</span>
    <span class="poster-titulo" aria-hidden="true">${escaparHTML(pelicula.titulo)}</span>
  </div>`;
}

/** Tarjeta del catálogo con póster, título, año y calificación. */
function crearTarjeta(pelicula) {
  return `<article class="tarjeta">
    <a href="pelicula.html?id=${encodeURIComponent(pelicula.id)}">
      ${crearPoster(pelicula)}
      <div class="tarjeta-info">
        <h3>${escaparHTML(pelicula.titulo)}</h3>
        <p><span>${pelicula.anio}</span> · <span>${escaparHTML(pelicula.subgenero)}</span></p>
        <p class="calificacion" aria-label="Calificación CodeFlix ${pelicula.calificacion} de 10">★ ${pelicula.calificacion.toFixed(1)}</p>
      </div>
    </a>
  </article>`;
}

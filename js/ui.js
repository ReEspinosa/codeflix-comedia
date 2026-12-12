/**
 * Piezas de interfaz que comparten todas las páginas:
 * barra de navegación, pie, íconos, póster y tarjeta de película.
 */

const PAGINAS = [
  { id: "inicio", texto: "Inicio", url: "index.html" },
  { id: "catalogo", texto: "Catálogo", url: "catalogo.html" },
  { id: "recomendar", texto: "Recomendar", url: "recomendar.html" },
];

/** Íconos SVG de línea, sin depender de emojis ni librerías. */
const ICONOS = {
  play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
  dado: '<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1.3" fill="currentColor"/><circle cx="15" cy="15" r="1.3" fill="currentColor"/><circle cx="15" cy="9" r="1.3" fill="currentColor"/><circle cx="9" cy="15" r="1.3" fill="currentColor"/>',
  buscar: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  estrella: '<path d="M12 3.8l2.5 5.2 5.7.8-4.1 4 1 5.6L12 16.8l-5.1 2.6 1-5.6-4.1-4 5.7-.8z" fill="currentColor" stroke="none"/>',
  flecha: '<path d="M15 5l-7 7 7 7"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
};

function icono(nombre, clase = "icono") {
  return `<svg class="${clase}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONOS[nombre]}</svg>`;
}

/** Evita que un texto escrito por el usuario se interprete como HTML. */
function escaparHTML(texto) {
  return String(texto).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

/** Pone la barra de navegación y el pie, marcando la sección activa. */
function montarMarco(paginaActiva) {
  const enlaces = PAGINAS.map(
    (p) => `<a href="${p.url}"${p.id === paginaActiva ? ' aria-current="page"' : ""}>${p.texto}</a>`
  ).join("");

  document.body.insertAdjacentHTML(
    "afterbegin",
    `<a class="saltar" href="#contenido">Saltar al contenido</a>
    <div class="fondo" aria-hidden="true"><span></span><span></span><span></span></div>
    <header class="barra vidrio">
      <a class="marca" href="index.html" aria-label="CodeFlix Comedia, inicio">
        <span class="marca-codeflix">CODEFLIX</span><span class="marca-genero">Comedia</span>
      </a>
      <nav id="menu" class="menu" aria-label="Principal">${enlaces}</nav>
      <a class="boton-redondo" href="catalogo.html" aria-label="Buscar en el catálogo">${icono("buscar")}</a>
      <button class="boton-redondo menu-boton" aria-expanded="false" aria-controls="menu" aria-label="Abrir menú">${icono("menu")}</button>
    </header>`
  );

  document.body.insertAdjacentHTML(
    "beforeend",
    `<footer class="pie vidrio">
      <span class="marca-codeflix">CODEFLIX</span>
      <p><strong>CodeFlix Comedia</strong> es parte de <strong>CodeFlix</strong>, la compañía de cine por género
      del curso de Ingeniería de Software · Facultad de Ciencias, UNAM · Equipo Comedia · 2026</p>
    </footer>`
  );

  const boton = document.querySelector(".menu-boton");
  const menu = document.getElementById("menu");
  boton.addEventListener("click", () => {
    const abierto = menu.classList.toggle("abierto");
    boton.setAttribute("aria-expanded", String(abierto));
  });
}

/** Estilo en línea con los dos colores de la película. */
function coloresDe(pelicula) {
  const [c1, c2] = pelicula.colores;
  return `--c1:${c1};--c2:${c2}`;
}

/** Póster tipográfico: título grande sobre los colores de la película. */
function crearPoster(pelicula, clase = "") {
  return `<div class="poster ${clase}" style="${coloresDe(pelicula)}" role="img" aria-label="Póster de ${escaparHTML(pelicula.titulo)}">
    <span class="poster-letra" aria-hidden="true">${escaparHTML(pelicula.titulo.replace(/[¿?¡!]/g, "").charAt(0))}</span>
    <span class="poster-sello" aria-hidden="true">C</span>
    <span class="poster-titulo" aria-hidden="true">${escaparHTML(pelicula.titulo)}</span>
    <span class="poster-anio" aria-hidden="true">${pelicula.anio}</span>
  </div>`;
}

/** Tarjeta con póster e información en vidrio. */
function crearTarjeta(pelicula) {
  return `<article class="tarjeta">
    <a href="pelicula.html?id=${encodeURIComponent(pelicula.id)}">
      ${crearPoster(pelicula)}
      <div class="tarjeta-info">
        <h3>${escaparHTML(pelicula.titulo)}</h3>
        <p><span class="calificacion" aria-label="Calificación CodeFlix ${pelicula.calificacion} de 10">${icono("estrella", "icono-mini")} ${pelicula.calificacion.toFixed(1)}</span>
        <span>${pelicula.anio}</span><span>${escaparHTML(pelicula.subgenero)}</span></p>
      </div>
    </a>
  </article>`;
}

/** Fila horizontal estilo streaming, con flechas. */
function crearFila(titulo, peliculas, enlace = "") {
  const id = "fila-" + normalizar(titulo).replace(/\s+/g, "-");
  return `<section class="fila" aria-labelledby="${id}">
    <div class="fila-encabezado">
      <h2 id="${id}">${escaparHTML(titulo)}</h2>
      ${enlace ? `<a href="${enlace}">Ver todo</a>` : ""}
      <div class="fila-flechas">
        <button class="boton-redondo" data-desplazar="-1" aria-label="Anteriores">${icono("flecha")}</button>
        <button class="boton-redondo" data-desplazar="1" aria-label="Siguientes">${icono("flecha", "icono girado")}</button>
      </div>
    </div>
    <div class="carrusel">${peliculas.map(crearTarjeta).join("")}</div>
  </section>`;
}

/** Hace que las flechas de cada fila muevan su carrusel. */
function activarFilas(raiz = document) {
  raiz.querySelectorAll("[data-desplazar]").forEach((boton) => {
    boton.addEventListener("click", () => {
      const carrusel = boton.closest(".fila").querySelector(".carrusel");
      carrusel.scrollBy({ left: Number(boton.dataset.desplazar) * carrusel.clientWidth * 0.8, behavior: "smooth" });
    });
  });
}

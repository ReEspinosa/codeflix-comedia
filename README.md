# CodeFlix Comedia

Sitio web de la división de **comedia** de CodeFlix, la compañía ficticia del curso de Ingeniería de Software (Facultad de Ciencias, UNAM). Equipo Comedia · color amarillo.

## Funcionalidades

- Página principal responsive con la comedia favorita del equipo y las mejor calificadas.
- Catálogo de 12 comedias.
- Ficha de detalle de cada película (`pelicula.html?id=...`).
- Búsqueda por título o director, filtros por subgénero y década, y orden por año, calificación o título.
- Formulario de recomendaciones con validación; las recomendaciones se guardan en el navegador.
- Botón «Comedia al azar».

## Cómo abrirlo

No necesita instalar nada: abre `index.html` en el navegador. También se puede publicar tal cual en GitHub Pages (Settings → Pages → rama `main`, carpeta raíz).

## Estructura

```
index.html          Inicio
catalogo.html       Catálogo con búsqueda, filtros y orden
pelicula.html       Ficha de detalle
recomendar.html     Formulario de recomendaciones
css/estilos.css     Estilos (color del equipo: amarillo #FFC93C)
js/datos.js         Datos de las películas
js/logica.js        Lógica pura: buscar, filtrar, ordenar, validar (se prueba con Node)
js/ui.js            Piezas de interfaz compartidas: encabezado, pie, póster, tarjeta
js/paginas.js       Conecta la lógica con el HTML de cada página
tests/              Pruebas unitarias
```

## Pruebas

Con Node 18 o más reciente:

```
node --test
```

Corre 16 pruebas unitarias de `js/logica.js` (búsqueda, filtros, orden, validación del formulario, película al azar).

## Flujo de trabajo

- `main` siempre funciona y es la que se publica.
- Una rama por historia de usuario: `feature/hu-05-ficha-detalle`.
- Commits claros: `feat:`, `fix:`, `test:`, `docs:`.
- Todo entra por Pull Request revisado por otra persona del equipo.

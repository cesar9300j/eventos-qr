// ========================================
// reporte-categoria.js — Carga y pinta el reporte H10.4
// ========================================
// Hace fetch al endpoint /api/events/report/by-category y pinta una tabla
// con las categorías, la cantidad de eventos y la cantidad de tickets.
// Maneja 3 estados: cargando (inicial del HTML), éxito (tabla) y error.

// URL del endpoint. La API corre en el puerto 3000 (ver .env: PORT=3000).
// Usamos la URL absoluta porque esta página se abre como file:// y
// no pasa por el proxy de Vite (/api -> localhost:3000).
const API_URL = "http://localhost:3000/api/events/report/by-category";

// Referencia al contenedor donde se pinta el reporte (id del HTML).
const container = document.querySelector("#report-container");

// --- FUNCIÓN QUE CREA LA TABLA A PARTIR DE LAS FILAS ---
// Recibe un array de objetos { categoria, eventos, tickets } y devuelve el HTML.
function renderTable(rows) {
  // Si el array está vacío, mostramos un mensaje en vez de una tabla sin filas.
  if (rows.length === 0) {
    container.innerHTML = `<p class="report-status">No hay categorías con datos.</p>`;
    return;
  }

  // Construimos el HTML de la tabla como string.
  // - <thead>: encabezado con los nombres de las columnas.
  // - <tbody>: una fila <tr> por cada objeto del array.
  // - rows.map(...).join("") concatena todas las filas en un solo string.
  // - r.eventos / r.tickets van en celdas con class="num" (alineación derecha).
  const html = `
    <table class="report-table">
      <thead>
        <tr>
          <th>Categoría</th>
          <th>Eventos</th>
          <th>Tickets</th>
        </tr>
      </thead>
      <tbody>
        ${rows.map((r) => `
          <tr>
            <td>${r.categoria}</td>
            <td class="num">${r.eventos}</td>
            <td class="num">${r.tickets}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;

  // Insertamos la tabla en el contenedor (reemplaza el "Cargando reporte...").
  container.innerHTML = html;
}

// --- FUNCIÓN PRINCIPAL: FETCH + MANEJO DE ESTADOS ---
async function loadReport() {
  try {
    // Hacemos la petición GET al endpoint.
    // fetch devuelve una Promise<Response>.
    const response = await fetch(API_URL);

    // response.ok = true si el status HTTP es 2xx (200-299).
    // Si no, lanzamos error para caer en el catch.
    if (!response.ok) {
      throw new Error(`La API respondió con status ${response.status}`);
    }

    // Parseamos el cuerpo como JSON: array de objetos { categoria, eventos, tickets }.
    const rows = await response.json();

    // Pintamos la tabla con las filas recibidas.
    renderTable(rows);
  } catch (err) {
    // Si algo falla (red caída, CORS mal configurado, API no levantada, etc.),
    // lo registramos en consola y mostramos un mensaje amigable en pantalla.
    console.error("Error cargando el reporte:", err);

    container.innerHTML = `
      <div class="report-error">
        <strong>No se pudo cargar el reporte.</strong><br>
        Verifica que la API esté corriendo (<code>npm run dev:api</code>) y que
        PostgreSQL esté levantado (<code>docker compose ps</code>).
        <br><small>Detalle: ${err instanceof Error ? err.message : String(err)}</small>
      </div>
    `;
  }
}

// --- EJECUCIÓN INICIAL ---
// Llamamos a loadReport() al cargar la página.
// El <script defer> del HTML garantiza que el DOM ya existe cuando llega acá.
loadReport();
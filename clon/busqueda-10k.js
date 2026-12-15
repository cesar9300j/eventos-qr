// ========================================
// BÚSQUEDA DE 10.000 EVENTOS (H4.2.b + H4.2.c)
// ========================================
// Esta demo carga 10.000 eventos sintéticos en memoria,
// filtra por texto mientras el usuario escribe y mide el
// tiempo con performance.now(). Objetivo: menos de 100 ms
// con 10.000 registros.

// --- CONFIGURACIÓN ---

// Cantidad total de eventos sintéticos a generar
const TOTAL_EVENTS = 10000;

// Cuántos resultados mostrar en pantalla.
// No mostramos los 10.000 porque el navegador tardaría en
// pintar el DOM. Mostramos solo los primeros 50.
const MAX_RESULTS = 50;

// --- REFERENCIAS AL DOM ---
// document.querySelector busca el primer elemento con ese selector.
// Si no lo encuentra, devuelve null.
const demoSearch = document.querySelector("#demo-search");    // Input de búsqueda
const demoStats = document.querySelector("#demo-stats");      // <p> con el contador y tiempo
const demoResults = document.querySelector("#demo-results");  // <ul> donde van los resultados

// --- DATOS BASE PARA GENERAR LOS EVENTOS ---
// Arrays pequeños de los que se "rotan" valores para dar variedad
const CATEGORIES = ["Concierto", "Tecnología", "Arte y Cultura", "Deportes", "Gastronomía"];
const CITIES = ["Caracas", "Maracaibo", "Valencia", "Barquisimeto", "Maracay"];

// --- GENERADOR DE EVENTOS SINTÉTICOS ---
// Crea `count` eventos con título, categoría, ubicación y fecha únicos.
function generateEvents(count) {
  const events = [];                              // Acumulador de eventos
  for (let i = 0; i < count; i++) {               // Ciclo de 0 a count-1
    const num = i + 1;                            // Número del evento (1..count)
    const category = CATEGORIES[i % CATEGORIES.length]; // Categoría rotativa (índice módulo)
    const city = CITIES[i % CITIES.length];       // Ciudad rotativa
    events.push({
      id: num,                                                              // ID único
      title: `Evento ${num} - ${category}`,                                 // Título único (para que el filtro coincida)
      category: category,                                                   // Categoría (para buscar por categoría)
      location: `${city}, Venezuela`,                                       // Ubicación
      date: `2026-${String((i % 12) + 1).padStart(2, "0")}-${String((i % 28) + 1).padStart(2, "0")}`, // Fecha ISO
    });
  }
  return events;
}

// --- ESTADO ---
// Los 10.000 eventos se guardan en memoria (en este array), no en el DOM.
// Esto es clave para que el filtro sea rápido: filtrar el array es
// O(n) en memoria, mientras que leer 10.000 nodos del DOM sería lentísimo.
const allEvents = generateEvents(TOTAL_EVENTS);

// --- RENDER DE RESULTADOS ---
// Actualiza el DOM con la lista de resultados y el tiempo medido.
// - list: array de eventos a mostrar (puede ser parcial)
// - elapsed: tiempo en ms de la búsqueda; si es null, es la carga inicial
function renderResults(list, elapsed = null) {
  // 1) Actualizar el texto de stats (arriba de la lista)
  if (elapsed === null) {
    // Carga inicial: no hubo búsqueda todavía
    demoStats.textContent = `${list.length} eventos cargados. Escribe arriba para filtrar.`;
  } else {
    // Búsqueda real: mostrar cantidad y tiempo
    demoStats.textContent = `${list.length} resultados · ${elapsed.toFixed(2)} ms`;
  }

  // 2) Limpiar la lista del DOM (para no acumular con búsquedas previas)
  demoResults.innerHTML = "";

  // 3) Tomar solo los primeros MAX_RESULTS eventos (evita colgar el DOM)
  const toShow = list.slice(0, MAX_RESULTS);

  // 4) Crear un <li> por cada evento y agregarlo a la lista
  for (const ev of toShow) {
    const li = document.createElement("li");                          // Crear elemento <li>
    li.textContent = `${ev.title} — ${ev.location} — ${ev.category}`; // Texto visible
    demoResults.appendChild(li);                                      // Insertarlo en el DOM
  }

  // 5) Si hay más resultados que MAX_RESULTS, agregar una nota al pie
  if (list.length > MAX_RESULTS) {
    const more = document.createElement("li");      // <li> extra
    more.textContent = `… y ${list.length - MAX_RESULTS} más (mostrando los primeros ${MAX_RESULTS})`;
    more.style.fontStyle = "italic";                // Itálica para diferenciar
    more.style.color = "#64748B";                   // Gris azulado (muted)
    demoResults.appendChild(more);
  }
}

// --- CARGA INICIAL ---
// Se ejecuta al cargar la página (el script tiene 'defer' en el HTML,
// así que el DOM ya está listo cuando llega acá).
// Llamamos a renderResults con elapsed=null → muestra "10000 eventos cargados"
// y pinta los primeros 50 en la lista.
renderResults(allEvents);

// ========================================
// FILTRO + MEDICIÓN (H4.2.b + H4.2.c)
// ========================================
// Esta parte conecta el input de búsqueda con la lista en memoria.
// Cada tecla dispara el filtro y mide cuánto tardó con performance.now().

// --- FUNCIÓN DE FILTRO ---
// Recorre los 10.000 eventos en memoria y devuelve los que coinciden.
// Usa .toLowerCase() para que la búsqueda no distinga mayúsculas/minúsculas.
function filterEvents(query) {
  // Pasamos la consulta a minúsculas y le quitamos espacios al inicio/final
  const q = query.trim().toLowerCase();

  // Si la consulta está vacía, devolvemos TODOS los eventos (sin filtrar)
  if (q === "") return allEvents;

  // Filtro lineal O(n): por cada evento, revisamos si su texto contiene `q`
  return allEvents.filter((ev) => {
    // Construimos un "texto buscable" con título + ubicación + categoría
    const text = `${ev.title} ${ev.location} ${ev.category}`.toLowerCase();
    // includes devuelve true si `text` contiene `q` en cualquier posición
    return text.includes(q);
  });
}

// --- HANDLER DEL INPUT (mide y renderiza) ---
// Se ejecuta CADA VEZ que el usuario escribe o borra una letra.
function onSearchInput() {
  // Tomamos el texto actual del input
  const query = demoSearch.value;

  // --- MEDICIÓN DE TIEMPO ---
  // performance.now() devuelve milisegundos con alta precisión.
  const start = performance.now();     // Marca de tiempo ANTES de filtrar
  const results = filterEvents(query); // Ejecutar el filtro (la operación a medir)
  const elapsed = performance.now() - start; // Diferencia = ms que tardó el filtro

  // Renderizar resultados + tiempo
  renderResults(results, elapsed);

  // --- LOG EN CONSOLA (para evidencia / debug) ---
  // Muestra en la consola del navegador: consulta, cantidad y ms.
  // Sirve como "prueba" para el video y el reporte de H4.2.c.
  console.log(
    `[H4.2.c] consulta="${query}" resultados=${results.length} tiempo=${elapsed.toFixed(2)} ms`
  );
}

// --- CONECTAR EL INPUT CON EL HANDLER ---
// addEventListener("input", ...) se dispara en cada cambio del valor
// (tecla pulsada, pegar, borrar, autocompletar).
// "Mientras el usuario escribe" = este evento.
if (demoSearch) {
  demoSearch.addEventListener("input", onSearchInput);
}
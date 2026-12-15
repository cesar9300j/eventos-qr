// ========================================
// NEXOLIVE - BÚSQUEDA Y FILTROS
// Funciona en Inicio y Listado de eventos
// ========================================

// Obtener los elementos de la página
// 'document.querySelector' busca el primer elemento HTML que coincida con el selector CSS indicado.
// Si no lo encuentra, devuelve null.
const searchForm = document.querySelector("#search-form"); // Formulario de búsqueda (puede ser null si no existe en esta página).
const searchInput = document.querySelector("#event-search"); // Campo de texto donde el usuario escribe.
const categoryButtons = document.querySelectorAll(".category-item"); // Lista de todos los botones de categoría (NodeList).
const eventCards = document.querySelectorAll(".event-card"); // Lista de todas las tarjetas de eventos visibles en la página.
const eventGrid = document.querySelector(".event-grid"); // Contenedor donde se muestran las tarjetas de eventos.

// Categoría seleccionada inicialmente
let selectedCategory = "Todas"; // Variable que guarda el filtro de categoría activo. Empieza mostrando todas.

// Crear mensaje para cuando no haya resultados
let noResultsMessage = null; // Variable que luego guardará el párrafo de "sin resultados".

// 'if (eventGrid)' comprueba que el contenedor exista en esta página antes de crear el mensaje.
if (eventGrid) {
    // 'document.createElement("p")' crea un nuevo elemento HTML <p> en memoria.
    noResultsMessage = document.createElement("p");
    // Le agregamos la clase CSS 'no-results' para darle estilo.
    noResultsMessage.classList.add("no-results");
    // 'textContent' define el texto que mostrará el párrafo.
    noResultsMessage.textContent = "No se encontraron eventos. Intenta con otra búsqueda.";
    // 'style.display = "none"' lo oculta inicialmente (solo se mostrará si no hay coincidencias).
    noResultsMessage.style.display = "none";

    // 'appendChild' inserta el párrafo dentro del contenedor de eventos.
    eventGrid.appendChild(noResultsMessage);
}

// ========================================
// FUNCIÓN PARA FILTRAR LOS EVENTOS
// ========================================

// Esta función recorre todas las tarjetas y decide cuáles mostrar según la búsqueda y la categoría.
function filterEvents() {
    // Si no existe el campo de búsqueda en esta página, salimos de la función sin hacer nada.
    if (!searchInput) return;

    // Leemos lo que escribió el usuario, le quitamos espacios al inicio/final y lo pasamos a minúsculas.
    const searchText = searchInput.value.trim().toLowerCase();

    // Contador para saber cuántas tarjetas quedaron visibles.
    let visibleEvents = 0;

    // 'forEach' recorre cada tarjeta de evento una por una.
    eventCards.forEach((card) => {
        // Tomamos todo el texto de la tarjeta (título, descripción, etc.) y lo pasamos a minúsculas.
        const eventText = card.textContent.toLowerCase();

        // 'includes' devuelve true si el texto de la tarjeta contiene lo que escribió el usuario.
        const matchesSearch = eventText.includes(searchText);

        // Coincide con la categoría si se eligió "Todas" o si el texto incluye la categoría seleccionada.
        const matchesCategory =
            selectedCategory === "Todas" ||
            eventText.includes(selectedCategory.toLowerCase());

        // La tarjeta se muestra solo si cumple ambas condiciones (búsqueda Y categoría).
        const shouldShow = matchesSearch && matchesCategory;

        // Si debe mostrarse, dejamos su display normal (""); si no, la ocultamos con "none".
        card.style.display = shouldShow ? "" : "none";

        // Si la tarjeta quedó visible, aumentamos el contador.
        if (shouldShow) {
            visibleEvents++;
        }
    });

    // Mostrar mensaje si no hay coincidencias
    if (noResultsMessage) {
        // Si no hay eventos visibles, mostramos el mensaje ("block"); si hay, lo ocultamos ("none").
        noResultsMessage.style.display =
            visibleEvents === 0 ? "block" : "none";
    }
}

// ========================================
// EVENTO DEL FORMULARIO DE BÚSQUEDA
// ========================================

if (searchForm) {
    // Escuchamos el evento 'submit' (cuando se envía el formulario, ej. al presionar Enter).
    searchForm.addEventListener("submit", (event) => {
        // 'preventDefault' evita que la página se recargue al enviar el formulario.
        event.preventDefault();
        // Ejecutamos el filtrado con el texto actual.
        filterEvents();
    });
}

// Buscar automáticamente mientras se escribe
if (searchInput) {
    // Escuchamos el evento 'input' (cada vez que el usuario escribe o borra una letra).
    searchInput.addEventListener("input", filterEvents);
}

// ========================================
// EVENTOS DE LOS BOTONES DE CATEGORÍA
// ========================================

// Recorremos cada botón de categoría.
categoryButtons.forEach((button) => {
    // Cuando el usuario hace clic en un botón de categoría...
    button.addEventListener("click", () => {
        // Guardamos la categoría del botón usando su atributo data-category.
        selectedCategory = button.dataset.category;

        // Actualizar la categoría visualmente seleccionada
        // Primero quitamos la clase 'active' de todos los botones...
        categoryButtons.forEach((categoryButton) => {
            categoryButton.classList.remove("active");
        });

        // ...y luego se la agregamos solo al botón que se hizo clic.
        button.classList.add("active");

        // Aplicar los filtros
        // Volvemos a filtrar para mostrar solo los eventos de la nueva categoría.
        filterEvents();
    });
});

// ========================================
// H3.2 - DESHACER Y REHACER (Ctrl+Z / Ctrl+Y)
// ========================================

// 1. Creamos dos arreglos vacíos que funcionarán como nuestras "Pilas" (Stacks).
// La pila de deshacer guardará el historial de lo que escribes.
// La pila de rehacer guardará lo que vas deshaciendo.
let undoStack = [];
let redoStack = [];

// 2. Escuchamos cada vez que el usuario escribe en el buscador para guardar su estado.
if (searchInput) {
  searchInput.addEventListener("input", () => {
    // Guardamos el texto actual en la pila de deshacer.
    // Solo lo guardamos si es diferente al último que guardamos (para no llenar la pila de basura).
    if (undoStack[undoStack.length - 1] !== searchInput.value) {
      undoStack.push(searchInput.value);
      // Regla de oro: Si el usuario escribe algo nuevo, la pila de rehacer se vacía.
      redoStack = []; 
    }
  });
}

// 3. Escuchamos el teclado en toda la página.
document.addEventListener("keydown", (event) => {
  
  // --- LÓGICA PARA DESHACER (Ctrl + Z) ---
  // Verificamos si se presionó la tecla Ctrl y la tecla Z.
  if (event.ctrlKey && event.key.toLowerCase() === "z") {
    // Evitamos que el navegador haga su propia acción por defecto.
    event.preventDefault(); 

    // Si hay más de un elemento en la pila (porque el primero siempre es el inicio)...
    if (undoStack.length > 1) {
      // Sacamos el estado actual y lo mandamos a la pila de rehacer.
      const currentState = undoStack.pop();
      redoStack.push(currentState);

      // Tomamos el estado anterior (el que quedó en la cima de la pila).
      const previousState = undoStack[undoStack.length - 1];

      // Aplicamos ese estado anterior al buscador y filtramos los eventos.
      if (searchInput) {
        searchInput.value = previousState;
        filterEvents(); // Reutilizamos tu función de filtrado.
      }
    }
  }

  // --- LÓGICA PARA REHACER (Ctrl + Y) ---
  // Verificamos si se presionó la tecla Ctrl y la tecla Y.
  if (event.ctrlKey && event.key.toLowerCase() === "y") {
    event.preventDefault();

    // Si hay algo en la pila de rehacer...
    if (redoStack.length > 0) {
      // Sacamos ese estado de la pila de rehacer.
      const stateToRedo = redoStack.pop();
      // Lo volvemos a poner en la pila de deshacer.
      undoStack.push(stateToRedo);

      // Aplicamos el estado al buscador y filtramos.
      if (searchInput) {
        searchInput.value = stateToRedo;
        filterEvents(); // Reutilizamos tu función de filtrado.
      }
    }
  }
});
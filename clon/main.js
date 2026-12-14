
// ========================================
// NEXOLIVE - BÚSQUEDA Y FILTROS
// Funciona en Inicio y Listado de eventos
// ========================================

// Obtener los elementos de la página
const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#event-search");
const categoryButtons = document.querySelectorAll(".category-item");
const eventCards = document.querySelectorAll(".event-card");
const eventGrid = document.querySelector(".event-grid");

// Categoría seleccionada inicialmente
let selectedCategory = "Todas";

// Crear mensaje para cuando no haya resultados
let noResultsMessage = null;

if (eventGrid) {
    noResultsMessage = document.createElement("p");
    noResultsMessage.classList.add("no-results");
    noResultsMessage.textContent = "No se encontraron eventos. Intenta con otra búsqueda.";
    noResultsMessage.style.display = "none";

    eventGrid.appendChild(noResultsMessage);
}

// ========================================
// FUNCIÓN PARA FILTRAR LOS EVENTOS
// ========================================

function filterEvents() {
    if (!searchInput) return;

    const searchText = searchInput.value.trim().toLowerCase();

    let visibleEvents = 0;

    eventCards.forEach((card) => {
        const eventText = card.textContent.toLowerCase();

        const matchesSearch = eventText.includes(searchText);

        const matchesCategory =
            selectedCategory === "Todas" ||
            eventText.includes(selectedCategory.toLowerCase());

        const shouldShow = matchesSearch && matchesCategory;

        card.style.display = shouldShow ? "" : "none";

        if (shouldShow) {
            visibleEvents++;
        }
    });

    // Mostrar mensaje si no hay coincidencias
    if (noResultsMessage) {
        noResultsMessage.style.display =
            visibleEvents === 0 ? "block" : "none";
    }
}

// ========================================
// EVENTO DEL FORMULARIO DE BÚSQUEDA
// ========================================

if (searchForm) {
    searchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        filterEvents();
    });
}

// Buscar automáticamente mientras se escribe
if (searchInput) {
    searchInput.addEventListener("input", filterEvents);
}

// ========================================
// EVENTOS DE LOS BOTONES DE CATEGORÍA
// ========================================

categoryButtons.forEach((button) => {
    button.addEventListener("click", () => {
        selectedCategory = button.dataset.category;

        // Actualizar la categoría visualmente seleccionada
        categoryButtons.forEach((categoryButton) => {
            categoryButton.classList.remove("active");
        });

        button.classList.add("active");

        // Aplicar los filtros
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
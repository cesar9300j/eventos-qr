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

// ========================================
// H4.1.b - ORDENAMIENTO DE EVENTOS
// ========================================
// Usa mergeSort y quickSort (escritos a mano en src/shared/algorithms/sort.ts)
// para ordenar las tarjetas de eventos segun el criterio que elija el usuario.
// El usuario elige entre 3 criterios: fecha, titulo o categoria.

// Referencia al selector de criterio de orden (creado en el HTML de index y eventos)
const sortSelect = document.querySelector("#sort-select"); // Selector <select> donde el usuario elige el criterio

// --- ALGORITMOS DE ORDENAMIENTO (version JS, copia de sort.ts) ---

// Mergesort: divide el arreglo a la mitad, ordena cada mitad, y las une.
// Es ESTABLE: si dos elementos son iguales, conservan su orden original.
function mergeSort(items, compare) {
    // Caso base: 0 o 1 elemento ya esta ordenado (devolvemos copia)
    if (items.length <= 1) {
        return [...items]; // Copia del arreglo (no devolvemos el original)
    }
    // Punto medio para dividir en dos mitades
    const middle = Math.floor(items.length / 2);
    // Ordenar cada mitad recursivamente (llamada a si misma)
    const left = mergeSort(items.slice(0, middle), compare); // Mitad izquierda ordenada
    const right = mergeSort(items.slice(middle), compare); // Mitad derecha ordenada
    // Combinar las dos mitades ya ordenadas en un solo arreglo ordenado
    return merge(left, right, compare);
}

// Funcion auxiliar (no exportada): une dos arreglos YA ordenados en uno solo
function merge(left, right, compare) {
    const result = []; // Arreglo donde guardamos el resultado
    let i = 0; // Indice para recorrer el arreglo izquierdo
    let j = 0; // Indice para recorrer el arreglo derecho
    // Mientras ambos arreglos tengan elementos, comparamos y elegimos el menor
    while (i < left.length && j < right.length) {
        // El <= 0 preserva la estabilidad: en empate gana el de la izquierda
        if (compare(left[i], right[j]) <= 0) {
            result.push(left[i]); // El de la izquierda va primero
            i++; // Avanzamos el indice izquierdo
        } else {
            result.push(right[j]); // El de la derecha va primero
            j++; // Avanzamos el indice derecho
        }
    }
    // Copiar lo que sobro de la izquierda (ya esta ordenado)
    while (i < left.length) {
        result.push(left[i]);
        i++;
    }
    // Copiar lo que sobro de la derecha (ya esta ordenado)
    while (j < right.length) {
        result.push(right[j]);
        j++;
    }
    // Devolver el arreglo combinado
    return result;
}

// Quicksort: elige un pivote, particiona en menores/iguales/mayores, y ordena recursivamente.
function quickSort(items, compare) {
    // Caso base: 0 o 1 elemento ya esta ordenado
    if (items.length <= 1) {
        return [...items]; // Copia del arreglo
    }
    // Pivote en el MEDIO (evita degradacion con arreglos ya ordenados)
    const pivot = items[Math.floor(items.length / 2)];
    // Particionar en 3 grupos usando filter (crea arreglos nuevos)
    const left = items.filter((x) => compare(x, pivot) < 0); // Elementos menores que el pivote
    const middle = items.filter((x) => compare(x, pivot) === 0); // Elementos iguales al pivote
    const right = items.filter((x) => compare(x, pivot) > 0); // Elementos mayores que el pivote
    // Ordenar izquierda y derecha recursivamente, y concatenar con el medio
    return [...quickSort(left, compare), ...middle, ...quickSort(right, compare)];
}

// --- COMPARADORES PARA LAS TARJETAS ---
// Cada comparador recibe dos tarjetas (DOM <article>) y devuelve:
//   < 0  ->  la primera va antes
//   > 0  ->  la segunda va antes
//   = 0  ->  son iguales

// Comparar por fecha: usa el atributo data-date (formato ISO YYYY-MM-DD).
// El formato ISO ordena lexicograficamente igual que cronologicamente.
function compareByDate(a, b) {
    const da = a.dataset.date || ""; // Fecha de la primera tarjeta (o "" si falta)
    const db = b.dataset.date || ""; // Fecha de la segunda tarjeta
    return da.localeCompare(db); // Comparacion de strings (ISO -> orden correcto)
}

// Comparar por titulo: lee el h2 (index.html) o h3 (eventos.html) de la tarjeta.
// Convertimos a minusculas para que "Noche" y "noche" se traten igual.
function compareByTitle(a, b) {
    const ta = (a.querySelector("h2, h3")?.textContent || "").trim().toLowerCase(); // Titulo de la primera
    const tb = (b.querySelector("h2, h3")?.textContent || "").trim().toLowerCase(); // Titulo de la segunda
    return ta.localeCompare(tb); // Comparacion alfabetica
}

// Comparar por categoria: lee el texto del <span> dentro de .event-image.
// Ej: "CONCIERTO", "TECNOLOGIA", "ARTE Y CULTURA".
function compareByCategory(a, b) {
    const ca = (a.querySelector(".event-image span")?.textContent || "").trim().toLowerCase(); // Categoria de la primera
    const cb = (b.querySelector(".event-image span")?.textContent || "").trim().toLowerCase(); // Categoria de la segunda
    return ca.localeCompare(cb); // Comparacion alfabetica
}

// --- FUNCION QUE APLICA EL ORDEN ---
// Lee el criterio del selector, ordena las tarjetas y las vuelve a colocar en el DOM.
function applySort() {
    // Si no existe el selector o la grilla, no hay nada que hacer (salir silenciosamente)
    if (!sortSelect || !eventGrid) return;

    // Leer el criterio elegido por el usuario (valor de la <option> seleccionada)
    const criterion = sortSelect.value;

    // Tomar las tarjetas en su orden ORIGINAL.
    // 'eventCards' es una NodeList estatica: guarda el orden del HTML aunque
    // despues reorganicemos el DOM. Asi "Sin ordenar" siempre vuelve al original.
    let cards = Array.from(eventCards);

    // Aplicar el algoritmo segun el criterio elegido
    if (criterion === "date") {
        cards = mergeSort(cards, compareByDate); // Ordenar por fecha con mergeSort
    } else if (criterion === "title") {
        cards = mergeSort(cards, compareByTitle); // Ordenar por titulo con mergeSort
    } else if (criterion === "category") {
        cards = quickSort(cards, compareByCategory); // Ordenar por categoria con quickSort
    }
    // Si criterion === "none", cards queda en el orden original (sin sort)

    // Volver a insertar las tarjetas en la grilla en el nuevo orden.
    // appendChild mueve la tarjeta existente al final (no la duplica).
    for (const card of cards) {
        eventGrid.appendChild(card);
    }
}

// --- LISTENER DEL SELECTOR ---
// Cuando el usuario cambia el criterio, aplicar el orden
if (sortSelect) {
    sortSelect.addEventListener("change", applySort); // Evento 'change' del <select>
}
// EJEMPLO RESUELTO · Pila (LIFO: el último en entrar es el primero en salir).
//
// Está hecha con nodos enlazados, no con un arreglo: cada `push` crea un nodo nuevo
// en memoria (asignación dinámica) y cada `pop` lo suelta para que el recolector de
// basura lo libere. Es el equivalente en JavaScript de malloc/free en C (Unidad 5).
//
// Úsala como modelo para tus estructuras de la épica E3. Esas las escribes TÚ, a mano.

// 'type' define un tipo propio en TypeScript (no crea una clase, solo describe la forma del objeto).
// StackNode<T> es un objeto con dos propiedades:
type StackNode<T> = {
  value: T;                    // El dato que guarda el nodo (puede ser cualquier tipo T).
  next: StackNode<T> | null;   // Puntero al siguiente nodo; puede ser otro nodo o null (si es el último).
};

// 'export' permite que otros archivos importen esta clase.
// La <T> hace que Stack sea genérica: puede guardar textos, números, objetos, etc.
export class Stack<T> {
  // El símbolo '#' significa que la propiedad es PRIVADA:
  // solo puede usarse dentro de esta clase (nadie fuera puede leerla ni cambiarla directamente).
  #top: StackNode<T> | null = null; // Guarda el nodo que está en la cima de la pila. Empieza en null (pila vacía).
  #size = 0;                        // Guarda cuántos elementos hay actualmente en la pila. Empieza en 0.

  /** Agrega un elemento arriba. O(1). */
  push(value: T): void {
    // Creamos un nodo nuevo con el valor recibido y que apunta al antiguo #top.
    // Como es una pila, el nuevo elemento siempre se coloca arriba (en la cima).
    // Todo en una sola línea: reemplazamos #top por el nuevo nodo.
    this.#top = { value, next: this.#top };

    // Aumentamos el contador en 1 (operador ++).
    this.#size++;
  }

  /** Quita y devuelve el elemento de arriba, o undefined si está vacía. O(1). */
  pop(): T | undefined {
    // Si la cima es null, la pila está vacía y no hay nada que sacar.
    if (this.#top === null) return undefined;

    // Desestructuramos el nodo de la cima para obtener su value (dato) y su next (siguiente nodo).
    const { value, next } = this.#top;

    // El nuevo #top pasa a ser el nodo que estaba debajo (el next del que sacamos).
    this.#top = next;

    // Reducimos el contador en 1 (operador --).
    this.#size--;

    // Devolvemos el dato que estaba en la cima.
    return value;
  }

  /** Mira el elemento de arriba sin quitarlo. O(1). */
  peek(): T | undefined {
    // El signo '?' es "optional chaining":
    // Si #top no es null, devuelve su value; si es null, devuelve undefined.
    // Así evitamos un error si la pila está vacía.
    return this.#top?.value;
  }

  // Getter para leer el tamaño de la pila como si fuera una propiedad: pila.size
  get size(): number {
    return this.#size; // Devuelve el contador interno.
  }

  // Devuelve true si la pila está vacía, false si tiene al menos un elemento.
  isEmpty(): boolean {
    // '===' compara de forma estricta: true solo si #size es exactamente 0.
    return this.#size === 0;
  }

  /** Vacía la pila. */
  clear(): void {
    // Ponemos la cima en null: se pierde la referencia a toda la cadena de nodos.
    this.#top = null;

    // Reiniciamos el contador a 0.
    this.#size = 0;
  }
}
// Historia H3.3 · Cola (FIFO) o cola de prioridad. Escríbela a mano.
// Úsala para procesar trabajo en orden: pedidos, turnos, notificaciones.
//
// Reto: que `dequeue` sea O(1). Pista: un arreglo con `shift()` NO es O(1).
// Si tu producto necesita prioridad, implementa un montículo (heap) binario.

// 'type' define un tipo propio en TypeScript (no crea una clase, solo describe la forma de un objeto).
// QueueNode<T> representa un nodo de la cola.
type QueueNode<T> = {
  value: T;                    // El dato que guarda el nodo (puede ser cualquier tipo T).
  next: QueueNode<T> | null;   // Puntero al siguiente nodo; puede ser otro nodo o null (si es el último).
};

// 'export' permite que otros archivos importen esta clase.
// La <T> hace que Queue sea genérica: puede guardar textos, números, objetos, etc.
export class Queue<T> {
  // Propiedades privadas para manejar la cola.
  // 'private' significa que solo esta clase puede usarlas desde dentro (no se accede desde fuera).
  private head: QueueNode<T> | null = null; // El primero de la fila (el que sale). Empieza en null (cola vacía).
  private tail: QueueNode<T> | null = null; // El último de la fila (el que entra). Empieza en null (cola vacía).
  private length = 0;                        // El contador de cuántos elementos hay en la fila. Empieza en 0.

  // Método para meter un elemento al final de la cola.
  // Recibe 'value' de tipo T y no devuelve nada (: void).
  enqueue(value: T): void {
    // 1. Creamos el nuevo nodo. Su 'next' es null porque será el último.
    const newNode: QueueNode<T> = { value, next: null };

    // 2. Si la cola está vacía (el tail es null)...
    if (this.tail === null) {
      // ...el nuevo nodo es la cabeza y también la cola.
      this.head = newNode;
      this.tail = newNode;
    } else {
      // 3. Si ya hay elementos, el que era el último ahora apunta al nuevo.
      this.tail.next = newNode;
      // 4. Y el nuevo nodo pasa a ser el último de la fila.
      this.tail = newNode;
    }

    // 5. Aumentamos el contador de elementos en la cola.
    this.length++;
  }

  // Método para sacar al primer elemento de la cola.
  // Devuelve el valor (T) o undefined si la cola está vacía.
  // Es O(1): solo movemos un puntero (head = head.next), no recorremos toda la cola.
  dequeue(): T | undefined {
    // 1. Si la cabeza es null, la cola está vacía, no hay nada que sacar.
    if (this.head === null) {
      return undefined;
    }

    // 2. Guardamos el valor de la cabeza (el que se va a ir).
    const value = this.head.value;

    // 3. Movemos la cabeza al siguiente nodo de la fila.
    // En este paso está la clave de O(1): no hay ningún bucle.
    this.head = this.head.next;

    // 4. Si después de avanzar la cabeza quedó en null, es porque la cola se vació.
    if (this.head === null) {
      this.tail = null; // También vaciamos la cola.
    }

    // 5. Restamos 1 al contador.
    this.length--;

    // 6. Devolvemos el valor que sacamos.
    return value;
  }

  // Método para mirar el primer elemento de la cola sin sacarlo.
  peek(): T | undefined {
    // Usamos el signo '?' (optional chaining):
    // si head no es null, devuelve su value; si es null, devuelve undefined sin lanzar error.
    return this.head?.value;
  }

  // Getter: permite leer 'queue.size' como si fuera una propiedad.
  // Devuelve el número de elementos actuales en la cola.
  get size(): number {
    return this.length;
  }
}
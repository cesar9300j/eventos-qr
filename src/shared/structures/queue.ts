// Historia H3.3 · Cola (FIFO) o cola de prioridad. Escríbela a mano.
// Úsala para procesar trabajo en orden: pedidos, turnos, notificaciones.
//
// Reto: que `dequeue` sea O(1). Pista: un arreglo con `shift()` NO es O(1).
// Si tu producto necesita prioridad, implementa un montículo (heap) binario.

// Creamos un tipo para el Nodo de la Cola. Solo necesita el valor y el siguiente.
type QueueNode<T> = {
  value: T;
  next: QueueNode<T> | null;
};

export class Queue<T> {
  // Propiedades privadas para manejar la cola
  private head: QueueNode<T> | null = null; // El primero de la fila (el que sale)
  private tail: QueueNode<T> | null = null; // El último de la fila (el que entra)
  private length = 0; // El contador de cuántos hay en la fila

  // (Aquí iremos poniendo los métodos uno por uno)
  // Método para meter un elemento al final de la cola.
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
  dequeue(): T | undefined {
    // 1. Si la cabeza es null, la cola está vacía, no hay nada que sacar.
    if (this.head === null) {
      return undefined;
    }

    // 2. Guardamos el valor de la cabeza (el que se va a ir).
    const value = this.head.value;
    
    // 3. Movemos la cabeza al siguiente nodo de la fila.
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
    // Usamos el signo '?' para decir: si head no es null, dame su valor.
    // Si la cola está vacía, devolverá undefined automáticamente.
    return this.head?.value;
  }

  // Getter para saber cuántos elementos hay en la cola.
  get size(): number {
    return this.length;
  }
} // <-- ¡Esta llave es importantísima! Cierra la clase Queue.


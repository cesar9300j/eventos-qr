// Historia H3.1 · Lista doblemente enlazada. Escríbela a mano (sin IA que la genere).
// Cada nodo conoce a su anterior y a su siguiente. Úsala para el historial o la
// secuencia de tu producto (ej.: cola de reproducción, historial de un paciente).
//
// Pista: guarda referencias a `head` (primero) y `tail` (último) y un contador.
// Completa los métodos y activa las pruebas en tests/unit/structures.test.ts.

// ============================================================
// CLASE ListNode<T>: representa un "eslabón" de la lista.
// La <T> es un genérico: permite que el nodo guarde cualquier tipo de dato.
// ============================================================
export class ListNode<T> {
  // 'public' significa que esta propiedad se puede leer/modificar desde fuera de la clase.
  public data: T; // Guarda el valor del nodo (un texto, un número, un objeto, etc.).

  // Puntero al siguiente nodo de la cadena.
  // Puede ser un ListNode<T> o null (cuando no hay siguiente).
  public next: ListNode<T> | null = null;

  // Puntero al nodo anterior de la cadena.
  // Puede ser un ListNode<T> o null (cuando no hay anterior).
  public prev: ListNode<T> | null = null;

  // Constructor: se ejecuta automáticamente al crear un nodo con 'new ListNode(valor)'.
  constructor(data: T) {
    // Guardamos el valor recibido dentro de la propiedad data de este nodo.
    this.data = data;
  }
}

// ============================================================
// CLASE DoublyLinkedList<T>: administra la cadena de nodos.
// ============================================================
export class DoublyLinkedList<T> {
  // head: referencia al primer nodo de la lista.
  // Si la lista está vacía, head es null.
  public head: ListNode<T> | null = null;

  // tail: referencia al último nodo de la lista.
  // Si la lista está vacía, tail es null.
  public tail: ListNode<T> | null = null;

  // length: contador de cuántos nodos hay actualmente en la lista.
  public length: number = 0;

  // append: agrega un nuevo nodo al FINAL de la lista.
  append(value: T): void {
    // 1. Creamos un nodo nuevo con el valor recibido.
    const newNode = new ListNode(value);

    // 2. Si head es null, la lista está vacía.
    if (this.head === null) {
      // La lista está vacía: el nuevo nodo es el primero y el último a la vez.
      this.head = newNode;
      this.tail = newNode;
    } else {
      // La lista ya tiene elementos:
      // El nuevo nodo apunta hacia atrás al que era el último.
      newNode.prev = this.tail;

      // El antiguo último nodo apunta hacia adelante al nuevo nodo.
      // El signo '!' le dice a TypeScript: "confía, aquí tail no es null".
      this.tail!.next = newNode;

      // Actualizamos tail para que ahora sea el nuevo nodo.
      this.tail = newNode;
    }

    // 3. Aumentamos el contador de elementos.
    this.length++;
  }

  // prepend: agrega un nuevo nodo al INICIO de la lista.
  prepend(value: T): void {
    // 1. Creamos un nodo nuevo con el valor recibido.
    const newNode = new ListNode(value);

    // 2. Si head es null, la lista está vacía.
    if (this.head === null) {
      // Si está vacía, el nuevo nodo es el único elemento.
      this.head = newNode;
      this.tail = newNode;
    } else {
      // Si ya hay elementos, el nuevo nodo va al principio:
      // El nuevo nodo apunta hacia adelante al que era el primer nodo.
      newNode.next = this.head;

      // El antiguo primer nodo apunta hacia atrás al nuevo nodo.
      this.head.prev = newNode;

      // Actualizamos head para que ahora sea el nuevo nodo.
      this.head = newNode;
    }

    // 3. Aumentamos el contador de elementos.
    this.length++;
  }

  // removeAt: elimina el nodo que está en la posición 'index' y devuelve su dato.
  // Si el índice no existe, devuelve undefined.
  removeAt(index: number): T | undefined {
    // 1. Validar que el índice exista.
    // Si es menor que 0 o mayor/igual al tamaño, no hay nada que borrar.
    if (index < 0 || index >= this.length) {
      return undefined;
    }

    // 2. Si queremos eliminar el primer nodo (head).
    if (index === 0) {
      // Guardamos el dato del primer nodo para devolverlo al final.
      const removedData = this.head!.data;

      // Si la lista tiene un solo elemento...
      if (this.length === 1) {
        // ...al borrarlo, la lista queda vacía.
        this.head = null;
        this.tail = null;
      } else {
        // Si hay más de uno, el segundo nodo pasa a ser el nuevo head.
        this.head = this.head!.next;

        // El nuevo primer nodo ya no tiene nodo anterior.
        this.head!.prev = null;
      }

      // Reducimos el contador y devolvemos el dato borrado.
      this.length--;
      return removedData;
    }

    // 3. Si queremos eliminar el último nodo (tail).
    if (index === this.length - 1) {
      // Guardamos el dato del último nodo.
      const removedData = this.tail!.data;

      // El penúltimo nodo pasa a ser el nuevo tail.
      this.tail = this.tail!.prev;

      // El nuevo último nodo ya no tiene nodo siguiente.
      this.tail!.next = null;

      // Reducimos el contador y devolvemos el dato borrado.
      this.length--;
      return removedData;
    }

    // 4. Si queremos eliminar un nodo en el medio.
    // Empezamos desde el primer nodo.
    let current = this.head;

    // Recorremos la lista avanzando 'index' veces para llegar al nodo deseado.
    for (let i = 0; i < index; i++) {
      current = current!.next;
    }

    // Guardamos el dato del nodo que vamos a eliminar.
    const removedData = current!.data;

    // Reconectamos los nodos vecinos:
    // El nodo anterior salta por encima del actual y apunta al siguiente.
    current!.prev!.next = current!.next;

    // El nodo siguiente apunta hacia atrás al anterior.
    current!.next!.prev = current!.prev;

    // Reducimos el contador y devolvemos el dato borrado.
    this.length--;
    return removedData;
  }

  // Getter 'size': permite leer 'list.size' y obtener el número de nodos.
  get size(): number {
    return this.length;
  }

  // toArray: convierte la lista en un arreglo normal de JavaScript.
  toArray(): T[] {
    // Creamos un arreglo vacío donde guardaremos los datos.
    const result: T[] = [];

    // Empezamos desde el primer nodo.
    let current = this.head;

    // Mientras current no sea null, seguimos recorriendo la lista.
    while (current !== null) {
      // Guardamos el dato del nodo actual en el arreglo.
      result.push(current.data);

      // Avanzamos al siguiente nodo.
      current = current.next;
    }

    // Devolvemos el arreglo con todos los datos en orden.
    return result;
  }
}
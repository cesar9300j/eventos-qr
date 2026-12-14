// EJEMPLO RESUELTO · Pila (LIFO: el último en entrar es el primero en salir).
//
// Está hecha con nodos enlazados, no con un arreglo: cada `push` crea un nodo nuevo
// en memoria (asignación dinámica) y cada `pop` lo suelta para que el recolector de
// basura lo libere. Es el equivalente en JavaScript de malloc/free en C (Unidad 5).
//
// Úsala como modelo para tus estructuras de la épica E3. Esas las escribes TÚ, a mano.

type StackNode<T> = { //1. El Nodo (type StackNode<T>): Es un tipo de dato.
  value: T;           // Define que un nodo tiene un value (el dato) y un next (el siguiente nodo).
  next: StackNode<T> | null; // A diferencia de la lista doblemente enlazada, aqui solo necesitamos apuntar hacia adelante
};

export class Stack<T> { //El simbolo # significa que son privados. Esto quiere decir que nadie fuera de esta clase puede modificarlos.
  #top: StackNode<T> | null = null; // #top guarda el nodo que está en a cima de la pila.
  #size = 0;                       // #size guarda cuantos elementos hay.

  /** Agrega un elemento arriba. O(1). */
  push(value: T): void {                   //(Apilar)
    this.#top = { value, next: this.#top }; // Crea un nodo nuevo con el "value" que le pasas, y su "next" apunta al que antes era el "#top". Luego el nuevo nodo pasa a ser el #top. ¡Todo en una sola línea!
    this.#size++; // Aumenta el contador.
  }

  /** Quita y devuelve el elemento de arriba, o undefined si está vacía. O(1). */
  pop(): T | undefined {  //Desapilar: Revisa si la pila esta vacia. Si lo esta devuelve undefined.
    if (this.#top === null) return undefined;
    const { value, next } = this.#top; // Saca el valor y el puntero al siguiente nodo de la cima actual.
    this.#top = next;  // El nuevo "#top" pasa a ser el que esta debajo.
    this.#size--;
    return value; //Devuelve el "value" y resta 1 al "#size".
  }

  /** Mira el elemento de arriba sin quitarlo. O(1). */
  peek(): T | undefined { //Mirar: Usa el signo "?" (Optional Chaining). Significa: "Si #top no es nulo, dame su value". Es una forma segura de ver la cima sin sacarla.
    return this.#top?.value;
  }

  get size(): number {
    return this.#size;
  }

  isEmpty(): boolean { // Esta vacia: Simplemente devuelve true si el #size es igual a 0.
    return this.#size === 0;
  }

  /** Vacía la pila. */
  clear(): void {
    this.#top = null;
    this.#size = 0;
  }
}

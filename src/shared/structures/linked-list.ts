// Historia H3.1 · Lista doblemente enlazada. Escríbela a mano (sin IA que la genere).
// Cada nodo conoce a su anterior y a su siguiente. Úsala para el historial o la
// secuencia de tu producto (ej.: cola de reproducción, historial de un paciente).
//
// Pista: guarda referencias a `head` (primero) y `tail` (último) y un contador.
// Completa los métodos y activa las pruebas en tests/unit/structures.test.ts.
export class ListNode<T> {
  public data: T; //Crea un puntero llamado data que guardará el valor (texto, número, etc.)
  public next: ListNode<T>| null = null; //Crea un puntero que dice "quién viene después". Como el nodo es nuevo, al principio no tiene a nadie después, por eso es null.
  public prev: ListNode<T>| null = null; //Crea un puntero que dice "quién viene antes". Al principio nadie, por eso "null".

  constructor(data:T){  //Es la función que se ejecuta al crear un nodo. Recibe el dato y lo guarda en la caja.
    this.data = data;
  }
}
export class DoublyLinkedList<T> {
  public head: ListNode<T>|null = null; // head: Aqui la lista guardará cuál es su primer nodo.
  public tail: ListNode<T>|null = null; // tail: Aqui guardará cuál es su ultimo nodo.
  public length: number = 0; // length: Aqui llevará la cuenta de cuántos nodos hay (empieza en 0).
  append(value: T): void {
    const newNode = new ListNode(value);

    if (this.head === null){
      //la lista está vacía
      this.head = newNode;
      this.tail = newNode;
    } else {
      //La lista ya tiene elementos
      newNode.prev = this.tail;
      this.tail!.next = newNode;
      this.tail = newNode;
    }

    this.length++;
  }

  prepend(value: T): void {
    const newNode = new ListNode(value);
    
    if(this.head===null){
      //Si está vacía, es el único elemento
      this.head = newNode;
      this.tail = newNode;
    } else {
      //Si hay elementos, el nuevo nodo va al principio
      newNode.next = this.head;
      this.head.prev = newNode;
      this.head = newNode;
    }

    this.length++;
  }

  removeAt(index: number): T | undefined {
    //1. Validar que el índice exista
    if(index < 0 || index >= this.length){
      return undefined;
    }

    //2. Si queremos eliminar el primer nodo (head)
    if (index === 0){
      const removedData=this.head!.data;
      if (this.length === 1){
        this.head = null;
        this.tail = null;
      } else {
        this.head = this.head!.next;
        this.head!.prev = null;
      }
      this.length--;
      return removedData;
    }

    //3. Si queremos eliminar el último nodo (tail)
    if(index === this.length - 1){
      const removedData = this.tail!.data;
      this.tail = this.tail!.prev;
      this.tail!.next = null;
      this.length--;
      return removedData;
    }

    //4. Si queremos eliminar un nodo en el medio
    let current = this.head;
    for (let i = 0; i < index; i++){
      current = current!.next;
    }

    const removedData = current!.data;
    //Reconectamos los nodos de los extremos del nodo que vamos a borrar
    current!.prev!.next = current!.next;
    current!.next!.prev = current!.prev;

    this.length--;
    return removedData;
  }

  get size(): number {
    return this.length;
  }

  toArray(): T[] {
    const result: T[] = [];
    let current = this.head;

    //Mientras current no sea nulo, seguimos avanzando
    while (current !== null){
      result.push(current.data);
      current = current.next;
    }

    return result;
  }
}

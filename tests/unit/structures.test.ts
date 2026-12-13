// Pruebas pendientes de tus estructuras de datos (épica E3).
// Cuando implementes cada una, reemplaza `it.todo` por pruebas reales.
// Criterio de H8.1: al menos 20 pruebas unitarias en verde al final del semestre.
import { describe, it, expect } from 'vitest';
import { DoublyLinkedList } from '../../src/shared/structures/linked-list.js';

describe('DoublyLinkedList (H3.1)', () => {
    it('append y prepend agregan al final y al inicio', () => {
    //1. Preparamos el terreno (Arrange)
      const list = new DoublyLinkedList<number>(); // Creamos una lista vacia de números.

    //2. Ejecutamos las acciones (Act)
    list.append(10);// Agregamos el 10 al final. -> [10]
    list.append(20);// Agregamos el 20 al final. -> [10, 20]
    list.prepend(5);// Agregamos el 5 al inicio. -> [5, 10, 20]
    
    // 3. Comprobamos los resultados (Assert)
    expect(list.size).toBe(3);// "Espero que el tamaño de la lista sea exactamente 3"
    expect(list.toArray()).toEqual([5, 10, 20]);// "Espero que al convertir la lista a un arreglo, sea igual a [5, 10, 20]"
  });

  it('removeAt elimina por posición y reconecta los vecinos', () => {
    //1. Preparamos: Creamos una lista de textos (strings)
    const list = new DoublyLinkedList<string>();
    list.append("A");// [A]
    list.append("B");// [A, B]
    list.append("C");// [A, B, C] 
    
    // 2. Acción: Borramos el índice 1 (que es la "B")
    const removed = list.removeAt(1);
    
    // 3. Comprobación:
    expect(removed).toBe("B");// ¿El método devolvió el dato borrado ("B")?
    expect(list.size).toBe(2);// ¿El tamaño bajó a 2?
    expect(list.toArray()).toEqual(["A", "C"]);// ¿La lista quedó como ["A", "C"]?
  });

  it('toArray recorre de inicio a fin', () => {
    //1. Preparamos una lista de números
    const list = new DoublyLinkedList<number>();
    list.append(1);// [1] (al final)
    list.prepend(0);// [0, 1] (al inicio) 
    list.append(2);// [0, 1, 2] (al final)
    
    // 2. Comprobación: Al pasarlo a arreglo normal, debe estar en ese orden.
    expect(list.toArray()).toEqual([0, 1, 2]);
  });
});

describe('Queue (H3.3)', () => {
  it.todo('dequeue devuelve en el mismo orden en que entraron (FIFO)');
  it.todo('dequeue es O(1) con 100.000 elementos');
});

describe('HashTable (H3.4)', () => {
  it.todo('set y get guardan y recuperan por clave');
  it.todo('resuelve colisiones sin perder datos');
  it.todo('crece (rehash) al superar el factor de carga');
  it.todo('busca en tiempo constante promedio con 10.000 claves');
});

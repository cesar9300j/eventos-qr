// Pruebas pendientes de tus estructuras de datos (épica E3).
// Cuando implementes cada una, reemplaza `it.todo` por pruebas reales.
// Criterio de H8.1: al menos 20 pruebas unitarias en verde al final del semestre.

// Importamos las herramientas de Vitest que usaremos para probar.
// - describe: agrupa pruebas.
// - it: define una prueba individual.
// - expect: verifica que un resultado coincida con lo esperado.
import { describe, it, expect } from 'vitest';

// Importamos la clase DoublyLinkedList.
// Usamos .js porque TypeScript compila los .ts a .js al ejecutarse.
import { DoublyLinkedList } from '../../src/shared/structures/linked-list.js';

// Importamos la clase UndoRedoManager desde su archivo.
import { UndoRedoManager } from '../../src/shared/structures/undo-redo.js';

// Importamos la clase Queue (Cola) desde su archivo.
import { Queue } from '../../src/shared/structures/queue.js';

// Importamos la clase HashTable (Tabla Hash) desde su archivo.
import { HashTable } from '../../src/shared/structures/hash-table.js';


// ==========================================
// H3.1 - LISTA DOBLEMENTE ENLAZADA
// ==========================================

// Abrimos el "grupo" de pruebas para la Lista Doblemente Enlazada (H3.1).
describe('DoublyLinkedList (H3.1)', () => {

  // Primera prueba: verificar que se agregan bien al inicio y al final.
  it('append y prepend agregan al final y al inicio', () => {
    const list = new DoublyLinkedList<number>(); // Creamos una lista vacía de números.
    list.append(10);                             // Agregamos el 10 al final. -> [10].
    list.append(20);                             // Agregamos el 20 al final. -> [10, 20].
    list.prepend(5);                             // Agregamos el 5 al inicio. -> [5, 10, 20].
    expect(list.size).toBe(3);                   // "Espero que el tamaño de la lista sea exactamente 3".
    expect(list.toArray()).toEqual([5, 10, 20]); // "Espero que al convertir la lista a un arreglo, sea igual a [5, 10, 20]".
  });

  // Segunda prueba: verificar que se elimina un nodo por su índice.
  it('removeAt elimina por posición y reconecta los vecinos', () => {
    const list = new DoublyLinkedList<string>(); // 1. Preparamos: Creamos una lista de textos (strings).
    list.append("A");                            // [A]
    list.append("B");                            // [A, B]
    list.append("C");                            // [A, B, C]
    const removed = list.removeAt(1);            // 2. Acción: Borramos el índice 1 (que es la "B").
    expect(removed).toBe("B");                   // 3. Comprobación: ¿El método devolvió el dato borrado ("B")?
    expect(list.size).toBe(2);                   // ¿El tamaño bajó a 2?
    expect(list.toArray()).toEqual(["A", "C"]);  // ¿La lista quedó como ["A", "C"]?
  });

  // Tercera prueba: verificar que el método toArray recorre bien la lista.
  it('toArray recorre de inicio a fin', () => {
    const list = new DoublyLinkedList<number>(); // 1. Preparamos una lista de números.
    list.append(1);                              // [1] (al final).
    list.prepend(0);                             // [0, 1] (al inicio).
    list.append(2);                              // [0, 1, 2] (al final).
    expect(list.toArray()).toEqual([0, 1, 2]);   // 2. Comprobación: al pasarlo a arreglo normal, debe estar en ese orden.
  });

}); // Cerramos el grupo de pruebas de la lista.


// ==========================================
// H3.2 - GESTOR DE DESHACER/REHACER
// ==========================================

// Abrimos el "grupo" de pruebas para tu gestor de Deshacer/Rehacer (H3.2).
describe('UndoRedoManager (H3.2)', () => {

  // PRUEBA 1: Verifica el flujo básico de deshacer (LIFO). El último entra, el primero sale.
  it('guarda acciones y las deshace en orden inverso (LIFO)', () => {
    const manager = new UndoRedoManager<string>(); // Creamos un gestor vacío que manejará textos (strings).
    manager.record("Acción 1");                    // Registramos acción 1.
    manager.record("Acción 2");                    // Registramos acción 2.
    manager.record("Acción 3");                    // Registramos acción 3.

    // Al deshacer, debe devolver la Acción 3 (la última).
    // expect(...).toBe(...) significa "Espero que el resultado sea exactamente este".
    expect(manager.undo()).toBe("Acción 3");

    // Volvemos a deshacer. Ahora debe salir la Acción 2.
    expect(manager.undo()).toBe("Acción 2");

    // Comprobamos que aún queda algo por deshacer (la Acción 1).
    // .toBe(true) significa "Espero que esto sea verdadero".
    expect(manager.canUndo()).toBe(true);
  });

  // PRUEBA 2: Verifica que se puede recuperar lo deshecho.
  it('permite rehacer una acción deshecha', () => {
    const manager = new UndoRedoManager<string>();
    manager.record("Acción 1");
    manager.record("Acción 2");
    manager.undo();                          // Deshacemos la última acción (la Acción 2).
    expect(manager.canRedo()).toBe(true);     // Esperamos que el sistema diga que ahora sí se puede rehacer.
    expect(manager.redo()).toBe("Acción 2");  // Al rehacer, esperamos recuperar la Acción 2.
    expect(manager.canRedo()).toBe(false);    // Después de rehacer, la pila de rehacer debe estar vacía (false).
  });

  // PRUEBA 3: Verificar que al registrar algo nuevo, se borra la historia de rehacer.
  it('vacía la pila de rehacer si se registra una nueva acción', () => {
    const manager = new UndoRedoManager<string>();
    manager.record("Acción 1");
    manager.record("Acción 2");
    manager.undo();                      // Deshacemos la Acción 2.
    expect(manager.canRedo()).toBe(true); // Confirmamos que hay algo para rehacer.
    manager.record("Acción 3");          // 2. El usuario hace algo completamente nuevo.
    // Al hacer algo nuevo, la historia cambia. Ya no podemos rehacer la Acción 2.
    expect(manager.canRedo()).toBe(false); // Esperamos que lo que estaba en rehacer se haya borrado (false).
  });

}); // Cerramos el grupo de pruebas del gestor.


// ==========================================
// H3.3 - COLA
// ==========================================

describe('Queue (H3.3)', () => {

  // PRUEBA 1: Verifica el orden FIFO (First In, First Out).
  it('dequeue devuelve en el mismo orden en que entraron (FIFO)', () => {
    // 1. Creamos una cola vacía que guardará textos (strings).
    const queue = new Queue<string>();

    // 2. Metemos tres elementos en orden (simulando turnos de atención).
    queue.enqueue("Turno 1");
    queue.enqueue("Turno 2");
    queue.enqueue("Turno 3");

    // 3. Al sacar (dequeue), el primero que entró ("Turno 1") debe ser el primero en salir.
    expect(queue.dequeue()).toBe("Turno 1");

    // 4. Luego, al volver a sacar, debe salir el "Turno 2".
    expect(queue.dequeue()).toBe("Turno 2");

    // 5. Comprobamos que `peek` nos muestre al que sigue en la fila sin sacarlo (debe ser el "Turno 3").
    expect(queue.peek()).toBe("Turno 3");
  });

  // PRUEBA 2: Verifica el rendimiento O(1) con 100.000 elementos.
  it('dequeue es O(1) con 100.000 elementos', () => {
    // 1. Creamos una cola vacía que guardará números.
    const queue = new Queue<number>();
    const cantidad = 100000; // Definimos la cantidad de elementos para la prueba.

    // 2. Llenamos la cola usando un bucle for (para no escribir 100.000 líneas).
    // Esto mete los números del 0 al 99.999.
    for (let i = 0; i < cantidad; i++) {
      queue.enqueue(i);
    }

    // 3. Comprobamos que efectivamente se llenó con los 100.000 elementos.
    expect(queue.size).toBe(cantidad);

    // 4. Medimos el tiempo que tarda en sacar el primer elemento.
    const startTime = performance.now(); // Guarda el tiempo exacto de inicio.
    const firstItem = queue.dequeue();   // Saca al primer elemento (el número 0).
    const endTime = performance.now();   // Guarda el tiempo exacto de finalización.

    // 5. Verificaciones de que el elemento sacado sea el correcto.
    expect(firstItem).toBe(0); // El primer elemento que metimos fue el 0.

    // 6. Verificamos que el tamaño de la cola bajó correctamente.
    expect(queue.size).toBe(cantidad - 1); // El tamaño bajó a 99.999.

    // 7. Verificamos que el tiempo de ejecución fue menor a 1 milisegundo.
    // Si hubiéramos usado un arreglo con shift(), esto habría tardado mucho más.
    const timeTaken = endTime - startTime;
    expect(timeTaken).toBeLessThan(1);
  });

});


// ==========================================
// H3.4 - TABLA HASH
// ==========================================

describe('HashTable (H3.4)', () => {

  // PRUEBA 1: Guardar y recuperar valores básicos.
  it('set y get guardan y recuperan por clave', () => {
    const table = new HashTable<string>(); // Creamos una tabla vacía.

    // Guardamos dos valores diferentes.
    table.set("usuario1", "Cesar");
    table.set("usuario2", "Maria");

    // Verificamos que los recupere correctamente.
    expect(table.get("usuario1")).toBe("Cesar");
    expect(table.get("usuario2")).toBe("Maria");

    // Verificamos que una clave que no existe devuelva undefined.
    expect(table.get("usuario3")).toBe(undefined);

    // Verificamos que el tamaño sea 2.
    expect(table.size).toBe(2);
  });

  // PRUEBA 2: Manejo de colisiones (cuando dos claves caen en el mismo cajón).
  it('resuelve colisiones sin perder datos', () => {
    const table = new HashTable<number>();

    // Insertamos 100 elementos. Al ser más de 64 (la capacidad inicial),
    // forzamos a que haya colisiones en varios cajones.
    for (let i = 0; i < 100; i++) {
      table.set("clave_" + i, i);
    }

    // Verificamos que el tamaño sea exactamente 100 (no se perdió ninguno).
    expect(table.size).toBe(100);

    // Verificamos que podamos recuperar el primero y el último.
    expect(table.get("clave_0")).toBe(0);
    expect(table.get("clave_99")).toBe(99);
  });

  // PRUEBA 3: Rehash (expansión de la tabla).
  it('crece (rehash) al superar el factor de carga', () => {
    const table = new HashTable<string>();

    // Insertamos 49 elementos. (49 / 64 = 0.76).
    // Al pasar de 0.75, la tabla debería duplicar su tamaño automáticamente.
    for (let i = 0; i < 49; i++) {
      table.set("k" + i, "v" + i);
    }

    // Verificamos que el tamaño sea 49 y que los datos se mantengan.
    expect(table.size).toBe(49);
    expect(table.get("k0")).toBe("v0");
    expect(table.get("k48")).toBe("v48");
  });

  // PRUEBA 4: Rendimiento con 10.000 registros (Requisito del profesor).
  it('busca en tiempo constante promedio con 10.000 claves', () => {
    const table = new HashTable<number>();
    const cantidad = 10000; // 10.000 registros.

    // 1. Insertamos los 10.000 registros.
    for (let i = 0; i < cantidad; i++) {
      table.set("id_" + i, i);
    }
    expect(table.size).toBe(cantidad);

    // 2. Medimos el tiempo de búsqueda de 10.000 registros.
    const startTime = performance.now(); // Inicia el cronómetro.

    for (let i = 0; i < cantidad; i++) {
      table.get("id_" + i); // Buscamos cada uno de los 10.000.
    }

    const endTime = performance.now(); // Detiene el cronómetro.
    const timeTaken = endTime - startTime; // Calcula el tiempo total.

    // 3. Verificamos que el tiempo total sea menor a 50 milisegundos.
    // (Si no tuviéramos función hash o colisiones bien manejadas, tardaría muchísimo más).
    expect(timeTaken).toBeLessThan(50);
  });

});
// Historia H3.4 · Tabla hash con manejo de colisiones. Escríbela a mano.
// NO uses Map ni objetos como diccionario por dentro: el punto es construir la tuya.
//
// Pasos sugeridos:
//   1. Un arreglo de "cubetas" (buckets) de tamaño fijo, por ejemplo 64.
//   2. Una función hash que convierta la clave (texto) en un índice de ese arreglo.
//   3. Colisiones por encadenamiento: cada cubeta guarda una lista de pares [clave, valor].
//   4. Cuando el factor de carga (elementos / cubetas) pase de 0.75, duplica el arreglo
//      y reubica todo (rehash).
//
// Criterio de aceptación: búsqueda en tiempo constante promedio con 10.000 registros.

// 'export' permite importar esta clase desde otros archivos.
// <V> es un genérico: el valor que guardaremos puede ser de cualquier tipo V.
export class HashTable<V> {
  // 1. Los "cajones" del archivador.
  // Es un arreglo de arreglos de pares [clave, valor].
  // Desglose del tipo:
  // - [string, V]: una tupla de dos elementos (clave texto, valor V).
  // - Array<[string, V]>: una lista de esas tuplas (para colisiones).
  // - Array<Array<[string, V]>>: el arreglo principal de cubetas.
  // 'private' significa que solo esta clase puede usar esta propiedad.
  private buckets: Array<Array<[string, V]>>;

  // 2. La cantidad de cajones que tiene el archivador. Empezamos con 64.
  private capacity: number;

  // 3. El contador de cuántos elementos hemos guardado en total.
  private length: number;

  // 4. El constructor se ejecuta al crear la tabla con 'new HashTable()'.
  constructor() {
    this.capacity = 64; // Empezamos con 64 cubetas.
    this.length = 0;    // No hay elementos al principio.

    // Creamos el arreglo de buckets con 64 cubetas vacías.
    // Array.from({ length: 64 }, () => []) genera un arreglo de 64 elementos,
    // donde la función flecha () => [] crea un arreglo vacío para cada posición.
    this.buckets = Array.from({ length: this.capacity }, () => []);
  }

  // 5. La función hash: convierte un texto (la clave) en un número de cajón (índice).
  // 'private' porque es un cálculo interno que no debe usarse desde fuera.
  private hash(key: string): number {
    let hashValue = 0; // Empezamos en 0.

    // Recorremos cada letra de la clave (ej. "abc").
    for (let i = 0; i < key.length; i++) {
      // charCodeAt(i) obtiene el código numérico de la letra (ej. la 'a' es 97).
      // Multiplicamos el acumulado por 31 (primo común en hashes) y sumamos el código.
      // El % (módulo) con this.capacity mantiene el resultado entre 0 y capacity-1,
      // así siempre apuntamos a una cubeta válida y evitamos números gigantes.
      hashValue = (hashValue * 31 + key.charCodeAt(i)) % this.capacity;
    }

    // Devolvemos el índice calculado (entre 0 y capacity-1).
    return hashValue;
  }

  // Método para guardar un valor asociado a una clave.
  // Recibe key (texto) y value (V). No devuelve nada (: void).
  set(key: string, value: V): void {
    // 1. Calculamos en qué cajón (índice) debe ir esta clave.
    const index = this.hash(key);

    // 2. Sacamos ese cajón específico (que es un arreglo de pares [clave, valor]).
    const bucket = this.buckets[index];

    // 3. Revisamos si la clave ya existe en este cajón (para actualizarla, no duplicarla).
    for (let i = 0; i < bucket.length; i++) {
      // bucket[i] es un par [clave, valor].
      // bucket[i][0] es la clave, bucket[i][1] es el valor.
      if (bucket[i][0] === key) {
        // La clave ya existe: solo actualizamos su valor.
        bucket[i][1] = value;
        // 'return' sale de la función sin ejecutar el resto.
        return;
      }
    }

    // 4. Si el bucle terminó y no encontramos la clave, significa que es nueva.
    // La agregamos al final de este cajón como un nuevo par [clave, valor].
    bucket.push([key, value]);

    // 5. Aumentamos el contador de elementos.
    this.length++;

    // 6. Revisar el factor de carga (elementos / cubetas).
    const factorDeCarga = this.length / this.capacity;

    // Si supera 0.75, la tabla está demasiado llena: duplicamos y reubicamos.
    if (factorDeCarga > 0.75) {
      this.rehash();
    }
  }

  // Método para expandir la tabla y reubicar los elementos.
  // 'private' porque es un mantenimiento interno.
  private rehash(): void {
    // 1. Guardamos los cajones viejos en una variable temporal.
    const oldBuckets = this.buckets;

    // 2. Duplicamos la capacidad (de 64 a 128, luego a 256, etc.).
    this.capacity = this.capacity * 2;

    // 3. Creamos cajones nuevos y vacíos con la nueva capacidad.
    this.buckets = Array.from({ length: this.capacity }, () => []);

    // 4. Reiniciamos el contador porque los reinsertaremos.
    this.length = 0;

    // 5. Recorremos los cajones viejos y volvemos a insertar todo.
    // 'for (const bucket of oldBuckets)' recorre cada arreglo de pares.
    for (const bucket of oldBuckets) {
      // '[key, value]' es destructuring: sacamos la clave y el valor de cada par.
      for (const [key, value] of bucket) {
        // Volvemos a insertar usando set().
        // Como la capacidad se duplicó, el factor de carga baja y no se vuelve a llamar
        // a rehash() en medio de este proceso.
        this.set(key, value);
      }
    }
  }

  // Método para buscar un valor usando su clave.
  // Devuelve el valor (V) o undefined si la clave no existe.
  get(key: string): V | undefined {
    // 1. Calculamos el cajón donde debería estar la clave.
    const index = this.hash(key);
    const bucket = this.buckets[index];

    // 2. Buscamos la clave dentro de ese cajón (recorriendo posibles colisiones).
    for (let i = 0; i < bucket.length; i++) {
      if (bucket[i][0] === key) {
        // Encontrada: devolvemos su valor (segundo elemento del par).
        return bucket[i][1];
      }
    }

    // 3. Si recorrimos todo el cajón y no estaba, devolvemos undefined.
    return undefined;
  }

  // Método para verificar si una clave existe en la tabla.
  // Devuelve true si existe, false si no.
  has(key: string): boolean {
    // Si get() devuelve algo distinto de undefined, la clave existe.
    return this.get(key) !== undefined;
  }

  // Método para eliminar un elemento usando su clave.
  // Devuelve true si lo eliminó, false si la clave no existía.
  delete(key: string): boolean {
    const index = this.hash(key); // Calculamos el cajón.
    const bucket = this.buckets[index]; // Sacamos el cajón.

    // Recorremos el cajón buscando la clave.
    for (let i = 0; i < bucket.length; i++) {
      if (bucket[i][0] === key) {
        // 'splice(i, 1)' borra 1 elemento desde la posición i.
        bucket.splice(i, 1);

        // Reducimos el contador.
        this.length--;

        // Retornamos true porque sí la eliminamos.
        return true;
      }
    }

    // Si terminamos el bucle y no estaba, retornamos false.
    return false;
  }

  // Getter: permite leer 'tabla.size' como si fuera una propiedad.
  // Devuelve el número de elementos guardados.
  get size(): number {
    return this.length;
  }
}
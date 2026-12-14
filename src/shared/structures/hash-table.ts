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

export class HashTable<V> {
  // 1. Los "cajones" del archivador. Es un arreglo que contiene arreglos de pares [clave, valor].
  // Cada cajón manejará las colisiones guardando una lista de pares.
  private buckets: Array<Array<[string, V]>>;
  
  // 2. La cantidad de cajones que tiene el archivador. Empezamos con 64 (como sugiere el profesor).
  private capacity: number;
  
  // 3. El contador de cuántos elementos hemos guardado en total.
  private length: number;

  // 4. El constructor se ejecuta al crear la tabla.
  constructor() {
    this.capacity = 64; // Empezamos con 64 cubetas.
    this.length = 0;    // No hay elementos al principio.
    
    // Creamos el arreglo de buckets con 64 espacios vacíos.
    // El bucle crea un arreglo vacío [] en cada posición del 0 al 63.
    this.buckets = Array.from({ length: this.capacity }, () => []);
  }

  // 5. La función hash: convierte un texto (la clave) en un número de cajón (índice).
  private hash(key: string): number {
    let hashValue = 0; // Empezamos en 0.
    
    // Recorremos cada letra de la clave (ej. "abc").
    for (let i = 0; i < key.length; i++) {
      // charCodeAt(i) obtiene el código numérico de la letra (ej. la 'a' es 97).
      // Multiplicamos por 31 (un número primo común en hashes) y sumamos al total.
      hashValue = (hashValue * 31 + key.charCodeAt(i)) % this.capacity;
    }
    
    // El operador % (módulo) asegura que el número resultante siempre esté entre 0 y 63.
    // Así nos aseguramos de que apunte a un cajón válido.
    return hashValue;
  }
  
    // Método para guardar un valor asociado a una clave.
  set(key: string, value: V): void {
    // 1. Calculamos en qué cajón (índice) debe ir esta clave.
    const index = this.hash(key);
    // 2. Sacamos ese cajón específico (que es un arreglo de pares [clave, valor]).
    const bucket = this.buckets[index];

    // 3. Revisamos si la clave ya existe en este cajón (para actualizarla).
    for (let i = 0; i < bucket.length; i++) {
      // Si la clave en la posición i es igual a la que queremos guardar...
      if (bucket[i][0] === key) {
        // ...solo actualizamos su valor y salimos de la función.
        bucket[i][1] = value;
        return;
      }
    }

    // 4. Si el bucle terminó y no encontramos la clave, significa que es nueva.
    // La agregamos al final de este cajón como un nuevo par [clave, valor].
    bucket.push([key, value]);
    
    // 5. Aumentamos el contador de elementos.
    this.length++;

    // 6. NUEVO: Revisar el factor de carga
    const factorDeCarga = this.length / this.capacity;
    // Si el factor de carga supera 0.75, la tabla se llena demasiado y hacemos rehash.
    if (factorDeCarga > 0.75) {
      this.rehash();
    }
  } // <-- Aquí termina el método set

    // Método para expandir la tabla y reubicar los elementos.
  private rehash(): void {
    // 1. Guardamos los cajones viejos en una variable.
    const oldBuckets = this.buckets;
    
    // 2. Duplicamos la capacidad (de 64 a 128).
    this.capacity = this.capacity * 2;
    
    // 3. Creamos cajones nuevos y vacíos.
    this.buckets = Array.from({ length: this.capacity }, () => []);
    
    // 4. Reiniciamos el contador.
    this.length = 0;

    // 5. Recorremos los cajones viejos y volvemos a insertar todo.
    for (const bucket of oldBuckets) {
      for (const [key, value] of bucket) {
        this.set(key, value);
      }
    }
  }

  // Método para buscar un valor usando su clave.
  get(key: string): V | undefined {
    // 1. Calculamos el cajón donde debería estar la clave.
    const index = this.hash(key);
    const bucket = this.buckets[index];

    // 2. Buscamos la clave en ese cajón.
    for (let i = 0; i < bucket.length; i++) {
      if (bucket[i][0] === key) {
        // Si la encontramos, devolvemos su valor (el segundo elemento del par).
        return bucket[i][1];
      }
    }
    // 3. Si recorrimos todo el cajón y no estaba, devolvemos undefined (no existe).
    return undefined;
  }
    
  // Método para verificar si una clave existe en la tabla.
  has(key: string): boolean {
    // Buscamos el valor. Si es diferente a undefined, es porque la clave existe.
    return this.get(key) !== undefined;
  }

  // Método para eliminar un elemento usando su clave.
  delete(key: string): boolean {
    const index = this.hash(key); // Calculamos el cajón.
    const bucket = this.buckets[index]; // Sacamos el cajón.

    // Recorremos el cajón buscando la clave.
    for (let i = 0; i < bucket.length; i++) {
      if (bucket[i][0] === key) {
        // Si la encontramos, la borramos del arreglo usando 'splice'.
        // splice(i, 1) significa: "desde la posición i, borra 1 elemento".
        bucket.splice(i, 1);
        this.length--; // Reducimos el contador.
        return true;   // Retornamos true porque sí la eliminamos.
      }
    }
    // Si terminamos el bucle y no estaba, retornamos false.
    return false; 
  }

  // Getter para obtener el tamaño de la tabla.
  get size(): number {
    return this.length;
  }

}



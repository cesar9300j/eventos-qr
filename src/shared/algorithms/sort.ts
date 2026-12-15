// Algoritmos de ordenamiento (Unidad 2 · épica E4).
// Todos reciben una función de comparación, igual que Array.prototype.sort:
//   compare(a, b) < 0  → a va antes que b
//   compare(a, b) > 0  → b va antes que a
//   compare(a, b) = 0  → da igual
// Y todos devuelven un arreglo NUEVO: no modifican el original.

export type Compare<T> = (a: T, b: T) => number;

/**
 * EJEMPLO RESUELTO · Burbuja. O(n²). Sirve como línea base en el benchmark (H4.3).
 * Recorre el arreglo intercambiando vecinos desordenados; si en una pasada no hubo
 * intercambios, ya está ordenado y se detiene antes.
 */
export function bubbleSort<T>(items: readonly T[], compare: Compare<T>): T[] {
  const result = [...items];
  for (let end = result.length - 1; end > 0; end--) {
    let swapped = false;
    for (let i = 0; i < end; i++) {
      if (compare(result[i] as T, result[i + 1] as T) > 0) {
        [result[i], result[i + 1]] = [result[i + 1] as T, result[i] as T];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return result;
}

/** Historia H4.1 · Mergesort. O(n log n) y estable. Escríbelo a mano. */
export function mergeSort<T>(items: readonly T[], compare: Compare<T>): T[] {
  // Caso base: si el arreglo tiene 0 o 1 elemento, ya está ordenado.
  // Devolvemos una COPIA con [...items] para no devolver el mismo arreglo original.
  if (items.length <= 1) {
    return [...items];
  }

  // Calculamos el punto medio del arreglo para dividirlo en dos mitades.
  const middle = Math.floor(items.length / 2);

  // Mitad izquierda: desde el inicio hasta el medio (sin incluirlo).
  // slice(0, middle) crea un arreglo nuevo, no modifica el original.
  const left = mergeSort(items.slice(0, middle), compare);

  // Mitad derecha: desde el medio hasta el final.
  // slice(middle) crea un arreglo nuevo con los elementos restantes.
  const right = mergeSort(items.slice(middle), compare);

  // Combinamos las dos mitades ya ordenadas en un solo arreglo ordenado.
  return merge(left, right, compare);
}

// Función auxiliar (no se exporta) que une dos arreglos YA ordenados en uno solo.
// Es la parte que garantiza la ESTABILIDAD: si dos elementos son iguales,
// el que viene de la izquierda se coloca primero.
function merge<T>(left: readonly T[], right: readonly T[], compare: Compare<T>): T[] {
  // Arreglo donde iremos guardando el resultado ordenado.
  const result: T[] = [];

  // Índice para recorrer el arreglo izquierdo.
  let i = 0;

  // Índice para recorrer el arreglo derecho.
  let j = 0;

  // Mientras ambos arreglos tengan elementos sin procesar, comparamos.
  while (i < left.length && j < right.length) {
    // Comparamos el elemento actual de la izquierda con el de la derecha.
    // Si compare devuelve <= 0, el de la izquierda va primero (o son iguales).
    // El <= es clave para la estabilidad: en empate gana el que ya estaba antes.
    if (compare(left[i] as T, right[j] as T) <= 0) {
      // Agregamos el elemento de la izquierda al resultado.
      result.push(left[i] as T);
      // Avanzamos el índice de la izquierda.
      i++;
    } else {
      // Si el de la derecha es menor, lo agregamos primero.
      result.push(right[j] as T);
      // Avanzamos el índice de la derecha.
      j++;
    }
  }

  // Si quedaron elementos en la izquierda, los copiamos al final.
  while (i < left.length) {
    result.push(left[i] as T);
    i++;
  }

  // Si quedaron elementos en la derecha, los copiamos al final.
  while (j < right.length) {
    result.push(right[j] as T);
    j++;
  }

  // Devolvemos el arreglo combinado y ordenado.
  return result;
}

/** Historia H4.1 · Quicksort. O(n log n) en promedio. Escríbelo a mano. */
export function quickSort<T>(items: readonly T[], compare: Compare<T>): T[] {
  // Caso base: si el arreglo tiene 0 o 1 elemento, ya está ordenado.
  // Devolvemos una COPIA con [...items] para no devolver el mismo arreglo original.
  if (items.length <= 1) {
    return [...items];
  }

  // Elegimos el pivote en el MEDIO del arreglo (no el primero ni el último).
  // ¿Por qué el medio? Si el arreglo YA viene ordenado y elegimos el primero/último,
  // las particiones quedarían desbalanceadas (una vacía y otra con n-1 elementos),
  // cayendo en el peor caso O(n²). Con el pivote en el medio, un arreglo ordenado
  // se parte por la mitad → O(n log n), que es lo que exige la prueba.
  // El "as T" le dice a TypeScript que ese índice existe (ya verificamos length > 1).
  const pivot = items[Math.floor(items.length / 2)] as T;

  // Particionamos el arreglo en 3 grupos usando filter.
  // filter crea un arreglo nuevo con los elementos que cumplen la condición.

  // Grupo 1: elementos MENORES que el pivote (van a la izquierda al ordenar).
  const left = items.filter((x) => compare(x, pivot) < 0);

  // Grupo 2: elementos IGUALES al pivote (ya están en su lugar final).
  // Nota: el propio pivote cae aquí, porque compare(pivot, pivot) === 0.
  const middle = items.filter((x) => compare(x, pivot) === 0);

  // Grupo 3: elementos MAYORES que el pivote (van a la derecha al ordenar).
  const right = items.filter((x) => compare(x, pivot) > 0);

  // Ordenamos recursivamente izquierda y derecha, y unimos:
  // [izquierda ordenada] + [iguales al pivote, ya ordenados] + [derecha ordenada].
  // Los "..." es el spread operator: esparce los elementos de cada arreglo en el nuevo.
  return [...quickSort(left, compare), ...middle, ...quickSort(right, compare)];
}

/**
 * Historia H4.2 · Búsqueda binaria. O(log n).
 * REQUIERE que `items` esté ordenado según `compare` (si no, el resultado no es válido).
 * Devuelve el ÍNDICE de `target` si lo encuentra, o -1 si no está.
 */
export function binarySearch<T>(items: readonly T[], target: T, compare: Compare<T>): number {
  // Puntero al inicio del rango que todavía estamos considerando.
  let left = 0;

  // Puntero al final del rango (último índice válido).
  let right = items.length - 1;

  // Mientras el rango tenga al menos un elemento por revisar (left <= right).
  // Si left supera a right, ya descartamos todo → no está el elemento.
  while (left <= right) {
    // Calculamos el índice del medio del rango actual.
    // Math.floor redondea hacia abajo para que sea entero.
    const middle = Math.floor((left + right) / 2);

    // Comparamos el elemento del medio con el target usando la misma
    // función de comparación que usamos en los algoritmos de ordenamiento.
    // cmp < 0 → items[middle] va antes que target (es MENOR).
    // cmp > 0 → items[middle] va después que target (es MAYOR).
    // cmp = 0 → son iguales, ¡lo encontramos!
    const cmp = compare(items[middle] as T, target);

    // Si son iguales, encontramos el target: devolvemos su índice.
    if (cmp === 0) {
      return middle;
    }

    // Si items[middle] es MENOR que target, el target solo puede estar
    // a la derecha del medio (el arreglo está ordenado).
    // Descartamos toda la mitad izquierda moviendo left.
    if (cmp < 0) {
      left = middle + 1;
    } else {
      // Si items[middle] es MAYOR que target, el target solo puede estar
      // a la izquierda del medio. Descartamos toda la mitad derecha.
      right = middle - 1;
    }
  }

  // Si salimos del ciclo sin encontrarlo, el target no está en el arreglo.
  return -1;
}


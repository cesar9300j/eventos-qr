// Pruebas de ordenamiento y búsqueda.
// Las marcadas con `it.todo` son tuyas: cuando implementes el algoritmo, cambia
// `it.todo('…')` por `it('…', () => { … })` y escribe la prueba.
import { describe, expect, it } from 'vitest';
// Importamos los 4 algoritmos: burbuja (ejemplo), mergeSort, quickSort y binarySearch.
import { bubbleSort, binarySearch, mergeSort, quickSort } from '../../src/shared/algorithms/sort.ts';

const byNumber = (a: number, b: number) => a - b;

describe('bubbleSort (ejemplo resuelto)', () => {
  it('ordena números de menor a mayor', () => {
    expect(bubbleSort([5, 3, 8, 1, 9, 2], byNumber)).toEqual([1, 2, 3, 5, 8, 9]);
  });

  it('no modifica el arreglo original', () => {
    const original = [3, 1, 2];
    bubbleSort(original, byNumber);
    expect(original).toEqual([3, 1, 2]);
  });

  it('maneja arreglos vacíos, de un elemento y con repetidos', () => {
    expect(bubbleSort([], byNumber)).toEqual([]);
    expect(bubbleSort([7], byNumber)).toEqual([7]);
    expect(bubbleSort([2, 1, 2, 1], byNumber)).toEqual([1, 1, 2, 2]);
  });

  it('ordena objetos por cualquier criterio', () => {
    const people = [{ name: 'Ana', age: 30 }, { name: 'Luis', age: 21 }];
    expect(bubbleSort(people, (a, b) => a.age - b.age).map((p) => p.name)).toEqual(['Luis', 'Ana']);
  });
});

describe('mergeSort (H4.1)', () => {
  // Prueba 1: ordena números de menor a mayor usando el comparador byNumber.
  it('ordena números de menor a mayor', () => {
    // Llamamos a mergeSort con un arreglo desordenado y comparador numérico.
    expect(mergeSort([5, 3, 8, 1, 9, 2], byNumber)).toEqual([1, 2, 3, 5, 8, 9]);
  });

  // Prueba 2: verifica que mergeSort es ESTABLE.
  // "Estable" significa que si dos elementos son iguales según el criterio,
  // conservan el orden en que aparecían en el arreglo original.
  it('es estable: los elementos iguales conservan su orden original', () => {
    // Creamos personas con edades repetidas (20) y nombres distintos.
    // El orden original entre las de edad 20 es: Ana, Luis, Marta.
    const people = [
      { name: 'Ana', age: 20 },
      { name: 'Luis', age: 20 },
      { name: 'Marta', age: 20 },
      { name: 'Pedro', age: 10 },
    ];
    // Ordenamos por edad (Pedro va primero; los de 20 después).
    const result = mergeSort(people, (a, b) => a.age - b.age);
    // Si es estable, entre los de edad 20 debe mantenerse Ana, Luis, Marta.
    expect(result.map((p) => p.name)).toEqual(['Pedro', 'Ana', 'Luis', 'Marta']);
  });

  // Prueba 3: compara mergeSort contra el sort nativo con 10.000 números al azar.
  it('da el mismo resultado que Array.prototype.sort con 10.000 números al azar', () => {
    // Generamos 10.000 números pseudoaleatorios entre 0 y 99.999.
    // Array.from crea el arreglo; length: 10000 indica la cantidad de elementos.
    const random = Array.from({ length: 10000 }, () => Math.floor(Math.random() * 100000));
    // Copia del arreglo ordenada con el sort nativo (para comparar).
    const expected = [...random].sort(byNumber);
    // Resultado de nuestro mergeSort.
    const actual = mergeSort(random, byNumber);
    // Deben ser exactamente iguales.
    expect(actual).toEqual(expected);
  });
});

describe('quickSort (H4.1)', () => {
  // Prueba 1: ordena números de menor a mayor usando el comparador byNumber.
  it('ordena números de menor a mayor', () => {
    // Llamamos a quickSort con un arreglo desordenado y comparador numérico.
    expect(quickSort([5, 3, 8, 1, 9, 2], byNumber)).toEqual([1, 2, 3, 5, 8, 9]);
  });

  // Prueba 2: verifica que quickSort NO se degrada con un arreglo YA ordenado.
  // ¿Por qué esta prueba? Si eligiéramos el primer o último elemento como pivote,
  // un arreglo ya ordenado caería en el peor caso O(n²) y tardaría muchísimo.
  // Con el pivote en el MEDIO, las particiones son balanceadas → O(n log n).
  it('no se degrada con un arreglo ya ordenado de 10.000 elementos', () => {
    // Creamos un arreglo de 10.000 números YA ordenados (0, 1, 2, ..., 9999).
    // Array.from genera el arreglo; el segundo parámetro es (_, i) => i,
    // donde "i" es el índice (0..9999), así queda ordenado de entrada.
    const sorted = Array.from({ length: 10000 }, (_, i) => i);

    // Tomamos el tiempo antes de ordenar con performance.now() (en milisegundos).
    // performance es una API global de Node/JS para medir tiempos de alta precisión.
    const start = performance.now();

    // Ejecutamos quickSort sobre el arreglo ya ordenado.
    const result = quickSort(sorted, byNumber);

    // Tomamos el tiempo después de ordenar.
    const elapsed = performance.now() - start;

    // Verificamos que el resultado esté efectivamente ordenado
    // (los extremos deben ser 0 y 9999, y la longitud debe ser 10000).
    expect(result.length).toBe(10000);
    expect(result[0]).toBe(0);
    expect(result[result.length - 1]).toBe(9999);

    // Verificamos que el tiempo sea razonable.
    // Con pivote al medio y 10.000 elementos, debería tardar muy pocos ms.
    // Usamos un umbral holgado (1000 ms) para no ser frágiles ante PCs lentas;
    // con pivote mal elegido (peor caso O(n²)) esto superaría ampliamente el umbral.
    expect(elapsed).toBeLessThan(1000);
  });
});

describe('binarySearch (H4.2)', () => {
  // Prueba 1: encuentra el índice de un elemento que SÍ está en el arreglo.
  // Importante: binarySearch REQUIERE un arreglo ordenado. Por eso usamos uno ya ordenado.
  it('encuentra el índice de un elemento existente', () => {
    // Arreglo ordenado de entrada (requisito de binarySearch).
    const sorted = [1, 2, 3, 5, 8, 9, 12, 15, 20];
    // Buscamos el 9. Debe estar en el índice 5 (contando desde 0).
    expect(binarySearch(sorted, 9, byNumber)).toBe(5);
    // Buscamos el primero (1). Debe estar en el índice 0.
    expect(binarySearch(sorted, 1, byNumber)).toBe(0);
    // Buscamos el último (20). Debe estar en el índice 8.
    expect(binarySearch(sorted, 20, byNumber)).toBe(8);
  });

  // Prueba 2: devuelve -1 cuando el elemento NO está en el arreglo.
  it('devuelve -1 si el elemento no está', () => {
    // Mismo arreglo ordenado.
    const sorted = [1, 2, 3, 5, 8, 9, 12, 15, 20];
    // Buscamos un número que no existe (4). Debe devolver -1.
    expect(binarySearch(sorted, 4, byNumber)).toBe(-1);
    // Buscamos uno menor que el primero (0). Debe devolver -1.
    expect(binarySearch(sorted, 0, byNumber)).toBe(-1);
    // Buscamos uno mayor que el último (100). Debe devolver -1.
    expect(binarySearch(sorted, 100, byNumber)).toBe(-1);
  });
});

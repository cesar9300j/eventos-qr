// ========================================
// benchmark.ts — Benchmark de ordenamiento (H4.3)
// ========================================
// Mide cuánto tarda cada algoritmo con 1.000, 10.000 y 100.000 números al azar.
// Ejecutar con:  npm run bench
// Los resultados se copian a docs/benchmark.md (tabla + gráfico + Big-O).

// performance: módulo de Node con utilidades de medición de alta precisión.
// performance.now() devuelve milisegundos con decimales (sub-ms).
import { performance } from 'node:perf_hooks';
// Algoritmos a comparar (más el tipo Compare para el comparador numérico).
import { bubbleSort, mergeSort, quickSort, type Compare } from './sort.ts';

// --- TIPOS ---
// Sorter: forma que debe tener cualquier función de ordenamiento a comparar.
// Recibe un array readonly (no se modifica) + un comparador, y devuelve un array nuevo.
type Sorter = (items: readonly number[], compare: Compare<number>) => number[];

// --- CONFIGURACIÓN ---
// Comparador numérico ascendente (igual que el de sort.ts).
const byNumber: Compare<number> = (a, b) => a - b;
// Los 3 tamaños de arreglo a probar (1 mil, 10 mil, 100 mil).
const sizes = [1_000, 10_000, 100_000];

// --- ALGORITMOS A MEDIR ---
// Objeto que asocia un nombre legible con la función que se va a medir.
// La línea "Array.prototype.sort" envuelve al sort nativo para que tenga la misma
// firma que Sorter: copia el array ([...items]) y lo ordena con el comparador.
const algorithms: Record<string, Sorter> = {
  'Burbuja (O(n²))': bubbleSort,
  'Mergesort': mergeSort,
  'Quicksort': quickSort,
  'Array.prototype.sort': (items, compare) => [...items].sort(compare),
};

// --- GENERADOR DE DATOS ---
// Crea un array de `count` números aleatorios entre 0 y 999.999.
// Array.from({ length: count }, fn) crea un array de esa longitud y llama a fn
// por cada posición; el valor devuelto por fn es el elemento.
function randomNumbers(count: number): number[] {
  return Array.from({ length: count }, () => Math.floor(Math.random() * 1_000_000));
}

// --- MEDIDOR ---
// Ejecuta `sort(data, byNumber)` y devuelve un string con el tiempo en ms (ej. "12.3 ms").
// Si el algoritmo tira error (por ejemplo "Pendiente: H4.1" de un stub), devuelve
// "pendiente" en vez de romper el benchmark completo.
function measure(sort: Sorter, data: readonly number[]): string {
  try {
    // Marca de tiempo ANTES de ejecutar el algoritmo.
    const start = performance.now();
    // Ejecuta el algoritmo (el resultado se descarta: solo importa el tiempo).
    sort(data, byNumber);
    // Diferencia = milisegundos que tardó. toFixed(1) redondea a 1 decimal.
    return `${(performance.now() - start).toFixed(1)} ms`;
  } catch {
    // Si el algoritmo no está implementado todavía, devolvemos este texto.
    return 'pendiente';
  }
}

// --- TABLA DE RESULTADOS ---
// table es un objeto doble: table[tamaño][algoritmo] = "X.X ms".
// Record<string, Record<string, string>>: dos niveles de claves string.
const table: Record<string, Record<string, string>> = {};

// Loop externo: por cada tamaño (1.000, 10.000, 100.000)...
for (const size of sizes) {
  // Genera UN conjunto de datos aleatorios de ese tamaño.
  // El mismo arreglo se usa para todos los algoritmos → comparación justa.
  const data = randomNumbers(size);
  // row acumula los resultados de los 4 algoritmos para este tamaño.
  const row: Record<string, string> = {};

  // Loop interno: por cada [nombre, función] del objeto algorithms...
  // Object.entries(algorithms) convierte { 'Mergesort': mergeSort, ... } en
  // [ ['Mergesort', mergeSort], ... ].
  for (const [name, sort] of Object.entries(algorithms)) {
    // Caso especial: Burbuja con 100.000 elementos tardaría varios minutos
    // (O(n²) con 100k ≈ 100× el tiempo de 10k). Lo saltamos para no colgar.
    // name.startsWith('Burbuja') detecta la clave; size > 10_000 filtra los grandes.
    row[name] = name.startsWith('Burbuja') && size > 10_000
      ? 'omitido'
      : measure(sort, data);
  }

  // Guarda la fila en la tabla con el tamaño formateado (ej. "1.000 elementos").
  // toLocaleString('es-VE') usa el formato venezolano: punto como separador de miles.
  table[`${size.toLocaleString('es-VE')} elementos`] = row;
}

// --- IMPRESIÓN ---
// console.table dibuja una tabla ASCII con la forma:
//   filas    = tamaños (1.000 / 10.000 / 100.000 elementos)
//   columnas = algoritmos (Burbuja / Mergesort / Quicksort / Array.sort)
console.table(table);
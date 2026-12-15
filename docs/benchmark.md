# Benchmark de ordenamiento — H4.3

<!-- Documento que explica los resultados de ejecutar `npm run bench`. -->
<!-- Incluye: tabla de tiempos, gráfico comparativo y análisis Big-O. -->

## Objetivo

Comparar el rendimiento real de los algoritmos de ordenamiento implementados
a mano (`bubbleSort`, `mergeSort`, `quickSort`) contra el método nativo
`Array.prototype.sort` de JavaScript.

<!-- El script mide con performance.now() y corre sobre arreglos de números aleatorios. -->

## Cómo reproducir este benchmark

```bash
npm run bench
```

## Resultados obtenidos

<!-- Tabla copiada directamente de la salida de `npm run bench` -->

| Algoritmo                       | 1.000 elementos | 10.000 elementos | 100.000 elementos |
| :------------------------------ | :-------------: | :--------------: | :---------------: |
| Burbuja — O(n²)                 |     15.4 ms     |     786.6 ms     |      omitido      |
| Mergesort — O(n log n)          |     1.6 ms      |      3.4 ms      |      43.3 ms      |
| Quicksort — O(n log n) promedio |     2.1 ms      |     14.0 ms      |      64.7 ms      |
| Array.prototype.sort (nativo)   |     0.3 ms      |      2.4 ms      |      29.5 ms      |

## Gráfico comparativo (escala visual)

<!-- Gráfico de barras en texto comparando 10.000 y 100.000 elementos -->

### Con 10.000 elementos (máximo = 786.6 ms)

```text
Burbuja        ████████████████████████████████████████ 786.6 ms
Quicksort      █                                         14.0 ms
Mergesort      ▎                                          3.4 ms
Array.sort     ▏                                          2.4 ms
```

### Con 100.000 elementos (máximo = 64.7 ms)

```text
Quicksort      ████████████████████████████████████████ 64.7 ms
Mergesort      ███████████████████████████                43.3 ms
Array.sort     ██████████████████                         29.5 ms
Burbuja        (omitido: O(n²) tardaría varios minutos)
```

## Análisis con notación Big-O

### 1. Burbuja — O(n²)

<!-- Explicación de por qué crece tan rápido -->

- Con 1.000 elementos tardó **15.4 ms**; con 10.000 tardó **786.6 ms** (≈ **51 veces más**).
- En teoría, al multiplicar por 10 el tamaño, un algoritmo O(n²) debería tardar ~100 veces más.
- La mejora aparente (51× en vez de 100×) se debe a que nuestra implementación incluye una optimización _early-exit_: si una pasada no hace intercambios, se detiene antes. Aun así, el crecimiento es **cuadrático**.
- Con 100.000 se omitió porque excedería holgadamente varios minutos.

### 2. Mergesort — O(n log n) (estable)

<!-- Explicación del crecimiento log-lineal -->

- 1.000 → 10.000: de 1.6 ms a 3.4 ms (≈ **2.1×**).
- 10.000 → 100.000: de 3.4 ms a 43.3 ms (≈ **12.7×**).
- Coincide con la fórmula teórica: al multiplicar por 10 el tamaño, `10 × log₂(100.000)/log₂(10.000) ≈ 12.5`.
- Es el algoritmo implementado a mano con mejor rendimiento general y garantiza **estabilidad**.

### 3. Quicksort — O(n log n) en promedio

<!-- Explicación de por qué es más lento que Mergesort en esta implementación -->

- 1.000 → 10.000: de 2.1 ms a 14.0 ms (≈ **6.7×**).
- 10.000 → 100.000: de 14.0 ms a 64.7 ms (≈ **4.6×**).
- Sigue una tendencia O(n log n), pero con una **constante más alta** que Mergesort en esta implementación.
- Motivo: nuestra versión usa `.filter()` tres veces por nivel de recursión (crea 3 arreglos nuevos por llamada), lo que genera más asignaciones de memoria y trabajo del recolector de basura que la función `merge` de Mergesort.
- El pivote se elige en el medio para evitar el peor caso O(n²) en arreglos ya ordenados.

### 4. Array.prototype.sort — línea base nativa

- Es el más rápido en todos los tamaños (29.5 ms para 100.000).
- Motivo: está implementado en C++ dentro del motor V8 (usa TimSort), altamente optimizado.
- Sirve como referencia para saber cuánto se acerca nuestro código escrito a mano al rendimiento nativo.

## Conclusión

| Algoritmo  |    Complejidad    | Rendimiento observado                | Uso recomendado                                      |
| :--------- | :---------------: | :----------------------------------- | :--------------------------------------------------- |
| Burbuja    |       O(n²)       | Muy lento en > 1.000 elementos       | Solo fines didácticos / línea base                   |
| Mergesort  |    O(n log n)     | Muy bueno y estable                  | Ordenamiento general en la UI                        |
| Quicksort  | O(n log n) prom.  | Bueno (constante mayor por `filter`) | Ordenamiento en memoria sin requisito de estabilidad |
| Array.sort | O(n log n) nativo | Óptimo (C++)                         | Producción cuando no se exige algoritmo propio       |

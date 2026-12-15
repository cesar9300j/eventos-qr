// ============================================================
// PRUEBAS DE IMPORTACIÓN Y EXPORTACIÓN CSV (H5.3)
// ============================================================

// Importamos las herramientas de Vitest:
// - describe: agrupa un conjunto de pruebas relacionadas.
// - it: define una prueba individual.
// - expect: permite comprobar ("esperar") que un resultado coincida con lo esperado.
import { describe, it, expect } from 'vitest';

// Importamos nuestras dos funciones desde el archivo csv.ts.
// Usamos .js al final porque TypeScript compila los .ts a .js al ejecutarse.
import { exportToCSV, importFromCSV } from '../../src/shared/csv.js';

// Agrupamos las pruebas de la historia H5.3 (CSV).
describe('CSV (H5.3)', () => {

  // PRUEBA 1: Verificar que podemos exportar (Objetos -> Texto CSV).
  it('exporta un arreglo de objetos a texto CSV', () => {
    // 1. Preparamos los datos de prueba: un arreglo con dos eventos.
    // Cada objeto representa una fila y sus propiedades serán las columnas.
    const data = [
      { id: 1, nombre: "Concierto", precio: 100 },
      { id: 2, nombre: "Teatro", precio: 50 }
    ];

    // 2. Ejecutamos nuestra función de exportar pasándole el arreglo.
    // Devuelve un string (texto) en formato CSV.
    const csv = exportToCSV(data);

    // 3. Comprobamos que el texto generado contenga la cabecera correcta.
    // toContain significa "Espero que el texto incluya esta parte".
    expect(csv).toContain("id,nombre,precio");

    // 4. Comprobamos que los datos de la primera fila estén bien separados por comas.
    expect(csv).toContain("1,Concierto,100");

    // 5. Comprobamos que los datos de la segunda fila también estén bien.
    expect(csv).toContain("2,Teatro,50");
  });

  // PRUEBA 2: Verificar que podemos importar (Texto CSV -> Objetos).
  it('importa un texto CSV a un arreglo de objetos', () => {
    // 1. Preparamos un texto CSV simulado.
    // '\n' representa un salto de línea (Enter), separando las filas.
    const csv = "id,nombre,precio\n1,Concierto,100\n2,Teatro,50";

    // 2. Ejecutamos nuestra función de importar pasándole el texto.
    // El <{ id: string, nombre: string, precio: string }> es un genérico de TypeScript
    // que indica qué forma tendrán los objetos resultantes.
    const data = importFromCSV<{ id: string; nombre: string; precio: string }>(csv);

    // 3. Verificamos que haya leído exactamente 2 filas de datos.
    // .toBe compara valores exactos.
    expect(data.length).toBe(2);

    // 4. Verificamos que el primer elemento tenga el nombre correcto.
    expect(data[0].nombre).toBe("Concierto");

    // 5. Verificamos que el segundo elemento tenga el precio correcto.
    expect(data[1].precio).toBe("50");
  });
});
// Importamos las herramientas de Vitest para hacer las pruebas.
import { describe, it, expect } from 'vitest';
// Importamos nuestras dos funciones desde el archivo que creamos.
import { exportToCSV, importFromCSV } from '../../src/shared/csv.js';

// Agrupamos las pruebas de la historia H5.3.
describe('CSV (H5.3)', () => {
  
  // PRUEBA 1: Verificar que podemos exportar (Objeto -> Texto)
  it('exporta un arreglo de objetos a texto CSV', () => {
    // 1. Preparamos los datos de prueba: un arreglo con dos eventos.
    const data = [
      { id: 1, nombre: "Concierto", precio: 100 },
      { id: 2, nombre: "Teatro", precio: 50 }
    ];
    
    // 2. Ejecutamos nuestra función de exportar.
    const csv = exportToCSV(data);
    
    // 3. Comprobamos que el texto generado contenga la cabecera correcta.
    // toContain significa "Espero que el texto incluya esta parte".
    expect(csv).toContain("id,nombre,precio");
    
    // 4. Comprobamos que los datos de la primera fila estén bien separados por comas.
    expect(csv).toContain("1,Concierto,100");
    
    // 5. Comprobamos que los datos de la segunda fila también estén bien.
    expect(csv).toContain("2,Teatro,50");
  });

  // PRUEBA 2: Verificar que podemos importar (Texto -> Objeto)
  it('importa un texto CSV a un arreglo de objetos', () => {
    // 1. Preparamos un texto CSV simulado (con \n que significa "Enter").
    const csv = "id,nombre,precio\n1,Concierto,100\n2,Teatro,50";
    
    // 2. Ejecutamos nuestra función de importar.
    // El <{...}> le dice a TypeScript qué forma tendrán los objetos resultantes.
    const data = importFromCSV<{id: string, nombre: string, precio: string}>(csv);
    
    // 3. Verificamos que haya leído exactamente 2 filas de datos.
    expect(data.length).toBe(2);
    
    // 4. Verificamos que el primer elemento tenga el nombre correcto.
    expect(data[0].nombre).toBe("Concierto");
    
    // 5. Verificamos que el segundo elemento tenga el precio correcto.
    expect(data[1].precio).toBe("50");
  });
});
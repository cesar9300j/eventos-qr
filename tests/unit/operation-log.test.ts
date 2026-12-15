// Importamos las herramientas de Vitest:
// - describe: agrupa un conjunto de pruebas relacionadas.
// - it: define una prueba individual.
// - expect: permite comprobar ("esperar") que un resultado sea igual al esperado.
// - afterAll: hook que ejecuta código una sola vez al terminar TODAS las pruebas del grupo.
import { describe, it, expect, afterAll } from 'vitest';

// Importamos nuestra función openOperationLog desde el archivo de operación-log.
// Usamos .js porque TypeScript compila los .ts a .js al ejecutarse.
import { openOperationLog } from '../../src/shared/operation-log.js';

// Importamos herramientas de Node.js para manejar archivos:
// - readFile: lee el contenido de un archivo como texto.
// - unlink: borra (elimina) un archivo del disco.
import { readFile, unlink } from 'node:fs/promises';

// existsSync: comprueba de forma síncrona si un archivo o carpeta existe (devuelve true/false).
import { existsSync } from 'node:fs';

// Agrupamos las pruebas de la historia H5.2 (OperationLog).
describe('OperationLog (H5.2)', () => {
  // Ruta temporal donde escribiremos nuestras pruebas.
  // Vive dentro de data/, carpeta que está en .gitignore (no se sube a Git).
  const testPath = './data/test-operaciones.log';

  // afterAll se ejecuta UNA vez al final de todas las pruebas de este describe.
  // Lo usamos para borrar el archivo temporal y no dejar basura.
  afterAll(async () => {
    // Si el archivo existe...
    if (existsSync(testPath)) {
      // ...lo eliminamos del disco con unlink.
      await unlink(testPath);
    }
  });

  // Definimos una prueba individual.
  // El async indica que dentro usaremos await (operaciones asíncronas de archivos).
  it('escribe operaciones en formato JSON y cierra el archivo', async () => {
    // 1. Abrimos el log. openOperationLog crea el archivo si no existe
    // (y también crea la carpeta si hiciera falta).
    const log = await openOperationLog(testPath);

    // 2. Escribimos dos operaciones de prueba en formato JSON.
    // await espera a que el disco termine de escribir antes de seguir.
    await log.write({ action: 'create', entity: 'event', id: 1 });
    await log.write({ action: 'delete', entity: 'event', id: 1 });

    // 3. Cerramos el descriptor de archivo para liberar recursos del sistema.
    await log.close();

    // 4. Leemos el archivo completo como texto.
    // 'utf-8' indica la codificación de caracteres para obtener un string legible.
    const content = await readFile(testPath, 'utf-8');

    // 5. Verificamos que el contenido incluya exactamente las dos líneas JSON escritas.
    // toContain comprueba que el texto recibido incluya ese fragmento.
    expect(content).toContain('{"action":"create","entity":"event","id":1}');
    expect(content).toContain('{"action":"delete","entity":"event","id":1}');
  });
});
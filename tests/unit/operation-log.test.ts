// Importamos las herramientas de Vitest.
import { describe, it, expect, afterAll } from 'vitest';
// Importamos tu función del log.
import { openOperationLog } from '../../src/shared/operation-log.js';
// Importamos herramientas de Node.js para leer y borrar archivos.
import { readFile, unlink } from 'node:fs/promises';
import { existsSync } from 'node:fs';

describe('OperationLog (H5.2)', () => {
  // Ruta temporal donde escribiremos nuestras pruebas.
  const testPath = './data/test-operaciones.log';

  // Al terminar las pruebas, borramos el archivo para no dejar basura.
  afterAll(async () => {
    if (existsSync(testPath)) {
      await unlink(testPath); 
    }
  });

  it('escribe operaciones en formato JSON y cierra el archivo', async () => {
    // 1. Abrimos el log (esto crea el archivo si no existe).
    const log = await openOperationLog(testPath);

    // 2. Escribimos dos operaciones.
    await log.write({ action: 'create', entity: 'event', id: 1 });
    await log.write({ action: 'delete', entity: 'event', id: 1 });

    // 3. Cerramos el descriptor.
    await log.close();

    // 4. Leemos el archivo para verificar.
    const content = await readFile(testPath, 'utf-8');
    
    // 5. Verificamos el contenido.
    expect(content).toContain('{"action":"create","entity":"event","id":1}');
    expect(content).toContain('{"action":"delete","entity":"event","id":1}');
  });
});
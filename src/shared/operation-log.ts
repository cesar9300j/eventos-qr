// Historia H5.2 · Log de operaciones con descriptores de archivo (Unidad 3).
//
// Tu tarea: implementar un log "append-only" (solo se agrega al final) donde cada
// operación de escritura de la API (crear, editar, borrar) deja una línea JSON.
// Guárdalo en la carpeta data/ (por ejemplo data/operaciones.log): está en .gitignore y,
// dentro de Docker, es la carpeta donde la aplicación tiene permiso de escritura.
//
// Reglas de la historia:
//   1. Abre el archivo UNA vez con `open` de 'node:fs/promises' en modo 'a' (append).
//      Eso te devuelve un FileHandle: el descriptor de archivo que el sistema operativo
//      te prestó. Imprime `handle.fd` para ver su número.
//   2. Escribe cada operación con `handle.write(...)`.
//   3. Ciérralo con `handle.close()` cuando el servidor se apague (ver H6.1 en src/app/server.ts).
//      Un descriptor que no se cierra es un recurso que el sistema no recupera.
//
// En la defensa te preguntarán: ¿qué es un descriptor?, ¿por qué hay que cerrarlo?,
// ¿qué pasa si el proceso muere sin cerrarlo?

import { open, mkdir } from 'node:fs/promises'; // 'mkdir' sirve para crear carpetas.
import { dirname } from 'node:path'; // 'dirname' sirve para extraer la ruta de una carpeta.

export type OperationLog = {
  write(entry: { action: string; entity: string; id?: number }): Promise<void>;
  close(): Promise<void>;
};

export async function openOperationLog(path: string): Promise<OperationLog> {
  // 1. Extraemos la ruta de la carpeta (por ejemplo, si path es './data/log.txt', folder será './data').
  const folder = dirname(path);
  
  // 2. Creamos la carpeta si no existe. El { recursive: true } evita errores si ya estaba creada.
  await mkdir(folder, { recursive: true });

  // 3. Abrimos el archivo. El 'a' significa "append" (agregar al final).
  const handle = await open(path, 'a');
  
  // 4. Imprimimos el número del descriptor en consola.
  console.log(`[Log] Archivo abierto. Descriptor: ${handle.fd}`);

  return {
    // Método para escribir una nueva operación en el archivo.
    async write(entry: { action: string; entity: string; id?: number }): Promise<void> {
      // Convertimos el objeto a texto JSON y le agregamos un salto de línea (\n).
      const line = JSON.stringify(entry) + '\n';
      // Escribimos la línea en el archivo usando el descriptor.
      await handle.write(line);
    },
    
    // Método para cerrar el archivo cuando el servidor se apague.
    async close(): Promise<void> {
      // Cerramos el descriptor. ¡Esto libera los recursos del sistema!
      await handle.close();
      console.log(`[Log] Archivo cerrado. Descriptor liberado.`);
    }
  };
}
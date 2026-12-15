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

// Importamos herramientas de Node.js para manejar archivos de forma asíncrona:
// - open: abre un archivo y devuelve un FileHandle (descriptor).
// - mkdir: crea una carpeta si no existe.
import { open, mkdir } from 'node:fs/promises';

// dirname: recibe una ruta de archivo y devuelve solo la ruta de la carpeta.
// Ejemplo: dirname('./data/operaciones.log') -> './data'
import { dirname } from 'node:path';

// 'export type' define un tipo (interfaz) que otros archivos pueden usar.
// OperationLog describe qué métodos debe tener un objeto log.
export type OperationLog = {
  // write: escribe una nueva entrada en el log.
  // entry es un objeto con:
  // - action: texto (ej. "create", "update", "delete")
  // - entity: texto (ej. "event", "attendee")
  // - id?: número OPCIONAL (el '?' indica que puede venir o no)
  // Devuelve Promise<void>: una promesa que se resuelve cuando termina de escribir.
  write(entry: { action: string; entity: string; id?: number }): Promise<void>;

  // close: cierra el descriptor de archivo y libera el recurso.
  // Devuelve Promise<void> porque el cierre también es asíncrono.
  close(): Promise<void>;
};

// 'export async function' declara una función exportada y asíncrona
// (puede usar await dentro).
// path: string es la ruta del archivo log que queremos abrir.
// Promise<OperationLog> indica que la función devolverá una promesa
// que, al resolverse, entregará un objeto OperationLog.
export async function openOperationLog(path: string): Promise<OperationLog> {
  // 1. Extraemos la ruta de la carpeta que contiene el archivo.
  // Si path es './data/operaciones.log', folder será './data'.
  const folder = dirname(path);

  // 2. Creamos la carpeta si no existe.
  // { recursive: true } permite crear carpetas intermedias y evita errores
  // si la carpeta ya existe.
  await mkdir(folder, { recursive: true });

  // 3. Abrimos el archivo en modo 'a' (append = agregar al final).
  // Si el archivo no existe, open lo crea automáticamente.
  // 'handle' es un FileHandle: el descriptor de archivo que asigna el sistema operativo.
  const handle = await open(path, 'a');

  // 4. Imprimimos el número del descriptor (handle.fd) en consola.
  // Es útil para ver que el sistema operativo nos prestó un descriptor real.
  console.log(`[Log] Archivo abierto. Descriptor: ${handle.fd}`);

  // 5. Devolvemos un objeto que cumple el tipo OperationLog.
  return {
    // Implementación del método write.
    // 'async' porque usaremos await dentro.
    async write(entry: { action: string; entity: string; id?: number }): Promise<void> {
      // Convertimos el objeto a texto JSON (una sola línea) y le agregamos '\n'
      // para que cada operación quede en una línea distinta dentro del archivo.
      const line = JSON.stringify(entry) + '\n';

      // Escribimos la línea en el archivo usando el descriptor (handle).
      // await espera a que el disco termine de escribir antes de continuar.
      await handle.write(line);
    },

    // Implementación del método close.
    async close(): Promise<void> {
      // Cerramos el descriptor de archivo.
      // Esto es IMPORTANTE: libera el descriptor y permite que el sistema
      // operativo reutilice ese recurso.
      await handle.close();

      // Avisamos en consola que el descriptor fue liberado.
      console.log(`[Log] Archivo cerrado. Descriptor liberado.`);
    }
  };
}
// ============================================================
// H5.3 · EXPORTAR E IMPORTAR CSV
// ============================================================

// exportToCSV: convierte un arreglo de objetos a un texto CSV.
// <T extends Record<string, unknown>>:
// - T es el tipo de cada objeto del arreglo.
// - extends Record<string, unknown> obliga a que T sea un objeto
//   con claves de texto y valores de cualquier tipo.
// data: T[] es el arreglo de objetos de entrada.
// : string indica que la función devuelve un texto.
export function exportToCSV<T extends Record<string, unknown>>(data: T[]): string {
  // 1. Si no hay datos, devolvemos un texto vacío.
  if (data.length === 0) {
    return "";
  }

  // 2. Sacamos los nombres de las columnas (las claves del primer objeto).
  // Object.keys({ id: 1, nombre: "Cesar" }) devuelve ["id", "nombre"].
  const headers = Object.keys(data[0]);

  // 3. Juntamos los títulos separados por comas.
  // headers.join(",") convierte ["id", "nombre"] en "id,nombre".
  const headerLine = headers.join(",");

  // 4. Recorremos cada objeto y lo convertimos en una línea de texto.
  // data.map(...) devuelve un arreglo de strings (una por cada fila).
  const rows = data.map(row => {
    // Para cada objeto, sacamos sus valores en el mismo orden que los títulos.
    return headers.map(header => {
      // Obtenemos el valor de esa propiedad.
      // Si es null o undefined, lo cambiamos por un texto vacío.
      const value = row[header] !== null && row[header] !== undefined ? row[header] : "";

      // Convertimos el valor a texto (String) para poder manipularlo.
      const stringValue = String(value);

      // Si el texto contiene coma, comilla doble o salto de línea,
      // hay que encerrarlo entre comillas dobles para que el CSV no se rompa.
      if (stringValue.includes(",") || stringValue.includes('"') || stringValue.includes("\n")) {
        // Dentro de comillas, las comillas dobles internas se duplican
        // según el estándar CSV: " -> "".
        const escapedValue = stringValue.replace(/"/g, '""');

        // Devolvemos el texto entre comillas dobles.
        return `"${escapedValue}"`;
      }

      // Si no necesita comillas, devolvemos el texto tal cual.
      return stringValue;
    }).join(","); // Unimos los valores de esta fila con comas.
  });

  // 5. Unimos la línea de títulos y las filas con saltos de línea (\n).
  // [...rows] usa spread para mezclar headerLine con todas las filas en un solo arreglo.
  return [headerLine, ...rows].join("\n");
}

// importFromCSV: convierte un texto CSV de vuelta a un arreglo de objetos.
// <T> es el tipo de objeto que queremos obtener.
// csv: string es el texto de entrada.
// : T[] indica que devuelve un arreglo de objetos de tipo T.
export function importFromCSV<T>(csv: string): T[] {
  // 1. Si el texto está vacío o solo tiene espacios, devolvemos un arreglo vacío.
  if (!csv.trim()) {
    return [];
  }

  // 2. Separamos el texto por saltos de línea para obtener las filas.
  // csv.split('\n') devuelve un arreglo con una string por cada línea.
  const lines = csv.split('\n');

  // 3. La primera fila son los títulos (cabeceras).
  // lines[0].split(',') separa por comas y .map(h => h.trim()) quita espacios sobrantes.
  const headers = lines[0].split(',').map(h => h.trim());

  // Aquí guardaremos todos los objetos resultantes.
  const result: T[] = [];

  // 4. Recorremos las filas de datos empezando en 1
  // (la fila 0 son los títulos, no datos).
  for (let i = 1; i < lines.length; i++) {
    // Quitamos espacios al inicio y al final de la línea.
    const line = lines[i].trim();

    // Si la fila está vacía, la saltamos y seguimos con la siguiente.
    if (!line) continue;

    // 5. Separamos los valores de esta fila por comas.
    const values = line.split(',');

    // Objeto temporal donde guardaremos el par clave -> valor.
    // Record<string, string> significa "objeto con claves texto y valores texto".
    const obj: Record<string, string> = {};

    // 6. Asignamos cada valor a su título correspondiente.
    // forEach recorre headers y nos da el índice de cada columna.
    headers.forEach((header, index) => {
      // values[index] es el valor de esa columna; si no existe, usamos "".
      let val = values[index] || '';

      // Si el valor viene encerrado entre comillas dobles al inicio y al final...
      if (val.startsWith('"') && val.endsWith('"')) {
        // ...le quitamos las comillas externas con slice(1, -1)
        // y convertimos las comillas dobles dobles ("") en una sola (").
        val = val.slice(1, -1).replace(/""/g, '"');
      }

      // Guardamos el valor en el objeto usando el título como clave.
      obj[header] = val;
    });

    // 7. Guardamos el objeto en el arreglo final.
    // 'as unknown as T' es un cast de TypeScript:
    // el CSV siempre devuelve strings, pero el genérico T podría ser otro tipo.
    // Le decimos a TypeScript que confíe en nosotros.
    result.push(obj as unknown as T);
  }

  // Devolvemos todos los objetos creados.
  return result;
}
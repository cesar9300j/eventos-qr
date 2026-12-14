// Función para convertir un arreglo de objetos a un texto en formato CSV.
export function exportToCSV<T extends Record<string, unknown>>(data: T[]): string {
  // 1. Si no hay datos, devolvemos un texto vacío.
  if (data.length === 0) {
    return "";
  }

  // 2. Sacamos los nombres de las columnas (las claves del primer objeto).
  // Por ejemplo: si el objeto es { id: 1, nombre: "Cesar" }, las claves son ["id", "nombre"].
  const headers = Object.keys(data[0]);

  // 3. Juntamos los títulos separados por comas.
  // .join(",") convierte el arreglo ["id", "nombre"] en el texto "id,nombre".
  const headerLine = headers.join(",");

  // 4. Recorremos cada elemento de los datos y lo convertimos en una línea.
  const rows = data.map(row => {
    // Para cada objeto, sacamos sus valores en el mismo orden que los títulos.
    return headers.map(header => {
      // Obtenemos el valor. Si es nulo, lo cambiamos por un texto vacío.
      const value = row[header] !== null && row[header] !== undefined ? row[header] : "";
      
      // Convertimos el valor a texto (String). Si el texto tiene comas, lo metemos entre comillas.
      const stringValue = String(value);
      if (stringValue.includes(",") || stringValue.includes('"') || stringValue.includes("\n")) {
        // Reemplazamos las comillas dobles internas por comillas dobles dobles (regla del estándar CSV).
        const escapedValue = stringValue.replace(/"/g, '""');
        return `"${escapedValue}"`;
      }
      return stringValue;
    }).join(","); // Unimos los valores de esta fila con comas.
  });

  // 5. Unimos la línea de títulos y las líneas de datos con saltos de línea (\n).
  return [headerLine, ...rows].join("\n");
}
// Función para convertir un texto CSV de vuelta a un arreglo de objetos.
export function importFromCSV<T>(csv: string): T[] {
  // 1. Si el texto está vacío, devolvemos un arreglo vacío.
  if (!csv.trim()) {
    return [];
  }

  // 2. Separamos el texto por saltos de línea para obtener las filas.
  const lines = csv.split('\n');
  
  // 3. La primera fila son los títulos (cabeceras).
  const headers = lines[0].split(',').map(h => h.trim());

  const result: T[] = [];

  // 4. Recorremos las filas de datos (empezando desde la 1, porque la 0 son los títulos).
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue; // Si la fila está vacía, la saltamos.

    // 5. Separamos los valores de esta fila por comas.
    const values = line.split(',');
    const obj: Record<string, string> = {}; // Aquí crearemos el objeto.

    // 6. Asignamos cada valor a su título correspondiente.
    headers.forEach((header, index) => {
      let val = values[index] || '';
      
      // Si el valor tiene comillas dobles al principio y al final, se las quitamos.
      if (val.startsWith('"') && val.endsWith('"')) {
        val = val.slice(1, -1).replace(/""/g, '"');
      }
      obj[header] = val;
    });

    // 7. Guardamos el objeto en el arreglo final.
    result.push(obj as unknown as T);
  }

  return result;
}

// Importamos la clase Stack desde el archivo stack.ts que está en esta misma carpeta.
// El './stack.js' significa: "busca en esta misma carpeta el archivo stack".
// Usamos .js porque TypeScript, al compilar, convierte los .ts en .js.
import { Stack } from './stack.js';

// Declaramos y exportamos nuestra clase principal llamada 'UndoRedoManager'.
// 'export' permite que otros archivos (como las pruebas o la interfaz) puedan usar esta clase.
// La <T> significa que es una clase "Genérica": puede gestionar acciones de cualquier
// tipo (textos, números, objetos de eventos, etc.).
export class UndoRedoManager<T> {
  // Creamos la primera pila, llamada 'undoStack' (Pila de Deshacer).
  // 'private' significa que solo esta clase puede usar/modificar esta pila desde dentro.
  // Es una pila del tipo <T>, igual que la clase principal.
  private undoStack = new Stack<T>();

  // Creamos la segunda pila, llamada 'redoStack' (Pila de Rehacer).
  // También es privada y guardará las acciones que el usuario vaya deshaciendo.
  private redoStack = new Stack<T>();

  // 1. Registrar una nueva acción (ej. cuando el usuario hace un cambio).
  // Recibe 'action' de tipo T y no devuelve nada (: void).
  record(action: T): void {
    // Metemos la acción en la pila de deshacer.
    // .push() agrega el elemento en la cima de la pila.
    this.undoStack.push(action);

    // Como hicimos algo nuevo, la pila de rehacer se vacía (regla de oro).
    // .clear() elimina todos los elementos de la pila.
    this.redoStack.clear();
  }

  // 2. Deshacer (Ctrl+Z).
  // Devuelve la acción revertida (de tipo T) o undefined si no había nada que deshacer.
  undo(): T | undefined {
    // Si la pila de deshacer está vacía (isEmpty() devuelve true)...
    if (this.undoStack.isEmpty()) {
      // ...devolvemos undefined porque no hay nada que deshacer.
      return undefined;
    }

    // Sacamos la última acción de la pila de deshacer.
    // .pop() quita y devuelve el elemento de la cima (LIFO: último en entrar, primero en salir).
    const action = this.undoStack.pop();

    // Si la acción existe (no es undefined), la guardamos en la pila de rehacer
    // para poder recuperarla después con Ctrl+Y.
    if (action !== undefined) {
      this.redoStack.push(action);
    }

    // Devolvemos la acción para que la interfaz sepa qué debe revertir.
    return action;
  }

  // 3. Rehacer (Ctrl+Y).
  // Devuelve la acción re-aplicada (de tipo T) o undefined si no había nada que rehacer.
  redo(): T | undefined {
    // Si la pila de rehacer está vacía, no hay nada que rehacer.
    if (this.redoStack.isEmpty()) {
      return undefined;
    }

    // Sacamos la acción de la cima de la pila de rehacer.
    const action = this.redoStack.pop();

    // La volvemos a guardar en la pila de deshacer para que el historial siga coherente.
    if (action !== undefined) {
      this.undoStack.push(action);
    }

    // Devolvemos la acción para que la interfaz sepa qué debe volver a aplicar.
    return action;
  }

  // 4. Ayudantes para la interfaz (saber si los botones deben estar habilitados).
  // canUndo devuelve true si hay algo que deshacer.
  canUndo(): boolean {
    // El signo '!' es negación lógica: "NO está vacía".
    return !this.undoStack.isEmpty();
  }

  // canRedo devuelve true si hay algo que rehacer.
  canRedo(): boolean {
    // "NO está vacía" la pila de rehacer.
    return !this.redoStack.isEmpty();
  }
}
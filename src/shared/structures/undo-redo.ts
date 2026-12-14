import { Stack } from './stack.js'; //El './stack.js' significa: "busca en esta misma carpeta el archivo stack".

//Declaramos y exportamos nuestra clase principal llamada 'UndoRedoManager'. La <T> significa que es una clase "Genérica": puede gestionar acciones de cualquier tipo (textos, números, objetos de eventos, etc.).
export class UndoRedoManager<T> { 
  private undoStack = new Stack<T>();// Creamos la primera pila, llamada 'undoStack' (Pila de Deshacer). Es 'private' para que nadie fuera de esta clase pueda meter o sacar cosas de ella directamente. Al igual que la clase principal, es una pila del tipo <T>.
  private redoStack = new Stack<T>();//Creamos la segunda pila, llamada 'redoStack' (Pila de Rehacer). También es privada y guardará las acciones que el usuario vaya deshaciendo.

  // Aquí escribiremos la lógica para registrar acciones, deshacer y rehacer
    
  // 1. Registrar una nueva acción (ej. cuando el usuario hace un cambio)
  record(action: T): void {
    // Metemos la acción en la pila de deshacer
    this.undoStack.push(action);
    // Como hicimos algo nuevo, la pila de rehacer se vacía (regla de oro)
    this.redoStack.clear();
  }

  // 2. Deshacer (Ctrl+Z)
  undo(): T | undefined {
    // Si no hay nada que deshacer, devolvemos undefined
    if (this.undoStack.isEmpty()) {
      return undefined;
    }
    
    // Sacamos la última acción de la pila de deshacer
    const action = this.undoStack.pop();
    
    // Si la acción existe, la guardamos en la pila de rehacer
    if (action !== undefined) {
      this.redoStack.push(action);
    }
    
    // Devolvemos la acción para que la interfaz sepa qué debe revertir
    return action;
  }

  // 3. Rehacer (Ctrl+Y)
  redo(): T | undefined {
    // Si no hay nada que rehacer, devolvemos undefined
    if (this.redoStack.isEmpty()) {
      return undefined;
    }
    
    // Sacamos la acción de la pila de rehacer
    const action = this.redoStack.pop();
    
    // La volvemos a guardar en la pila de deshacer
    if (action !== undefined) {
      this.undoStack.push(action);
    }
    
    // Devolvemos la acción para que la interfaz sepa qué debe volver a aplicar
    return action;
  }

  // 4. Ayudantes para la interfaz (saber si los botones deben estar habilitados)
  canUndo(): boolean {
    return !this.undoStack.isEmpty();
  }

  canRedo(): boolean {
    return !this.redoStack.isEmpty();
  }
}
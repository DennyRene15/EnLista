import type { SQLiteDatabase } from 'expo-sqlite';

export type Tarea = { id: number; titulo: string };

// SQLite guarda las tareas en un archivo local, incluso al cerrar la app.
export function iniciarBase(db: SQLiteDatabase) {
  return db.execAsync(
    'CREATE TABLE IF NOT EXISTS tareas (id INTEGER PRIMARY KEY AUTOINCREMENT, titulo TEXT NOT NULL)'
  );
}

export function listarTareas(db: SQLiteDatabase) {
  return db.getAllAsync<Tarea>('SELECT id, titulo FROM tareas ORDER BY id DESC');
}

export function buscarTarea(db: SQLiteDatabase, id: number) {
  return db.getFirstAsync<Tarea>('SELECT id, titulo FROM tareas WHERE id = ?', id);
}

// Los signos ? reciben los valores sin incrustar texto del usuario en el SQL.
export function crearTarea(db: SQLiteDatabase, titulo: string) {
  return db.runAsync('INSERT INTO tareas (titulo) VALUES (?)', titulo);
}

export function editarTarea(db: SQLiteDatabase, id: number, titulo: string) {
  return db.runAsync('UPDATE tareas SET titulo = ? WHERE id = ?', titulo, id);
}

export function eliminarTarea(db: SQLiteDatabase, id: number) {
  return db.runAsync('DELETE FROM tareas WHERE id = ?', id);
}

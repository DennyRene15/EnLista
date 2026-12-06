import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { iniciarBase, listarTareas, buscarTarea, crearTarea, editarTarea, eliminarTarea } from '../src/database.ts';

// Adaptador de prueba local: ejecuta el mismo SQL de la app en SQLite real.
function abrir(path) {
  const db = new DatabaseSync(path);
  return {
    execAsync: async sql => db.exec(sql),
    getAllAsync: async (sql, ...args) => db.prepare(sql).all(...args),
    getFirstAsync: async (sql, ...args) => db.prepare(sql).get(...args) ?? null,
    runAsync: async (sql, ...args) => db.prepare(sql).run(...args),
    close: () => db.close(),
  };
}

test('CRUD, persistencia al reabrir y nombres con apóstrofo', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'mis-tareas-'));
  const file = join(dir, 'prueba.db');
  let db = abrir(file);
  try {
    await iniciarBase(db);
    assert.equal((await listarTareas(db)).length, 0);
    const t1 = Number((await crearTarea(db, "Repasar O'M")).lastInsertRowid);
    const t2 = Number((await crearTarea(db, 'Preparar exposición')).lastInsertRowid);
    assert.deepEqual((await listarTareas(db)).map(t => t.id), [t2, t1]);
    assert.equal((await buscarTarea(db, t1)).titulo, "Repasar O'M");
    await editarTarea(db, t1, 'Revisar SQL');
    db.close();
    db = abrir(file);
    await iniciarBase(db);
    assert.equal((await buscarTarea(db, t1)).titulo, 'Revisar SQL');
    await eliminarTarea(db, t2);
    assert.equal(await buscarTarea(db, t2), null);
    assert.deepEqual((await listarTareas(db)).map(t => t.id), [t1]);
  } finally {
    db.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

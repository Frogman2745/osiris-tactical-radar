// Runs one read-only query against an in-memory SQLite copy of the synthetic data.
// Lives in a worker thread so the caller can terminate it if the query runs too long.
import { parentPort, workerData } from 'node:worker_threads';
import { DatabaseSync } from 'node:sqlite';

const { tables, query, maxRows } = workerData;

try {
  const db = new DatabaseSync(':memory:');
  for (const table of tables) {
    const cols = table.columns.map((c) => `"${c.name}" ${c.type}`).join(', ');
    db.exec(`CREATE TABLE "${table.name}" (${cols})`);
    const insert = db.prepare(
      `INSERT INTO "${table.name}" VALUES (${table.columns.map(() => '?').join(', ')})`,
    );
    for (const row of table.rows) insert.run(...table.columns.map((c) => row[c.name]));
  }
  // From here on the database refuses every write, whatever the query says.
  db.exec('PRAGMA query_only = ON');

  const plan = db.prepare(`EXPLAIN QUERY PLAN ${query}`).all().map((r) => r.detail);
  const stmt = db.prepare(query);
  const started = performance.now();
  const rows = [];
  let truncated = false;
  for (const row of stmt.iterate()) {
    if (rows.length === maxRows) { truncated = true; break; }
    rows.push({ ...row });
  }
  const elapsedMs = performance.now() - started;
  const columns = rows.length ? Object.keys(rows[0]) : stmt.columns().map((c) => c.name);
  const version = db.prepare('SELECT sqlite_version() AS v').get().v;
  parentPort.postMessage({ ok: true, columns, rows, truncated, plan, elapsedMs, version });
} catch (err) {
  parentPort.postMessage({ ok: false, error: String(err && err.message ? err.message : err) });
}

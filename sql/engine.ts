// Real SQL for the demo: a read-only, time-boxed SQLite query over synthetic tables.
// Replaces the old keyword-matching simulator, whose "execution plan" was hard-coded.
import { Worker } from 'node:worker_threads';

export interface SqlColumn { name: string; type: 'TEXT' | 'INTEGER' | 'REAL' }
export interface SqlTable { name: string; description: string; columns: SqlColumn[]; rows: Record<string, unknown>[] }

export const MAX_ROWS = 200;
export const TIMEOUT_MS = 1500;
export const MAX_QUERY_CHARS = 2000;

// query_only already blocks writes; this list rejects statements that touch the
// connection itself, and gives a clear message instead of a SQLite error.
const BLOCKED = /\b(attach|detach|pragma|vacuum|load_extension|insert|update|delete|drop|alter|create|reindex|savepoint|begin|commit|rollback)\b/i;

export class SqlRejected extends Error {}

export function checkQuery(raw: unknown): string {
  if (typeof raw !== 'string' || !raw.trim()) throw new SqlRejected('Enter a SELECT query.');
  if (raw.length > MAX_QUERY_CHARS) throw new SqlRejected(`Queries are limited to ${MAX_QUERY_CHARS} characters.`);
  const withoutComments = raw.replace(/--[^\n]*/g, ' ').replace(/\/\*[\s\S]*?\*\//g, ' ').trim();
  const query = withoutComments.replace(/;\s*$/, '');
  if (query.includes(';')) throw new SqlRejected('Run one statement at a time.');
  if (!/^(select|with)\b/i.test(query)) throw new SqlRejected('Only SELECT queries (optionally starting with WITH) are allowed.');
  if (BLOCKED.test(query)) throw new SqlRejected('That statement is not allowed in this read-only demo.');
  return query;
}

export interface SqlResult {
  columns: string[];
  rows: Record<string, unknown>[];
  rowCount: number;
  truncated: boolean;
  engine: string;
  executionPlan: { scanType: string; steps: string[]; actualTimeMs: number; rowsReturned: number };
}

export function runSql(rawQuery: unknown, tables: SqlTable[]): Promise<SqlResult> {
  const query = checkQuery(rawQuery);
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./worker.mjs', import.meta.url), {
      workerData: { tables, query, maxRows: MAX_ROWS },
      resourceLimits: { maxOldGenerationSizeMb: 64 },
    });
    const timer = setTimeout(() => {
      worker.terminate();
      reject(new SqlRejected(`The query ran longer than ${TIMEOUT_MS / 1000} s and was stopped.`));
    }, TIMEOUT_MS);
    worker.once('message', (msg) => {
      clearTimeout(timer);
      worker.terminate();
      if (!msg.ok) return reject(new SqlRejected(msg.error));
      resolve({
        columns: msg.columns,
        rows: msg.rows,
        rowCount: msg.rows.length,
        truncated: msg.truncated,
        engine: `SQLite ${msg.version} (in-memory, synthetic data, read-only)`,
        executionPlan: {
          scanType: msg.plan.join(' · ') || 'No plan rows',
          steps: msg.plan,
          actualTimeMs: Math.round(msg.elapsedMs * 100) / 100,
          rowsReturned: msg.rows.length,
        },
      });
    });
    worker.once('error', (err) => { clearTimeout(timer); reject(err); });
  });
}

export function describeSchema(tables: SqlTable[]) {
  return tables.map((t) => ({
    name: t.name,
    description: t.description,
    rowCount: t.rows.length,
    columns: t.columns.map((c) => ({ name: c.name, type: c.type, sample: t.rows[0]?.[c.name] ?? null })),
  }));
}

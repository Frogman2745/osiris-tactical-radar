import { describe, expect, it } from 'vitest';
import { checkQuery, runSql, SqlRejected, MAX_ROWS, type SqlTable } from '../../sql/engine.ts';

const tables: SqlTable[] = [{
  name: 'flight_telemetry',
  description: 'test',
  columns: [
    { name: 'aircraft_id', type: 'TEXT' },
    { name: 'base_name', type: 'TEXT' },
    { name: 'turnaround_time_mins', type: 'REAL' },
    { name: 'sla_compliance', type: 'INTEGER' },
  ],
  rows: [
    { aircraft_id: 'T-1', base_name: 'Redding', turnaround_time_mins: 14.2, sla_compliance: 1 },
    { aircraft_id: 'T-2', base_name: 'Redding', turnaround_time_mins: 18.5, sla_compliance: 0 },
    { aircraft_id: 'C-3', base_name: 'Paso Robles', turnaround_time_mins: 11.8, sla_compliance: 1 },
  ],
}];

describe('SQL engine: real queries', () => {
  it('filters and sorts with real SQL semantics', async () => {
    const r = await runSql("SELECT aircraft_id FROM flight_telemetry WHERE turnaround_time_mins > 12 ORDER BY aircraft_id DESC", tables);
    expect(r.rows.map((x) => x.aircraft_id)).toEqual(['T-2', 'T-1']);
    expect(r.columns).toEqual(['aircraft_id']);
  });

  it('aggregates with GROUP BY', async () => {
    const r = await runSql('SELECT base_name, COUNT(*) AS n, ROUND(AVG(turnaround_time_mins), 2) AS avg_t FROM flight_telemetry GROUP BY base_name ORDER BY base_name', tables);
    expect(r.rows).toEqual([
      { base_name: 'Paso Robles', n: 1, avg_t: 11.8 },
      { base_name: 'Redding', n: 2, avg_t: 16.35 },
    ]);
  });

  it('reports the plan SQLite actually chose, not a canned one', async () => {
    const r = await runSql('SELECT * FROM flight_telemetry', tables);
    expect(r.executionPlan.steps.join(' ')).toMatch(/SCAN flight_telemetry/);
    expect(r.engine).toMatch(/^SQLite \d+\.\d+/);
  });

  it(`caps results at ${MAX_ROWS} rows and says so`, async () => {
    const r = await runSql('WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM c LIMIT 1000) SELECT x FROM c', tables);
    expect(r.rowCount).toBe(MAX_ROWS);
    expect(r.truncated).toBe(true);
  });
});

describe('SQL engine: read-only sandbox', () => {
  it.each([
    ['INSERT INTO flight_telemetry VALUES (1,2,3,4)'],
    ['DROP TABLE flight_telemetry'],
    ["ATTACH DATABASE 'x.db' AS x"],
    ['PRAGMA query_only = OFF'],
    ['SELECT 1; DROP TABLE flight_telemetry'],
    [''],
  ])('rejects %s', (q) => {
    expect(() => checkQuery(q)).toThrow(SqlRejected);
  });

  it('stops a query that never ends', async () => {
    const started = Date.now();
    await expect(runSql('WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM c) SELECT COUNT(*) FROM c', tables))
      .rejects.toThrow(/stopped/);
    expect(Date.now() - started).toBeLessThan(5000);
  });

  it('turns SQL errors into a rejection instead of crashing', async () => {
    await expect(runSql('SELECT no_such_column FROM flight_telemetry', tables)).rejects.toThrow(SqlRejected);
  });
});

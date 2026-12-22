import type { Pool, PoolClient } from 'pg';
import type { ReadinessCheck } from '../health/readiness.token';

const READINESS_QUERY_TIMEOUT_MS = 1_000;

export function createReadinessCheck(pool: Pool): ReadinessCheck {
  return async (): Promise<boolean> => {
    let client: PoolClient | undefined;
    let transactionStarted = false;

    try {
      const connection = await pool.connect();
      client = connection;
      await connection.query('BEGIN');
      transactionStarted = true;
      await connection.query(`SET LOCAL statement_timeout = '${READINESS_QUERY_TIMEOUT_MS}ms'`);
      const result = await connection.query('SELECT 1');
      return result.rowCount === 1;
    } catch {
      return false;
    } finally {
      if (client) {
        if (transactionStarted) {
          try {
            await client.query('ROLLBACK');
          } catch {
            // The connection may already be unusable after a timeout.
          }
        }
        client.release();
      }
    }
  };
}

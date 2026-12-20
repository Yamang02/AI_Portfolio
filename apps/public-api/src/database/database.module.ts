import {
  Inject,
  Injectable,
  Module,
  type OnApplicationShutdown,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { DATABASE, DATABASE_POOL } from './database.tokens';
import { publicReadSchema } from './schema';
import { createPostgresPool } from './postgres-pool';

@Injectable()
class DatabaseShutdown implements OnApplicationShutdown {
  constructor(@Inject(DATABASE_POOL) private readonly pool: Pool) {}

  async onApplicationShutdown(): Promise<void> {
    await this.pool.end();
  }
}

@Module({
  providers: [
    {
      provide: DATABASE_POOL,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => createPostgresPool({
        connectionString: config.getOrThrow<string>('databaseUrl'),
        max: config.getOrThrow<number>('databasePoolMax'),
        connectionTimeoutMillis: config.getOrThrow<number>('databaseConnectionTimeoutMs'),
        idleTimeoutMillis: config.getOrThrow<number>('databaseIdleTimeoutMs'),
        statementTimeoutMillis: config.getOrThrow<number>('databaseStatementTimeoutMs'),
      }),
    },
    {
      provide: DATABASE,
      inject: [DATABASE_POOL],
      useFactory: (pool: Pool) => drizzle(pool, { schema: publicReadSchema }),
    },
    DatabaseShutdown,
  ],
  exports: [DATABASE, DATABASE_POOL],
})
export class DatabaseModule {}

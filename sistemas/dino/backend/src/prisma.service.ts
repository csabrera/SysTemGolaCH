import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '../generated/prisma';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private pool: Pool;

  constructor() {
    const connectionString = process.env.DATABASE_URL || 'postgresql://stg_admin:stg_secret_2024@localhost:5432/systemgolach';
    const schema = process.env.SYSTEM_SCHEMA || 'public';

    const pool = new Pool({
      connectionString,
      options: `-c search_path=${schema}`,
    });
    const adapter = new PrismaPg(pool);
    super({ adapter });
    this.pool = pool;
  }

  async onModuleInit() {
    await this.$connect();
    console.log(`Prisma conectado (schema: ${process.env.SYSTEM_SCHEMA || 'public'})`);
  }

  async onModuleDestroy() {
    await this.$disconnect();
    await this.pool.end();
  }
}

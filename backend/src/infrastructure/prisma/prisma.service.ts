import { PrismaClient } from '../../generated/prisma/client.js';
import {
  Injectable,
  Logger,
  OnModuleInit,
  OnModuleDestroy,
} from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';

// Ping slightly more often than the pool's idle timeout so the connection never goes cold
const KEEPALIVE_INTERVAL_MS = 4 * 60 * 1000;
const POOL_IDLE_TIMEOUT_MS = 5 * 60 * 1000;

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);
  private keepAliveTimer?: NodeJS.Timeout;

  constructor() {
    const adapter = new PrismaPg({
      connectionString: process.env.DATABASE_URL!,
      max: 10,
      // pg's default is 10s, which closes the connection between requests
      idleTimeoutMillis: POOL_IDLE_TIMEOUT_MS,
      // fail with a clear error instead of hanging forever
      connectionTimeoutMillis: 15_000,
      // stops NATs / poolers from silently dropping idle TCP connections
      keepAlive: true,
    });

    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();

    // With the pg driver adapter, $connect() is lazy. Run a real query so the
    // TCP + TLS + auth handshake happens now, not on the first user request.
    const start = Date.now();
    await this.$queryRaw`SELECT 1`;
    this.logger.log(`Database warm-up took ${Date.now() - start}ms`);

    this.keepAliveTimer = setInterval(() => {
      this.$queryRaw`SELECT 1`.catch((err) =>
        this.logger.warn(`DB keep-alive ping failed: ${err?.message ?? err}`),
      );
    }, KEEPALIVE_INTERVAL_MS);
    // don't let this timer keep the process alive on shutdown
    this.keepAliveTimer.unref();
  }

  async onModuleDestroy() {
    if (this.keepAliveTimer) clearInterval(this.keepAliveTimer);
    await this.$disconnect();
  }
}

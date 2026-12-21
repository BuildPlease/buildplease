import type { Logger } from '@buildplease/core/node';
import type { FastifyInstance } from 'fastify';

const LOG_PREFIX = '[Server]';

type ShutdownReason = 'SIGINT' | 'SIGTERM' | 'uncaughtException' | 'unhandledRejection';

/**
 * @description Closes the server once on a stop signal or a fatal error, then exits the process.
 */
export class ServerShutdownHandler {
  private isShuttingDown = false;
  private exitCode = 0;

  public constructor(private readonly logger: Logger) {}

  /**
   * @description Shuts the server down on a stop signal or a fatal error of the process.
   * @param server - The server to close.
   */
  public watchProcess(server: FastifyInstance): void {
    const close = () => server.close();

    process.on('SIGINT', () => this.shutdown(close, 'SIGINT'));
    process.on('SIGTERM', () => this.shutdown(close, 'SIGTERM'));
    process.on('uncaughtException', (error) => this.shutdown(close, 'uncaughtException', error));
    process.on('unhandledRejection', (error) => this.shutdown(close, 'unhandledRejection', error));
  }

  /**
   * @description Closes the server once, logs why, then exits the process with 0, or 1 after a fatal error or a failed close.
   * @param close - Closes the server.
   * @param reason - Why the process stops.
   * @param error - The fatal error, if one caused it.
   */
  public async shutdown(close: () => Promise<void>, reason: ShutdownReason, error?: unknown): Promise<void> {
    if (reason === 'uncaughtException' || reason === 'unhandledRejection') {
      this.exitCode = 1;
      this.logger.error(`${LOG_PREFIX} 🚨 Fatal error during shutdown`, { error: error });
    }

    if (this.isShuttingDown) return;
    this.isShuttingDown = true;

    this.logger.warn(`${LOG_PREFIX} ⛔ Shutdown: ${reason}`);

    try {
      await close();
      this.logger.info(`${LOG_PREFIX} ✅ Closed`);
    } catch (error) {
      this.exitCode = 1;
      this.logger.error(`${LOG_PREFIX} ❌ Close failed`, { error: error });
    }

    process.exit(this.exitCode);
  }
}

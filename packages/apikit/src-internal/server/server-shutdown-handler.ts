import type { Logger } from '@buildplease/core/node';

const LOG_PREFIX = '[Server]';

export type ShutdownReason = 'SIGINT' | 'SIGTERM' | 'uncaughtException' | 'unhandledRejection';

/**
 * @description Closes the server once on a stop signal or a fatal error, then exits the process.
 */
export class ServerShutdownHandler {
  private isShuttingDown = false;
  private exitCode = 0;

  public constructor(
    private readonly logger: Logger,
    private readonly closeServer: () => Promise<void>,
  ) {}

  public watchProcess(): void {
    process.on('SIGINT', () => this.shutdown('SIGINT'));
    process.on('SIGTERM', () => this.shutdown('SIGTERM'));
    process.on('uncaughtException', (error) => this.shutdown('uncaughtException', error));
    process.on('unhandledRejection', (error) => this.shutdown('unhandledRejection', error));
  }

  public async shutdown(reason: ShutdownReason, error?: unknown): Promise<void> {
    if (reason === 'uncaughtException' || reason === 'unhandledRejection') {
      this.exitCode = 1;
      this.logger.error(`${LOG_PREFIX} 🚨 Fatal error during shutdown`, { error: error });
    }

    if (this.isShuttingDown) return;
    this.isShuttingDown = true;

    this.logger.warn(`${LOG_PREFIX} ⛔ Shutdown: ${reason}`);

    try {
      await this.closeServer();
      this.logger.info(`${LOG_PREFIX} ✅ Closed`);
    } catch (error) {
      this.exitCode = 1;
      this.logger.error(`${LOG_PREFIX} ❌ Close failed`, { error: error });
    }

    process.exit(this.exitCode);
  }
}

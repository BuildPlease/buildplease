import type { Logger } from '@buildplease/core/node';

const LOG_PREFIX = '[Server]';

type ShutdownReason = 'SIGINT' | 'SIGTERM' | 'uncaughtException' | 'unhandledRejection';

export function makeShutdownHandler(
  close: () => Promise<void>,
  logger: Logger,
): (reason: ShutdownReason, error?: unknown) => Promise<void> {
  let isShuttingDown = false;
  let exitCode = 0;

  return async (reason, error) => {
    if (reason === 'uncaughtException' || reason === 'unhandledRejection') {
      exitCode = 1;
      logger.error(`${LOG_PREFIX} 🚨 Fatal error during shutdown`, { error: error });
    }

    if (isShuttingDown) return;
    isShuttingDown = true;

    logger.warn(`${LOG_PREFIX} ⛔ Shutdown: ${reason}`);

    try {
      await close();
      logger.info(`${LOG_PREFIX} ✅ Closed`);
    } catch (error) {
      exitCode = 1;
      logger.error(`${LOG_PREFIX} ❌ Close failed`, { error: error });
    }

    process.exit(exitCode);
  };
}

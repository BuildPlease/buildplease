import { runMain } from '@src-cli/run';
import { APIKIT_ENVIRONMENT_VARIABLE } from '@src-internal/configuration/selection';
import { afterEach, describe, expect, it, vi } from 'vitest';

describe('runMain', () => {
  const sut = runMain;

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it('when no command is given, then it prints the help and succeeds', async () => {
    const writeSpy = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);

    const status = await sut([]);

    expect(status).toBe(0);
    expect(writeSpy).toHaveBeenCalled();
  });

  it('given a parent NODE_ENV, when a command runs, then the child gets the environment, NODE_ENV and its arguments and its exit code is returned', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    const script = [
      `const environment = process.env.${APIKIT_ENVIRONMENT_VARIABLE};`,
      'const nodeEnvironment = process.env.NODE_ENV;',
      'const args = process.argv.slice(1);',
      "process.exit(environment === '-test' && nodeEnvironment === 'production' && args.join(',') === 'first,second' ? 7 : 91);",
    ].join('');

    const status = await sut(['run', '--env', '-test', '--', process.execPath, '-e', script, 'first', 'second']);

    expect(status).toBe(7);
  });

  it.skipIf(process.platform === 'win32')(
    'when the child exits by a signal, then it returns 128 plus the signal number',
    async () => {
      const script = "process.kill(process.pid, 'SIGTERM')";

      const status = await sut(['run', '--env', 'test', '--', process.execPath, '-e', script]);

      expect(status).toBe(143);
    },
  );

  it.each([
    ['an unknown command', ['unknown']],
    ['build with arguments', ['build', '--env', 'test']],
    ['run without the "--" separator', ['run']],
    ['run without an environment', ['run', '--', process.execPath]],
    ['run with two environments', ['run', '--env', 'test', '--env', 'production', '--', process.execPath]],
  ])('given %s, when it runs, then it fails', async (_name, argv) => {
    const promise = sut(argv);

    await expect(promise).rejects.toThrow();
  });
});

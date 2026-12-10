import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline as pipelineAsync } from 'node:stream/promises';

import { type Logger, createDirectoryAsync, removePathAsync, resolveDirectoryAsync } from '@buildplease/core/node';
import { FrameworkIdentity } from '@buildplease/identity';
import { inject, injectable } from 'inversify';

import type { FormatType, TemporaryFileRepository } from '@/file';
import { Symbols } from '@/symbols';

const LOG_PREFIX = '[ApiKit:TemporaryFile]';

@injectable()
export class TemporaryFileRepositoryImpl implements TemporaryFileRepository {
  private readonly rootDir: string;

  constructor(
    @inject(Symbols.DI.Logging.Logger)
    private readonly logger: Logger,
  ) {
    this.rootDir = fs.mkdtempSync(path.resolve(os.tmpdir(), `${FrameworkIdentity.name}-apikit-`));
  }

  get rootDirectory(): string {
    return this.rootDir;
  }

  async createDirectory(relativePath: string): Promise<string> {
    const abs = this.resolvePath(relativePath);
    try {
      return await createDirectoryAsync(abs);
    } catch (error) {
      this.logger.error(`${LOG_PREFIX} Create directory failed`, { error: error, details: { abs: abs } });
      throw error;
    }
  }

  async deleteDirectory(relativePath: string): Promise<void> {
    const abs = this.resolvePath(relativePath);
    try {
      await removePathAsync(abs, { recursive: true, force: true });
    } catch (error) {
      this.logger.error(`${LOG_PREFIX} Delete directory failed`, { error: error, details: { abs: abs } });
      throw error;
    }
  }

  async save(
    filename: string,
    content: NodeJS.ReadableStream | Buffer,
    type: FormatType,
    relativeDirectory: string,
  ): Promise<string> {
    const fileAbs = this.resolvePath(path.join(relativeDirectory, `${filename}.${type.extension}`));
    const dirAbs = path.dirname(fileAbs);

    try {
      // Ensure parent directory exists (and is a directory).
      await createDirectoryAsync(dirAbs);
      await resolveDirectoryAsync(dirAbs);

      if (Buffer.isBuffer(content)) {
        await fs.promises.writeFile(fileAbs, content);
        return fileAbs;
      }

      if (content instanceof Readable) {
        const writeStream = fs.createWriteStream(fileAbs);
        try {
          await pipelineAsync(content, writeStream);
          return fileAbs;
        } finally {
          writeStream.close();
        }
      }

      const error = new Error('Unsupported content type: expected Buffer or Readable.');

      this.logger.error(`${LOG_PREFIX} Save unsupported content`, {
        error: error,
        details: { fileAbs: fileAbs, typeof: typeof content },
      });
      throw error;
    } catch (error) {
      this.logger.error(`${LOG_PREFIX} Save failed`, {
        error: error,
        details: {
          fileAbs: fileAbs,
          relativeDirectory: relativeDirectory,
          filename: filename,
          extension: type.extension,
        },
      });
      throw error;
    }
  }

  async delete(relativeFilePath: string): Promise<void> {
    const abs = this.resolvePath(relativeFilePath);
    try {
      await removePathAsync(abs, { recursive: false, force: true });
    } catch (error) {
      this.logger.error(`${LOG_PREFIX} Delete failed`, { error: error, details: { abs: abs } });
      throw error;
    }
  }

  public async close(): Promise<void> {
    await removePathAsync(this.rootDir, { recursive: true, force: true });
  }

  /**
   * @description Resolves a path relative to the temporary directory.
   * @param relativePath - Path relative to the temporary directory.
   * @returns Absolute path strictly inside the temporary directory.
   * @throws If the path resolves to the temporary directory itself or outside it.
   */
  private resolvePath(relativePath: string): string {
    const absolutePath = path.resolve(this.rootDir, relativePath);

    if (isInsideDirectory(this.rootDir, absolutePath)) return absolutePath;

    const error = new Error(`Path outside temporary directory: "${relativePath}"`);
    this.logger.error(`${LOG_PREFIX} Path rejected`, {
      error: error,
      details: { root: this.rootDir, attempted: absolutePath },
    });
    throw error;
  }
}

function isInsideDirectory(directory: string, absolutePath: string): boolean {
  const pathFromDirectory = path.relative(directory, absolutePath);

  if (pathFromDirectory === '' || path.isAbsolute(pathFromDirectory)) return false;

  return pathFromDirectory !== '..' && !pathFromDirectory.startsWith(`..${path.sep}`);
}

import type { FormatType } from './format-type';

export interface TemporaryFileRepository {
  /**
   * Absolute path to the private ApiKit temporary directory used for all operations.
   * Valid for the lifetime of the repository binding.
   */
  get rootDirectory(): string;

  /**
   * Ensure a subdirectory under the temp root exists.
   *
   * @param relativePath - A subpath like `request-id/cover`. Treated as relative to the temp root.
   * @returns Absolute path to the created/existing directory.
   * @throws If the directory cannot be created.
   */
  createDirectory(relativePath: string): Promise<string>;

  /**
   * Remove a directory (recursively) under the temp root.
   *
   * @param relativePath - A subpath like `request-id/cover`. Treated as relative to the temp root.
   * @returns Resolves when deletion completes. No-op if it doesn’t exist.
   * @throws If the deletion fails.
   */
  deleteDirectory(relativePath: string): Promise<void>;

  /**
   * Persist a file under the temp root.
   *
   * The final filename will be `<filename>.<type.extension>`.
   *
   * @param filename - Basename without extension (e.g., `cover`, `preview_0`).
   * @param content - Buffer or Readable stream to write.
   * @param type - Output type providing the file extension.
   * @param relativeDirectory - Subdirectory under the temp root (e.g., `request-id/cover`).
   * @returns Absolute file path written on disk.
   * @throws If writing fails or content type is unsupported.
   */
  save(
    filename: string,
    content: NodeJS.ReadableStream | Buffer,
    type: FormatType,
    relativeDirectory: string,
  ): Promise<string>;

  /**
   * Remove a file under the temp root.
   *
   * @param relativeFilePath - Subpath like `request-id/cover/cover.jpeg`.
   * @returns Resolves when deletion completes. No-op if it doesn’t exist.
   * @throws If the deletion fails.
   */
  delete(relativeFilePath: string): Promise<void>;
}

/**
 * @description File of a multipart body. Its content can be read once, as a stream or as bytes, like a web `File`.
 */
export class MultipartFile {
  private isRead = false;

  public constructor(
    public readonly fileName: string,
    public readonly mimeType: string,
    private readonly content: ReadableStream<Uint8Array>,
  ) {}

  /**
   * @description Returns the content as it arrives.
   * @throws Error when the content was already read.
   */
  public stream(): ReadableStream<Uint8Array> {
    return this.take();
  }

  /**
   * @description Reads the whole content into memory.
   * @throws Error when the content was already read.
   */
  public async bytes(): Promise<Uint8Array> {
    const buffer = await new Response(this.take()).arrayBuffer();

    return new Uint8Array(buffer);
  }

  // MARK: - Private

  private take(): ReadableStream<Uint8Array> {
    if (this.isRead) throw new Error(`Multipart file "${this.fileName}" was already read.`);

    this.isRead = true;
    return this.content;
  }
}

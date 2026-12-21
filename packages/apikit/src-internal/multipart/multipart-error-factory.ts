import { type ApiError, ApiErrorFactory } from '@/error';

export class MultipartErrorFactory {
  /**
   * @description Makes the client error of one multipart field, in the issue format of DTO validation.
   * @param field - Name of the field or file.
   * @param message - What is wrong, in English, for developers.
   */
  public static make(field: string, message: string): ApiError {
    return ApiErrorFactory.make('Validation.INVALID_PROPERTIES', {
      details: { issues: [{ code: 'invalid_format', path: [field], message: message }] },
    });
  }
}

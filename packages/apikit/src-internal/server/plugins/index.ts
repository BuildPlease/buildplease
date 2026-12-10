import fpBasicAuth from './basic-auth';
import fpCookie from './cookie';
import fpCors from './cors';
import fpHealth from './health';
import fpMetrics from './metrics';
import fpMultipart from './multipart';
import fpRequestLogger from './request-logger';
import fpRequestMetadata from './request-metadata';
import fpRequestScope from './request-scope';
import fpStaticFiles from './static-files';
import fpView from './view';

// MARK: - Plugins

export const FastifyPlugins = {
  basicAuth: fpBasicAuth,
  cookie: fpCookie,
  cors: fpCors,
  health: fpHealth,
  metrics: fpMetrics,
  multipart: fpMultipart,
  requestLogger: fpRequestLogger,
  requestMetadata: fpRequestMetadata,
  requestScope: fpRequestScope,
  staticFiles: fpStaticFiles,
  view: fpView,
} as const;

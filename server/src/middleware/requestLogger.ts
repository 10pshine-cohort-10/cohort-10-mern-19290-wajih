import pinoHttp from "pino-http";
import { logger } from "../utils/logger";

const sanitizeUrl = (rawUrl: string | undefined): string => {
  if (!rawUrl) return "";
  // Strip private query parameters (such as search text and filters) from log records
  return rawUrl.split("?")[0];
};

export const requestLogger = pinoHttp({
  logger,
  // Exclude sensitive authorization and credential headers from logs
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "headers.authorization",
      "req.query.search",
      "req.query.q"
    ],
    censor: "[REDACTED]"
  },
  serializers: {
    req: (req) => ({
      id: req.id,
      method: req.method,
      url: sanitizeUrl(req.url),
      params: req.params,
      remoteAddress: req.remoteAddress,
      remotePort: req.remotePort
    })
  },
  customLogLevel: (_req, res, err) => {
    if (res.statusCode >= 500 || err) return "error";
    if (res.statusCode >= 400) return "warn";
    return "info";
  },
  customSuccessMessage: (req, res) => {
    return `${req.method} ${sanitizeUrl(req.url)} completed with status ${res.statusCode}`;
  },
  customErrorMessage: (req, res, err) => {
    return `${req.method} ${sanitizeUrl(req.url)} failed with status ${res.statusCode}: ${err.message}`;
  }
});

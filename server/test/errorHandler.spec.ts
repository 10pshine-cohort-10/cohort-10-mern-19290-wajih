import { expect } from "chai";
import { Writable } from "stream";
import pino from "pino";
import { Request, Response, NextFunction } from "express";
import { createErrorHandler, ErrorWithMetadata } from "../src/middleware/errorHandler";

describe("Error Handler Middleware", () => {
  it("should strip query strings from err.message and err.stack in 5xx logs while preserving stack frames", async () => {
    try {
      const logChunks: string[] = [];
      const stream = new Writable({
        write(chunk, _encoding, callback) {
          logChunks.push(chunk.toString());
          callback();
        }
      });

      const testLogger = pino({ level: "info" }, stream);
      const handler = createErrorHandler(testLogger);

      const err: ErrorWithMetadata = new Error(
        "Request failed at https://api.example.com/notes?token=secret_query_token_999"
      );
      err.stack = [
        "Error: Request failed at https://api.example.com/notes?token=secret_query_token_999",
        "    at Object.<anonymous> (/app/src/controllers/noteController.ts:42:11)",
        "    at processTicksAndRejections (node:internal/process/task_queues:95:5)"
      ].join("\n");

      const req = {
        originalUrl: "/api/notes?token=secret_query_token_999",
        url: "/api/notes?token=secret_query_token_999",
        method: "GET",
        ip: "127.0.0.1"
      } as Request;

      let statusResult = 0;
      let jsonResult: Record<string, unknown> = {};
      const res = {
        status(code: number) {
          statusResult = code;
          return this;
        },
        json(payload: Record<string, unknown>) {
          jsonResult = payload;
          return this;
        }
      } as unknown as Response;

      const next: NextFunction = () => {};

      handler(err, req, res, next);

      const output = logChunks.join("");
      expect(statusResult).to.equal(500);
      expect(jsonResult.success).to.be.false;
      expect(output).to.not.include("secret_query_token_999");
      expect(output).to.not.include("?token=");
      expect(output).to.include("noteController.ts:42:11");
      expect(output).to.include("processTicksAndRejections");
    } catch (error) {
      throw error;
    }
  });
});

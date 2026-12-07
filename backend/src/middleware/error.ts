import type { NextFunction, Request, Response } from "express";
import { ZodError, z } from "zod";
import { HttpError } from "../utils/errors.js";

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    const fields = z.flattenError(err).fieldErrors as Record<string, string[] | undefined>;
    return res.status(422).json({
      error: { code: "VALIDATION_ERROR", message: "Invalid input", fieldErrors: Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, v?.[0]])) },
    });
  }
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: { code: err.code, message: err.message, fieldErrors: err.fieldErrors } });
  }
  console.error(err);
  res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Unexpected server error" } });
}

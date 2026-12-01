import type { ErrorRequestHandler } from "express";
import { ApplicationError } from "../lib/errors.ts";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
    if (err instanceof ApplicationError) {
        return res.status(err.statusCode).json( err.toResponse() );
    }
    
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
};
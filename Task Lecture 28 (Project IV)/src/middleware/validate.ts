import type { RequestHandler } from "express";
import z from "zod";
import { ValidationError } from "../lib/errors.ts";

export function validateBody(schema:z.ZodObject):RequestHandler {
    return (req, _res, next) => {
        const result = schema.safeParse(req.body);
        
        if (result.success) {
            req.body = result.data;
            return next();
        } 
    
        return next(new ValidationError("Invalid request body", z.treeifyError(result.error)));
    };
}

export function validateParams(schema: z.ZodObject): RequestHandler {
    return (req, _res, next) => {
        const result = schema.safeParse(req.params);

        if(result.success) {
            return next();
        }
        
        return next(new ValidationError("Invalid route parameters", z.treeifyError(result.error)));
    }
}
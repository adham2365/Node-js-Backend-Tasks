import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { envSchema } from "../lib/env.ts";
import { UnauthorizedError } from "../lib/errors.ts";

export const checkAuth:RequestHandler = (req, _res, next) => {
    // get token
    const token: unknown = req.cookies.flashcards_token;
    
    if (typeof token !== "string") {
        return next(new UnauthorizedError("Authentication required"));
    }

    // verify token
    return jwt.verify(token, envSchema.JWT_SECRET, (err, decodedUser) => {
        
        // failed ---> error
        if(err || !decodedUser || typeof decodedUser === "string") {
            return next(new UnauthorizedError("Authentication required"));
        }
        
        // success ---> next()
        req.user = {
            id: decodedUser.id,
            email: decodedUser.email,
            created_at: decodedUser.created_at
        };
        return next();
    });
}
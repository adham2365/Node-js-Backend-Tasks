import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { checkUserByEmail, me, register } from "../queries/auth.queries.ts";
import { validateBody } from "../middleware/validate.ts";
import { loginSchema, registerSchema } from "../validation-schemas/auth.ts";
import { checkAuth } from "../middleware/checkAuth.ts";
import { envSchema } from "../lib/env.ts";
import { ConflictError, UnauthorizedError } from "../lib/errors.ts";

export const authRouter = express.Router();

authRouter.post("/register", validateBody(registerSchema), async (req, res, next) => {
    const email:string = req.body.email;

    const existingUser = await checkUserByEmail(email);
    if(existingUser){
        return next(new ConflictError());
    }

    const password_hash = await bcrypt.hash(req.body.password, 10);

    const user = await register(email, password_hash);

    return res.status(201).json({ user });
});

authRouter.post("/login", validateBody(loginSchema), async (req, res, next) => {
    const {email, password}: {email:string, password:string} = req.body;

    const user = await checkUserByEmail(email);
    if(!user){
        return next(new UnauthorizedError("Invalid email or password"));
    }

    // compare password
    const isValid = await bcrypt.compare(password, user.password_hash);
    if(!isValid){
        return next(new UnauthorizedError("Invalid email or password"));
    }

    // generate token
    const token = jwt.sign({
        id: user.id,
        email: user.email,
        created_at: user.created_at
    }, envSchema.JWT_SECRET);
    
    // create cookie
    res.cookie("flashcards_token", token, {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    return res.status(200).json({
        user: {
            id: user.id,
            email: user.email,
            created_at: user.created_at
        }
    })
});

authRouter.post("/logout", (_req, res) => {
    res.clearCookie("flashcards_token");
    
    return res.status(200).json({
        ok: true
    });
});

authRouter.get("/me", checkAuth, async (req, res) => {
    const user = await me(req.user.id);
    
    return res.status(200).json({ user });
});
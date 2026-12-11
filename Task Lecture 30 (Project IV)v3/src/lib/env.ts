import z from "zod";

export const envSchema = z.object({
    DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
    PORT: z.coerce.number().min(1),
    JWT_SECRET: z.string().min(1, "JWT_SECRET is required"),
    NODE_ENV: z.enum(["development", "production", "test"],
        "NODE_ENV must be either development, production, or test"
    )
}).parse(process.env);
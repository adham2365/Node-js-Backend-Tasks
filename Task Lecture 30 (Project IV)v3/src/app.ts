import path from "node:path";
import express, { type Express } from "express";
import cookieParser from "cookie-parser";
import { authRouter } from "./routes/auth.routes.ts";
import { collectionsRouter } from "./routes/collections.routes.ts";
import { flashcardsRouter } from "./routes/flashcards.routes.ts";
import { errorHandler } from "./middleware/errorHandler.ts";
import { checkAuth } from "./middleware/checkAuth.ts";
import { validateParams } from "./middleware/validate.ts";
import { collectionIdSchema } from "./validation-schemas/collections.ts";

export function createApp(): Express {
  const app = express();

  app.use(express.json());
  app.use(cookieParser());

  app.use((req, _res, next) => {
    console.log(new Date().toLocaleString(), req.method, req.url);
    next();
  });

  app.use("/api/auth", authRouter);
  app.use("/api/collections", checkAuth, collectionsRouter);
  app.use("/api/collections/:collectionId/cards", checkAuth, validateParams(collectionIdSchema), flashcardsRouter);
  app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads")));
  app.use(express.static(path.resolve(process.cwd(), "public")));
  app.use(errorHandler);

  return app;
}

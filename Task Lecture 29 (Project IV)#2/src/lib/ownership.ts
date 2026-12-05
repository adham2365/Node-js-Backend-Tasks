import type { RequestHandler } from "express";
import { and, eq } from "drizzle-orm";
import { db } from "../db/index.ts";
import { collections, flashcards } from "../db/schema.ts";
import { NotFoundError } from "../lib/errors.ts";

export const requireOwnedCollection: RequestHandler = async (req, _res, next) => {
    const collectionId = Number(req.params.collectionId);

    const [collection] = await db
      .select()
      .from(collections)
      .where( and( eq( collections.id, collectionId ), eq( collections.user_id, req.user.id ) ) );

    if (!collection) {
        return next(new NotFoundError("Collection not found"));
    }

    return next();
};

export const requireOwnedFlashcard: RequestHandler = async (req, _res, next) => {
    const collectionId = Number(req.params.collectionId);
    const flashcardId = Number(req.params.cardId);

    const [row] = await db
      .select()
      .from(flashcards)
      .innerJoin(collections, eq(flashcards.collection_id, collections.id))
      .where( and( 
        eq(flashcards.id, flashcardId),
        eq(flashcards.collection_id, collectionId),
        eq(collections.user_id, req.user.id)
    ));

    if (!row) {
        return next(new NotFoundError("Flashcard not found"));
    }

    return next();
};
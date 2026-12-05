import express from "express";
import { createFlashcard, deleteFlashcard, getAllFlashcards, updateFlashcard } from "../queries/flashcard.queries.ts";
import { requireOwnedCollection, requireOwnedFlashcard } from "../lib/ownership.ts";
import { validateBody, validateParams } from "../middleware/validate.ts";
import { cardIdSchema, cardInsertSchema, cardUpdateSchema } from "../validation-schemas/flashcards.ts";
import { toFlashcardDTO } from "../lib/mappers.ts";
import { getUploadedImages, uploadImages } from "../lib/upload.ts";

export const flashcardsRouter = express.Router({ mergeParams: true });

flashcardsRouter.get("/", requireOwnedCollection, async (req, res) => {
    const cards = await getAllFlashcards(Number(req.params.collectionId));
    return res.status(200).json({ cards: cards.map((e) => toFlashcardDTO(e)) });
});

flashcardsRouter.post("/", requireOwnedCollection, uploadImages(), validateBody(cardInsertSchema), async (req, res) => {
    const { front, back } = getUploadedImages(req);
    const card = await createFlashcard(Number(req.params.collectionId), req.body, front, back);
    return res.status(201).json({ card: toFlashcardDTO(card) });
});

flashcardsRouter.patch("/:cardId", requireOwnedFlashcard, validateParams(cardIdSchema), uploadImages(), validateBody(cardUpdateSchema.partial()), async (req, res) => {
    const { front, back } = getUploadedImages(req);
    const card = await updateFlashcard(Number(req.params.cardId), req.body, front, back);
    return res.status(200).json({ card: toFlashcardDTO(card) });
});

flashcardsRouter.delete("/:cardId", requireOwnedFlashcard, validateParams(cardIdSchema), async (req, res) => {
    await deleteFlashcard(Number(req.params.cardId));
    return res.status(200).json({ ok: true });
});
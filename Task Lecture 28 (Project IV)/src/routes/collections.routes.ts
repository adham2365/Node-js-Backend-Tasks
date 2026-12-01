import express from "express";
import { createCollection, deleteCollection, getAllCollections, getCollectionById, renameCollection } from "../queries/collection.queries.ts";
import { validateBody, validateParams } from "../middleware/validate.ts";
import { collectionIdSchema, collectionSchema } from "../validation-schemas/collections.ts";
import { requireOwnedCollection } from "../lib/ownership.ts";
import { toCollectionDTO } from "../lib/mappers.ts";

export const collectionsRouter = express.Router();

collectionsRouter.get("/", async (req, res) => {
    const collections = await getAllCollections(req.user.id);
    return res.status(200).json({ collections });
});

collectionsRouter.get("/:collectionId", validateParams(collectionIdSchema), requireOwnedCollection, async (req, res) => {
    const collection = await getCollectionById(req.user.id, Number(req.params.collectionId));
    return res.status(200).json({ collection });
});

collectionsRouter.post("/", validateBody(collectionSchema), async (req, res) => {
    const collection = await createCollection(req.body, req.user.id);
    return res.status(201).json({ collection: toCollectionDTO(collection) });
});

collectionsRouter.patch("/:collectionId", validateParams(collectionIdSchema), validateBody(collectionSchema), requireOwnedCollection, async (req, res) => {
    const collection = await renameCollection(req.body, req.user.id, Number(req.params.collectionId));
    return res.status(200).json({ collection });
});

collectionsRouter.delete("/:collectionId", validateParams(collectionIdSchema), requireOwnedCollection, async (req, res) => {
    await deleteCollection(req.user.id, Number(req.params.collectionId));
    return res.status(200).json({ ok: true });
})
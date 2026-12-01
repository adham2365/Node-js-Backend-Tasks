import { db } from "../db/index.ts";
import { collections, flashcards } from "../db/schema.ts";
import { and, count, eq } from "drizzle-orm";
import { deleteImage } from "../lib/upload.ts";

export async function getAllCollections(userId: number) {
    const userCollections = await db
    .select({
        id: collections.id,
        userId: collections.user_id,
        title: collections.title,
        cardCount: count(flashcards.id),
        createdAt: collections.created_at
    })
    .from(collections)
    .where(eq(collections.user_id, userId))
    .leftJoin(flashcards, eq(flashcards.collection_id, collections.id))
    .groupBy(collections.id);

    return userCollections;
}

export async function getCollectionById(userId: number, collectionId: number) {
    const [userCollection] = await db
    .select({
        id: collections.id,
        userId: collections.user_id,
        title: collections.title,
        cardCount: count(flashcards.id),
        createdAt: collections.created_at
    })
    .from(collections)
    .where( and( eq( collections.user_id, userId ), eq( collections.id, collectionId ) ) )
    .innerJoin(flashcards, eq(flashcards.collection_id, collections.id))
    .groupBy(collections.id);

    return userCollection;
}

export async function createCollection(body: Record<string, string>, userId: number) {
    const [userCollection] = await db
    .insert(collections)
    .values({
        user_id: userId,
        title: String(body.title)
    })
    .returning();

    if(!userCollection) {
        throw new Error("Failed to create collection");
    }

    return userCollection;
}

export async function renameCollection(body: Record<string, string>, userId: number, collectionId: number) {
    const renamedCollection = db.$with('renamed_collection').as(
        db
        .update(collections)
        .set({ title: body.title })
        .where( and( eq( collections.user_id, userId ), eq( collections.id, collectionId ) ) )
        .returning()
    );

    const [userCollection] = await db
    .with(renamedCollection)
    .select({
        id: renamedCollection.id,
        userId: renamedCollection.user_id,
        title: renamedCollection.title,
        cardCount: count(flashcards.id),
        createdAt: renamedCollection.created_at,
    })
    .from(renamedCollection)
    .innerJoin(flashcards, eq(flashcards.collection_id, renamedCollection.id))
    .groupBy(renamedCollection.id, renamedCollection.user_id, renamedCollection.title, renamedCollection.created_at);

    return userCollection
}

export async function deleteCollection(userId: number, collectionId: number) {
    deleteImageFile(collectionId);
    
    return await db
    .delete(collections)
    .where( and( eq( collections.user_id, userId ), eq( collections.id, collectionId ) ) );
}

async function deleteImageFile(collectionId: number) {
    const images = await db
    .select({
        front_image_path: flashcards.front_image_path,
        back_image_path: flashcards.back_image_path
    })
    .from(flashcards)
    .where(eq(flashcards.collection_id, collectionId));

    images.map(async (e) => {
        await deleteImage(e.front_image_path),
        await deleteImage(e.back_image_path)
    });

    return;
}
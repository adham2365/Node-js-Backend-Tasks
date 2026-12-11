import { db } from "../db/index.ts";
import { flashcards } from "../db/schema.ts";
import { eq } from "drizzle-orm";
import { deleteImage } from "../lib/upload.ts";
import { NotFoundError } from "../lib/errors.ts";

export async function getAllFlashcards(collectionId: number) {
    const collectionFlashcards = await db
    .select()
    .from(flashcards)
    .where(eq(flashcards.collection_id, collectionId))
    .orderBy(flashcards.id);
    
    return collectionFlashcards;
}

export async function createFlashcard(collectionId: number, body: Record<string, string>, frontImage: string | undefined, backImage: string | undefined) {
    const [collectionFlashcard] = await db
    .insert(flashcards)
    .values({
        collection_id: collectionId,
        front_text: String(body.frontText),
        front_image_path: frontImage? frontImage : null,
        back_text: String(body.backText),
        back_image_path: backImage? backImage : null,
        updated_at: new Date()
    })
    .returning();

    if(!collectionFlashcard) {
        throw new Error("Failed to create collection");
    }

    return collectionFlashcard;
}

export async function updateFlashcard(cardId: number, body: Record<string, string>, frontImage: string | undefined, backImage: string | undefined) {
    if(body.removeFrontImage) {
        await deleteImageFile(cardId, true);
    }

    if(body.removeBackImage) {
        await deleteImageFile(cardId, false, true);
    }

    const [collectionFlashcard] = await db
    .update(flashcards)
    .set({
        front_text: body.frontText,
        front_image_path: body.removeFrontImage? null : frontImage,
        back_text: body.backText,
        back_image_path: body.removeBackImage? null : backImage,
        updated_at: new Date()
    })
    .where(eq(flashcards.id, cardId))
    .returning();

    if(!collectionFlashcard) {
        throw new NotFoundError("Flashcard not found");
    }

    return collectionFlashcard;
}

export async function deleteFlashcard(cardId: number) {
    await deleteImageFile(cardId, true, true);

    return await db
    .delete(flashcards)
    .where(eq(flashcards.id, cardId))
    .returning();
}

async function deleteImageFile(cardId: number, front = false, back = false) {
    const [images] = await db
    .select({
        front_image_path: flashcards.front_image_path,
        back_image_path: flashcards.back_image_path
    })
    .from(flashcards)
    .where(eq(flashcards.id, cardId));

    if(images) {
        if(front) {
            await deleteImage(images.front_image_path);
        }

        if(back) {
            await deleteImage(images.back_image_path);
        }
    }

    return;
}
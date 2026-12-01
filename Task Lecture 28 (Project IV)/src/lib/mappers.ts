import type { collections, flashcards } from "../db/schema.ts";
import type { CollectionDto, FlashcardDto } from "../shared/types.ts";

type CollectionRow = typeof collections.$inferSelect;
type FlashcardRow = typeof flashcards.$inferSelect;

const imageUrl = (name: string | null) => (name ? `/uploads/${name}` : null);

export const toCollectionDTO = (row: CollectionRow): CollectionDto => ({
  id: row.id,
  userId: row.user_id,
  title: row.title,
  cardCount: 0,
  createdAt: row.created_at.toISOString(),
});

export const toFlashcardDTO = (row: FlashcardRow): FlashcardDto => ({
  id: row.id,
  collectionId: row.collection_id,
  frontText: row.front_text,
  frontImageUrl: imageUrl(row.front_image_path),
  backText: row.back_text,
  backImageUrl: imageUrl(row.back_image_path),
  createdAt: row.created_at.toISOString(),
  updatedAt: row.updated_at.toISOString()
});
import z from "zod";

export const collectionIdSchema = z.object({
    collectionId: z.coerce.number().int("Invalid collection ID").positive("Invalid collection ID")
});

export const collectionSchema = z.object({
    title: z.string().trim().min(1, "Title is required").max(100, "Title is at most 100 characters")
});
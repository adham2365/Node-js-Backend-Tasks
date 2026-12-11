import z from "zod";

export const cardIdSchema = z.object({
    cardId: z.coerce.number().int("Invalid card ID").positive("Invalid card ID")
});

export const cardInsertSchema = z.object({
    frontText: z.string().min(1).max(2000),
    backText: z.string().min(1).max(2000)
});

export const cardUpdateSchema = z.object({
    frontText: z.string().min(1).max(2000),
    backText: z.string().min(1).max(2000),
    removeFrontImage: z.coerce.boolean(),
    removeBackImage: z.coerce.boolean()
});
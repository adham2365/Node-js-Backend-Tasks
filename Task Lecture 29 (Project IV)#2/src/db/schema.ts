import { defineRelations } from "drizzle-orm";
import { integer, pgTable, serial, text, timestamp, varchar } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
    id: serial("id").primaryKey(),
    email: varchar("email", {length: 255}).notNull().unique(),
    password_hash: varchar("password_hash", {length:255}).notNull(),
    created_at: timestamp("created_at").defaultNow()
});

export const collections = pgTable("collections", {
    id: serial("id").primaryKey(),
    user_id: integer("user_id").notNull().references(() => users.id, {onDelete: "cascade"}),
    title: varchar("title", {length: 255}).notNull(),
    created_at: timestamp("created_at").defaultNow().notNull()
});

export const flashcards = pgTable("flashcards", {
    id: serial("id").primaryKey(),
    collection_id: integer("collection_id").notNull().references(() => collections.id, {onDelete: "cascade"}),
    front_text: text("front_text").notNull(),
    front_image_path: varchar("front_image_path", {length: 255}),
    back_text: text("back_text").notNull(),
    back_image_path: varchar("back_image_path", {length: 255}),
    created_at: timestamp("created_at").defaultNow().notNull(),
    updated_at: timestamp("updated_at").defaultNow().notNull()
});

export const relations = defineRelations({users, collections, flashcards},
    (r) => ({
        users: {
            collections: r.many.collections({
                from: r.users.id,
                to: r.collections.user_id
            })
        },

        collections: {
            users: r.one.users(),
            flashcards: r.many.flashcards({
                from: r.collections.id,
                to: r.flashcards.collection_id
            })
        },

        flashcards: {
            collectionss: r.one.collections()
        }
    })
);
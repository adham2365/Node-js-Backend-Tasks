import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import { db, pool } from "./db/index.ts";
import { users, collections, flashcards } from "./db/schema.ts";

const DEMO_EMAIL = "demo@example.com";
const DEMO_PASSWORD = "Demo1234!";

const demoData = [
  {
    title: "JavaScript Basics",
    cards: [
      { front: "What does `typeof null` return?", back: "\"object\" (a long-standing quirk of the language)" },
      { front: "What is a closure?", back: "A function that remembers the variables from the scope where it was created." },
      { front: "Difference between `==` and `===`?", back: "`==` coerces types before comparing; `===` compares value and type." },
      { front: "What does `Array.prototype.map` return?", back: "A new array with the callback applied to each element." },
    ],
  },
  {
    title: "SQL Fundamentals",
    cards: [
      { front: "What does a LEFT JOIN return?", back: "All rows from the left table, plus matching rows from the right (NULL if none)." },
      { front: "What is a primary key?", back: "A column (or set of columns) that uniquely identifies each row and cannot be NULL." },
      { front: "What does GROUP BY do?", back: "Groups rows with the same values so aggregates like COUNT or SUM run per group." },
    ],
  },
  {
    title: "HTTP Status Codes",
    cards: [
      { front: "401", back: "Unauthorized: not authenticated" },
      { front: "403", back: "Forbidden: authenticated but not allowed" },
      { front: "404", back: "Not Found" },
      { front: "409", back: "Conflict (e.g. duplicate email)" },
      { front: "422", back: "Unprocessable Entity (validation failed)" },
    ],
  },
];

async function seed() {
  console.log("Seeding database...");

  // Remove any previous demo user (cascades to collections and flashcards)
  await db.delete(users).where(eq(users.email, DEMO_EMAIL));

  const password_hash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const [user] = await db
    .insert(users)
    .values({ email: DEMO_EMAIL, password_hash })
    .returning({ id: users.id });

  for (const { title, cards } of demoData) {
    const [collection] = await db
      .insert(collections)
      .values({ user_id: user!.id, title })
      .returning({ id: collections.id });

    await db.insert(flashcards).values(
      cards.map((c) => ({
        collection_id: collection!.id,
        front_text: c.front,
        back_text: c.back,
      }))
    );
  }

  console.log(`Done. Log in with ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
}

seed()
  .catch((err) => {
    console.error("Seeding failed:", err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
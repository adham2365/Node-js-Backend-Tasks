import { db } from "../db/index.ts";
import { users } from "../db/schema.ts";
import { eq } from "drizzle-orm";

export async function register(email:string, password:string) {
    const [user] = await db
    .insert(users)
    .values({
        email,
        password_hash: password
    })
    .returning({
        id: users.id,
        email: users.email,
        createdAt: users.created_at
    });

    return user;
}   

export async function me(userId:number) {
    const [user] = await db
    .select({
        id: users.id,
        email: users.email,
        created_at: users.created_at
    })
    .from(users)
    .where(eq(users.id, userId));

    return user;
}

export async function checkUserByEmail(email:string) {
    const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, email));

    return user;
}
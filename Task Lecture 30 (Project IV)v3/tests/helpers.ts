import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { createApp } from "../src/app.ts";
import { v4 as uuidv4 } from "uuid";
import request from "supertest";
import type { PgTable } from "drizzle-orm/pg-core";

export const app = createApp();

export class User {
    async registerUser() {
        const user = {
            email: `${uuidv4()}@gmail.com`,
            password: "Adham123$"
        }
        const res = await request(app).post("/api/auth/register").send(user).expect(201);
        return { user, res };
    }
    
    async loginUser() {
        const user = await this.registerUser();
        const loggedIn = await request(app).post("/api/auth/login").send(user.user).expect(200);
        return loggedIn;
    }
}
    
export class TestDb {
    private db;

    constructor(connectionString: string) {
        this.db = drizzle(connectionString);
    }
        
    async migration() {
        await migrate(this.db, { migrationsFolder: './drizzle' });
    }

    async deleteData(table: PgTable) {
        await this.db.delete(table);
    }
}
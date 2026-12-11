import request from "supertest";
import type { Express } from "express";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app, TestDb, User } from "./helpers.ts";
import type supertest from "supertest";
import { users } from "../src/db/schema.ts";

describe("login tests", () => {
    let server: Express;
    let db: TestDb;
    let userInstance: User;
    let user: {
        user: {
            email: string;
            password: string;
        };
        res: supertest.Response;
    }

    beforeAll(async () => {
        db = new TestDb(process.env.DATABASE_URL!);
        await db.migration();
        server = app;
        userInstance = new User();
        user = await userInstance.registerUser();        
    });
    
    it("Validates credentials", async () => {
        const res = await request(server).post("/api/auth/login").send(user.user).expect(200);

        // matching data
        expect(res.body.user).toMatchObject({
            id: user.res.body.user.id,
            email: user.res.body.user.email,
            created_at: user.res.body.user.createdAt
        });

        // test omitted property
        expect(res.body.user).not.toHaveProperty("passwordHash");

        // test cookies        
        expect(String(res.get("Set-Cookie"))).toContain("flashcards_token");
    });

    it("Sends wrong password", async () => {
        const res = await request(server).post("/api/auth/login").send({        
            email: user.user.email,
            password: "$321mahdA"
        }).expect(401);

        // test error message
        expect(res.body.error).toContain("Invalid email or password");
        
        // test no cookie
        expect(res.headers["set-cookie"]).toBeUndefined();
    });

    it("Sends non-existent email", async () => {
        const res = await request(server).post("/api/auth/login").send({
            email: "adam@gmail.com",
            password: user.user.password
        }).expect(401);

        // test error message
        expect(res.body.error).toContain("Invalid email or password");
    });

    it("Sends invalid payload", async () => {
        const res = await request(server).post("/api/auth/login").send({
            email: "adamailm",
            password: ""
        }).expect(422);
        
        // test error message
        expect(res.body.error).toContain("Invalid request body");
    });

    afterAll(async () => {
        await db.deleteData(users);
    });
});
import { afterAll, beforeAll, describe, expect, it, } from "vitest";
import type { Express } from "express";
import request from "supertest";
import supertest from "supertest";
import { app, TestDb, User } from "./helpers.ts";
import { collections, users } from "../src/db/schema.ts";

describe("collections tests", () => {
    let server: Express;
    let db: TestDb;
    let userInstance: User;

    // user A
    let userA: supertest.Response;
    let collectionA: supertest.Response;
    let userIdA: number | string;
    let tokenA: string;

    // user B
    let userB: supertest.Response;
    let userIdB: number | string;
    let tokenB: string;

    beforeAll(async () => {
        db = new TestDb(process.env.DATABASE_URL!);
        await db.migration();
        server = app;
        userInstance = new User();

        // user A
        userA = await userInstance.loginUser();
        userIdA = userA.body.user.id;
        tokenA = String(userA.get("Set-Cookie"));

        // user B
        userB = await userInstance.loginUser();
        userIdB = userB.body.user.id;
        tokenB = String(userB.get("Set-Cookie"));

        // create collections for each user
        collectionA = await request(server).post("/api/collections").send({ title: "AHMED" }).set("Cookie", tokenA).expect(201);
        await request(server).post("/api/collections").send({ title: "BASSEM" }).set("Cookie", tokenB).expect(201);
    });

    it("Tests collections Visibility", async () => {
        const authA = await request(server).get("/api/collections").set("Cookie", tokenA).expect(200);
        const authB = await request(server).get("/api/collections").set("Cookie", tokenB).expect(200);

        // test user A collection
        expect(authA.body.collections[0]).toMatchObject({
            id: authA.body.collections[0].id,
            userId: userIdA,
            title: "AHMED",
            cardCount: 0,
            createdAt: authA.body.collections[0].createdAt
        });

        // test user B collection
        expect(authB.body.collections[0]).toMatchObject({
            id: authB.body.collections[0].id,
            userId: userIdB,
            title: "BASSEM",
            cardCount: 0,
            createdAt: authB.body.collections[0].createdAt
        });
    });

    it("Creates Collection", async () => {
        // Unauthenticated user
        const res = await request(server).post("/api/collections").send({ title: "final" }).expect(401);
        expect(res.body.error).toContain("Authentication required");
        
        // Authenticated user
        const result = await request(server).post("/api/collections").send({ title: "holiday" }).set("Cookie", tokenA).expect(201);
        expect(result.body.collection).toMatchObject({
            id: result.body.collection.id,
            userId: userIdA,
            title:"holiday",
            cardCount: 0,
            createdAt: result.body.collection.createdAt
        });
    });

    it("Deletes Collection & Ownership", async () => {
        // Cross-user deletion
        const authB = await request(server).delete(`/api/collections/${collectionA.body.collection.id}`).set("Cookie",tokenB).expect(404);
        expect(authB.body.error).toContain("Collection not found");
        await request(server).get(`/api/collections/${collectionA.body.collection.id}`).set("Cookie",tokenA).expect(200);
        
        // Owner deletes collection (`DELETE /api/collections/:collectionId`)
        const deletedId = collectionA.body.collection.id;
        const authA = await request(server).delete(`/api/collections/${deletedId}`).set("Cookie",tokenA).expect(200);
        expect(authA.body).toMatchObject({ "ok": true });
        await request(server).get(`/api/collections/${deletedId}`).set("Cookie",tokenA).expect(404);
        const collections = await request(server).get("/api/collections").set("Cookie",tokenA).expect(200);
        expect(collections.body.collections).not.toContainEqual(expect.objectContaining({ id: deletedId }));
    });

    afterAll(async () => {
        await db.deleteData(users);
        await db.deleteData(collections);
    })
});
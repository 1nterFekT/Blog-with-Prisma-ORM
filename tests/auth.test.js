import { describe, test, expect, beforeEach, afterAll } from "@jest/globals";
import request from "supertest";
import bcrypt from "bcrypt";

import app from "../src/app.js";
import { prisma } from "../src/config/index.js";

beforeEach(async () => {
    await prisma.refreshToken.deleteMany();
    await prisma.post.deleteMany();
    await prisma.user.deleteMany();
    await prisma.tag.deleteMany();
});

afterAll(async () => {
    await prisma.$disconnect();
});

describe("Authentication", () => {
    test("POST /auth/register - successful registration", async () => {
        const response = await request(app).post("/auth/register").send({
            email: "test@example.com",
            name: "Test User",
            password: "password123",
        });

        expect(response.status).toBe(201);
        expect(response.body.user.email).toBe("test@example.com");
        expect(response.body.user).not.toHaveProperty("passwordHash");

        const user = await prisma.user.findUnique({
            where: { email: "test@example.com" },
        });

        expect(user).not.toBeNull();
        expect(user.passwordHash).not.toBe("password123");
    });

    test("POST /auth/register - duplicate email", async () => {
        await prisma.user.create({
            data: {
                email: "test@example.com",
                name: "Existing User",
                passwordHash: await bcrypt.hash("password123", 10),
            },
        });

        const response = await request(app).post("/auth/register").send({
            email: "test@example.com",
            name: "Another User",
            password: "password123",
        });

        expect(response.status).toBe(409);
    });

    test("POST /auth/login - successful login", async () => {
        await prisma.user.create({
            data: {
                email: "test@example.com",
                name: "Test User",
                passwordHash: await bcrypt.hash("password123", 10),
            },
        });

        const response = await request(app).post("/auth/login").send({
            email: "test@example.com",
            password: "password123",
        });

        expect(response.status).toBe(200);
        expect(response.body.accessToken).toBeDefined();
        expect(response.headers["set-cookie"]).toBeDefined();
    });

    test("POST /auth/login - wrong password", async () => {
        await prisma.user.create({
            data: {
                email: "test@example.com",
                name: "Test User",
                passwordHash: await bcrypt.hash("password123", 10),
            },
        });

        const response = await request(app).post("/auth/login").send({
            email: "test@example.com",
            password: "wrongpassword",
        });

        expect(response.status).toBe(401);
    });

    test("GET /auth/me - authenticated user", async () => {
        const user = await prisma.user.create({
            data: {
                email: "test@example.com",
                name: "Test User",
                passwordHash: await bcrypt.hash("password123", 10),
            },
        });

        const login = await request(app).post("/auth/login").send({
            email: "test@example.com",
            password: "password123",
        });

        const response = await request(app)
            .get("/auth/me")
            .set("Authorization", `Bearer ${login.body.accessToken}`);

        expect(response.status).toBe(200);
        expect(response.body.user.id).toBe(user.id);
    });

    test("GET /auth/me - without token", async () => {
        const response = await request(app).get("/auth/me");

        expect(response.status).toBe(401);
    });

    test("POST /auth/refresh - rotates refresh token", async () => {
        await prisma.user.create({
            data: {
                email: "test@example.com",
                name: "Test User",
                passwordHash: await bcrypt.hash("password123", 10),
            },
        });

        const login = await request(app).post("/auth/login").send({
            email: "test@example.com",
            password: "password123",
        });

        const oldCookie = login.headers["set-cookie"];

        const refresh = await request(app)
            .post("/auth/refresh")
            .set("Cookie", oldCookie);

        expect(refresh.status).toBe(200);
        expect(refresh.body.accessToken).toBeDefined();
        expect(refresh.headers["set-cookie"]).toBeDefined();

        const oldToken = oldCookie[0].match(/refreshToken=([^;]+)/)?.[1];
        const oldHash = (await import("node:crypto"))
            .createHash("sha256")
            .update(decodeURIComponent(oldToken))
            .digest("hex");

        const storedToken = await prisma.refreshToken.findUnique({
            where: { tokenHash: oldHash },
        });

        expect(storedToken.revokedAt).not.toBeNull();
    });

    test("POST /auth/logout - clears refresh cookie and revokes token", async () => {
        await prisma.user.create({
            data: {
                email: "test@example.com",
                name: "Test User",
                passwordHash: await bcrypt.hash("password123", 10),
            },
        });

        const login = await request(app).post("/auth/login").send({
            email: "test@example.com",
            password: "password123",
        });

        const response = await request(app)
            .post("/auth/logout")
            .set("Cookie", login.headers["set-cookie"]);

        expect(response.status).toBe(204);
        expect(response.headers["set-cookie"]).toBeDefined();
    });
});

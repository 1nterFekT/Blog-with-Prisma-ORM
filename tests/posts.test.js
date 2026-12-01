import { describe, test, expect, beforeEach, afterAll } from "@jest/globals";
import request from "supertest";
import bcrypt from "bcrypt";

import app from "../src/app.js";
import { prisma } from "../src/config/index.js";
import { generateAccessToken } from "../src/utils/jwt.js";

let user;
let anotherUser;
let post;
let userToken;
let anotherUserToken;

beforeEach(async () => {
    await prisma.refreshToken.deleteMany();
    await prisma.post.deleteMany();
    await prisma.user.deleteMany();
    await prisma.tag.deleteMany();

    const passwordHash = await bcrypt.hash("password123", 10);

    user = await prisma.user.create({
        data: {
            email: "user@example.com",
            name: "User",
            passwordHash,
        },
    });

    anotherUser = await prisma.user.create({
        data: {
            email: "another@example.com",
            name: "Another User",
            passwordHash,
        },
    });

    userToken = generateAccessToken(user);
    anotherUserToken = generateAccessToken(anotherUser);

    post = await prisma.post.create({
        data: {
            title: "Test post",
            content: "Test content",
            authorId: user.id,
        },
    });
});

afterAll(async () => {
    await prisma.$disconnect();
});

describe("Posts", () => {
    test("DELETE /api/posts/:id - owner can delete post", async () => {
        const response = await request(app)
            .delete(`/api/posts/${post.id}`)
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.status).toBe(204);

        const deletedPost = await prisma.post.findUnique({
            where: { id: post.id },
        });

        expect(deletedPost).toBeNull();
    });

    test("DELETE /api/posts/:id - another user gets 403", async () => {
        const response = await request(app)
            .delete(`/api/posts/${post.id}`)
            .set("Authorization", `Bearer ${anotherUserToken}`);

        expect(response.status).toBe(403);
    });

    test("PATCH /api/posts/:id - owner can update post", async () => {
        const response = await request(app)
            .patch(`/api/posts/${post.id}`)
            .set("Authorization", `Bearer ${userToken}`)
            .send({
                title: "Updated title",
            });

        expect(response.status).toBe(200);
        expect(response.body.title).toBe("Updated title");
    });

    test("GET /api/posts - authenticated user can list posts", async () => {
        const response = await request(app)
            .get("/api/posts")
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveLength(1);
    });

    test("POST /api/posts - user creates a post as themselves", async () => {
        const response = await request(app)
            .post("/api/posts")
            .set("Authorization", `Bearer ${userToken}`)
            .send({
                title: "New post",
                content: "Content",
                tags: ["JavaScript"],
            });

        expect(response.status).toBe(201);
        expect(response.body.author.id).toBe(user.id);
    });

    test("GET /api/posts - request without token is rejected", async () => {
        const response = await request(app).get("/api/posts");

        expect(response.status).toBe(401);
    });
});

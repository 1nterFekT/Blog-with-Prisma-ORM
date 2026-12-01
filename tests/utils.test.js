import { describe, test, expect, jest } from "@jest/globals";
import Joi from "joi";

import {
    generateAccessToken,
    generateRefreshToken,
    verifyAccessToken,
    verifyRefreshToken,
} from "../src/utils/jwt.js";

import { validate } from "../src/middleware/validate.js";

describe("JWT utilities", () => {
    test("generates and verifies access token", () => {
        const token = generateAccessToken({ id: 1 });

        const payload = verifyAccessToken(token);

        expect(payload.sub).toBe("1");
        expect(payload.type).toBe("access");
    });

    test("generates and verifies refresh token", () => {
        const token = generateRefreshToken({ id: 1 });

        const payload = verifyRefreshToken(token);

        expect(payload.sub).toBe("1");
        expect(payload.type).toBe("refresh");
    });

    test("access token cannot be verified as refresh token", () => {
        const token = generateAccessToken({ id: 1 });

        expect(() => verifyRefreshToken(token)).toThrow();
    });

    test("refresh tokens are unique", () => {
        const first = generateRefreshToken({ id: 1 });
        const second = generateRefreshToken({ id: 1 });

        expect(first).not.toBe(second);
    });
});

describe("Validation middleware", () => {
    test("passes valid request body", () => {
        const schema = Joi.object({
            name: Joi.string().required(),
        });

        const req = {
            body: { name: "Test" },
        };

        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn(),
        };

        const next = jest.fn();

        validate(schema)(req, res, next);

        expect(next).toHaveBeenCalled();
        expect(req.body.name).toBe("Test");
    });

    test("rejects invalid request body", () => {
        const schema = Joi.object({
            name: Joi.string().required(),
        });

        const req = {
            body: {},
        };

        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn(),
        };

        const next = jest.fn();

        validate(schema)(req, res, next);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalled();
        expect(next).not.toHaveBeenCalled();
    });
});

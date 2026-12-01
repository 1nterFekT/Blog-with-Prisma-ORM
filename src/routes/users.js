import { Router } from "express";
import bcrypt from "bcrypt";

import { prisma } from "../config/index.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { createUserSchema, updateUserSchema } from "../schemas/users.schema.js";

const router = Router();

router.use(authenticate);

const isPrivileged = (role) => ["ADMIN", "MODERATOR"].includes(role);

router.get("/", authorize("ADMIN", "MODERATOR"), async (req, res, next) => {
    try {
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));

        const [users, total] = await Promise.all([
            prisma.user.findMany({
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { createdAt: "desc" },
                select: {
                    id: true,
                    email: true,
                    name: true,
                    role: true,
                    createdAt: true,
                },
            }),
            prisma.user.count(),
        ]);

        res.json({
            data: users,
            meta: {
                total,
                page,
                limit,
                pages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        next(error);
    }
});

router.get("/:id", async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                error: "Invalid user ID",
            });
        }

        if (req.user.id !== id && !isPrivileged(req.user.role)) {
            return res.status(403).json({
                error: "Access forbidden",
            });
        }

        const user = await prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                createdAt: true,
                posts: {
                    orderBy: { createdAt: "desc" },
                    include: { tags: true },
                },
            },
        });

        if (!user) {
            return res.status(404).json({
                error: "User not found",
            });
        }

        res.json(user);
    } catch (error) {
        next(error);
    }
});

router.post(
    "/",
    authorize("ADMIN"),
    validate(createUserSchema),
    async (req, res, next) => {
        try {
            const { email, name, password, role = "USER" } = req.body;
            const passwordHash = await bcrypt.hash(password, 12);

            const user = await prisma.user.create({
                data: {
                    email,
                    name,
                    passwordHash,
                    role,
                },
                select: {
                    id: true,
                    email: true,
                    name: true,
                    role: true,
                    createdAt: true,
                },
            });

            res.status(201).json(user);
        } catch (error) {
            next(error);
        }
    },
);

router.patch("/:id", async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                error: "Invalid user ID",
            });
        }

        if (req.user.id !== id && req.user.role !== "ADMIN") {
            return res.status(403).json({
                error: "Access forbidden",
            });
        }

        const { error, value } = updateUserSchema.validate(req.body, {
            abortEarly: false,
            stripUnknown: true,
        });

        if (error) {
            return res.status(400).json({
                error: "Validation error",
                details: error.details.map((detail) => detail.message),
            });
        }

        const user = await prisma.user.update({
            where: { id },
            data: value,
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                createdAt: true,
            },
        });

        res.json(user);
    } catch (error) {
        next(error);
    }
});

router.delete("/:id", authorize("ADMIN"), async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                error: "Invalid user ID",
            });
        }

        await prisma.user.delete({
            where: { id },
        });

        res.status(204).send();
    } catch (error) {
        next(error);
    }
});

export default router;

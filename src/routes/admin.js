import { Router } from "express";

import { prisma } from "../config/index.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { updateRoleSchema } from "../schemas/users.schema.js";

const router = Router();

router.use(authenticate, authorize("ADMIN"));

router.patch(
    "/users/:id/role",
    validate(updateRoleSchema),
    async (req, res, next) => {
        try {
            const id = Number(req.params.id);

            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({
                    error: "Invalid user ID",
                });
            }

            const user = await prisma.user.update({
                where: { id },
                data: {
                    role: req.body.role,
                },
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
    },
);

export default router;

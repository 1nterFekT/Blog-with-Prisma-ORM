import Joi from "joi";

export const createUserSchema = Joi.object({
    email: Joi.string().email().lowercase().trim().required(),
    name: Joi.string().trim().min(2).max(100).required(),
    password: Joi.string().min(8).max(72).required(),
    role: Joi.string().valid("USER", "MODERATOR", "ADMIN"),
});

export const updateUserSchema = Joi.object({
    email: Joi.string().email().lowercase().trim(),
    name: Joi.string().trim().min(2).max(100),
}).min(1);

export const updateRoleSchema = Joi.object({
    role: Joi.string().valid("USER", "MODERATOR", "ADMIN").required(),
});

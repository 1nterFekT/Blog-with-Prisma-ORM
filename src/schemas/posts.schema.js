import Joi from "joi";

export const createPostSchema = Joi.object({
    title: Joi.string().trim().min(1).max(255).required(),
    content: Joi.string().allow("", null),
    published: Joi.boolean(),
    tags: Joi.array().items(Joi.string().trim().min(1).max(50)),
});

export const updatePostSchema = Joi.object({
    title: Joi.string().trim().min(1).max(255),
    content: Joi.string().allow("", null),
    published: Joi.boolean(),
    tags: Joi.array().items(Joi.string().trim().min(1).max(50)),
}).min(1);

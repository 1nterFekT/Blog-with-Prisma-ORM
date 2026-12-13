var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ForbiddenException, Injectable, NotFoundException, BadRequestException, } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
let PostsService = class PostsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    postInclude = {
        author: {
            select: {
                id: true,
                name: true,
            },
        },
        tags: true,
    };
    async checkOwnership(postId, user) {
        const post = await this.prisma.post.findUnique({
            where: { id: postId },
            select: {
                id: true,
                authorId: true,
            },
        });
        if (!post) {
            throw new NotFoundException('Post not found');
        }
        const isPrivileged = ['ADMIN', 'MODERATOR'].includes(user.role);
        if (!isPrivileged && post.authorId !== user.id) {
            throw new ForbiddenException('You cannot modify this post');
        }
        return post;
    }
    async findAll(query) {
        const page = Math.max(1, query.page || 1);
        const limit = Math.min(100, Math.max(1, query.limit || 10));
        const where = {};
        if (query.search) {
            where.title = {
                contains: query.search,
            };
        }
        if (query.published !== undefined) {
            where.published = query.published;
        }
        if (query.authorId !== undefined) {
            where.authorId = query.authorId;
        }
        const [posts, total] = await Promise.all([
            this.prisma.post.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                orderBy: {
                    createdAt: 'desc',
                },
                include: this.postInclude,
            }),
            this.prisma.post.count({ where }),
        ]);
        return {
            data: posts,
            meta: {
                total,
                page,
                limit,
                pages: Math.ceil(total / limit),
            },
        };
    }
    async findOne(id) {
        const post = await this.prisma.post.findUnique({
            where: { id },
            include: this.postInclude,
        });
        if (!post) {
            throw new NotFoundException('Post not found');
        }
        return post;
    }
    async create(dto, user) {
        return this.prisma.post.create({
            data: {
                title: dto.title,
                content: dto.content,
                published: dto.published ?? false,
                author: {
                    connect: {
                        id: user.id,
                    },
                },
                tags: {
                    connectOrCreate: (dto.tags ?? []).map((name) => ({
                        where: { name },
                        create: { name },
                    })),
                },
            },
            include: this.postInclude,
        });
    }
    async update(id, dto, user) {
        await this.checkOwnership(id, user);
        if (Object.keys(dto).length === 0) {
            throw new BadRequestException('At least one field must be provided');
        }
        const { tags, ...data } = dto;
        return this.prisma.post.update({
            where: { id },
            data: {
                ...data,
                ...(tags !== undefined && {
                    tags: {
                        set: [],
                        connectOrCreate: tags.map((name) => ({
                            where: { name },
                            create: { name },
                        })),
                    },
                }),
            },
            include: this.postInclude,
        });
    }
    async remove(id, user) {
        await this.checkOwnership(id, user);
        await this.prisma.post.delete({
            where: { id },
        });
    }
};
PostsService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], PostsService);
export { PostsService };
//# sourceMappingURL=posts.service.js.map
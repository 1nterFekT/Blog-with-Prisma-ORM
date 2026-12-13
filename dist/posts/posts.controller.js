var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { BadRequestException, Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post, Query, UseGuards, } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags, } from '@nestjs/swagger';
import { PostsService } from './posts.service.js';
import { CreatePostDto } from './dto/create-post.dto.js';
import { UpdatePostDto } from './dto/update-post.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { PostSchema, PostsListSchema } from './schemas/post.schema.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
let PostsController = class PostsController {
    postsService;
    constructor(postsService) {
        this.postsService = postsService;
    }
    findAll(page, limit, search, published, authorId) {
        if (published !== undefined && !['true', 'false'].includes(published)) {
            throw new BadRequestException('published must be true or false');
        }
        const parsedPage = page === undefined ? 1 : Number(page);
        const parsedLimit = limit === undefined ? 10 : Number(limit);
        const parsedAuthorId = authorId === undefined ? undefined : Number(authorId);
        if (!Number.isInteger(parsedPage) ||
            parsedPage < 1 ||
            !Number.isInteger(parsedLimit) ||
            parsedLimit < 1 ||
            (parsedAuthorId !== undefined &&
                (!Number.isInteger(parsedAuthorId) || parsedAuthorId <= 0))) {
            throw new BadRequestException('Invalid pagination or authorId parameters');
        }
        return this.postsService.findAll({
            page: parsedPage,
            limit: parsedLimit,
            search,
            published: published === undefined ? undefined : published === 'true',
            authorId: parsedAuthorId,
        });
    }
    findOne(id) {
        return this.postsService.findOne(id);
    }
    create(dto, user) {
        return this.postsService.create(dto, user);
    }
    update(id, dto, user) {
        return this.postsService.update(id, dto, user);
    }
    async remove(id, user) {
        await this.postsService.remove(id, user);
    }
};
__decorate([
    Get(),
    ApiOperation({
        summary: 'Get all posts',
        description: 'Returns a paginated list of posts with optional filters.',
    }),
    ApiQuery({
        name: 'page',
        required: false,
        type: Number,
        example: 1,
    }),
    ApiQuery({
        name: 'limit',
        required: false,
        type: Number,
        example: 10,
    }),
    ApiQuery({
        name: 'search',
        required: false,
        type: String,
        example: 'JavaScript',
    }),
    ApiQuery({
        name: 'published',
        required: false,
        type: Boolean,
    }),
    ApiQuery({
        name: 'authorId',
        required: false,
        type: Number,
    }),
    ApiResponse({
        status: 200,
        description: 'Posts retrieved successfully',
        type: PostsListSchema,
    }),
    ApiResponse({
        status: 401,
        description: 'Unauthorized',
    }),
    __param(0, Query('page')),
    __param(1, Query('limit')),
    __param(2, Query('search')),
    __param(3, Query('published')),
    __param(4, Query('authorId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String]),
    __metadata("design:returntype", void 0)
], PostsController.prototype, "findAll", null);
__decorate([
    Get(':id'),
    ApiOperation({
        summary: 'Get post by ID',
    }),
    ApiParam({
        name: 'id',
        type: Number,
        example: 1,
    }),
    ApiResponse({
        status: 200,
        description: 'Post retrieved successfully',
        type: PostSchema,
    }),
    ApiResponse({
        status: 404,
        description: 'Post not found',
    }),
    __param(0, Param('id', ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], PostsController.prototype, "findOne", null);
__decorate([
    Post(),
    ApiOperation({
        summary: 'Create a new post',
    }),
    ApiBody({
        type: CreatePostDto,
    }),
    ApiResponse({
        status: 201,
        description: 'Post created successfully',
        type: PostSchema,
    }),
    ApiResponse({
        status: 400,
        description: 'Validation error',
    }),
    __param(0, Body()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreatePostDto, Object]),
    __metadata("design:returntype", void 0)
], PostsController.prototype, "create", null);
__decorate([
    Patch(':id'),
    ApiOperation({
        summary: 'Update an existing post',
    }),
    ApiParam({
        name: 'id',
        type: Number,
        example: 1,
    }),
    ApiBody({
        type: UpdatePostDto,
    }),
    ApiResponse({
        status: 200,
        description: 'Post updated successfully',
        type: PostSchema,
    }),
    ApiResponse({
        status: 403,
        description: 'You cannot modify this post',
    }),
    ApiResponse({
        status: 404,
        description: 'Post not found',
    }),
    __param(0, Param('id', ParseIntPipe)),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, UpdatePostDto, Object]),
    __metadata("design:returntype", void 0)
], PostsController.prototype, "update", null);
__decorate([
    Delete(':id'),
    HttpCode(HttpStatus.NO_CONTENT),
    ApiOperation({
        summary: 'Delete a post',
    }),
    ApiParam({
        name: 'id',
        type: Number,
        example: 1,
    }),
    ApiResponse({
        status: 204,
        description: 'Post deleted successfully',
    }),
    ApiResponse({
        status: 403,
        description: 'You cannot delete this post',
    }),
    ApiResponse({
        status: 404,
        description: 'Post not found',
    }),
    __param(0, Param('id', ParseIntPipe)),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], PostsController.prototype, "remove", null);
PostsController = __decorate([
    ApiTags('Posts'),
    ApiBearerAuth(),
    Controller('posts'),
    UseGuards(JwtAuthGuard),
    __metadata("design:paramtypes", [PostsService])
], PostsController);
export { PostsController };
//# sourceMappingURL=posts.controller.js.map
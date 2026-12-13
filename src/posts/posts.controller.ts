import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { PostsService } from './posts.service.js';
import { CreatePostDto } from './dto/create-post.dto.js';
import { UpdatePostDto } from './dto/update-post.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { PostSchema, PostsListSchema } from './schemas/post.schema.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';

@ApiTags('Posts')
@ApiBearerAuth()
@Controller('posts')
@UseGuards(JwtAuthGuard)
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get()
  @ApiOperation({
    summary: 'Get all posts',
    description: 'Returns a paginated list of posts with optional filters.',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    example: 10,
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    example: 'JavaScript',
  })
  @ApiQuery({
    name: 'published',
    required: false,
    type: Boolean,
  })
  @ApiQuery({
    name: 'authorId',
    required: false,
    type: Number,
  })
  @ApiResponse({
    status: 200,
    description: 'Posts retrieved successfully',
    type: PostsListSchema,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('published') published?: string,
    @Query('authorId') authorId?: string,
  ) {
    if (published !== undefined && !['true', 'false'].includes(published)) {
      throw new BadRequestException('published must be true or false');
    }

    const parsedPage = page === undefined ? 1 : Number(page);
    const parsedLimit = limit === undefined ? 10 : Number(limit);
    const parsedAuthorId =
      authorId === undefined ? undefined : Number(authorId);

    if (
      !Number.isInteger(parsedPage) ||
      parsedPage < 1 ||
      !Number.isInteger(parsedLimit) ||
      parsedLimit < 1 ||
      (parsedAuthorId !== undefined &&
        (!Number.isInteger(parsedAuthorId) || parsedAuthorId <= 0))
    ) {
      throw new BadRequestException(
        'Invalid pagination or authorId parameters',
      );
    }

    return this.postsService.findAll({
      page: parsedPage,
      limit: parsedLimit,
      search,
      published: published === undefined ? undefined : published === 'true',
      authorId: parsedAuthorId,
    });
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get post by ID',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Post retrieved successfully',
    type: PostSchema,
  })
  @ApiResponse({
    status: 404,
    description: 'Post not found',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.postsService.findOne(id);
  }

  @Post()
  @ApiOperation({
    summary: 'Create a new post',
  })
  @ApiBody({
    type: CreatePostDto,
  })
  @ApiResponse({
    status: 201,
    description: 'Post created successfully',
    type: PostSchema,
  })
  @ApiResponse({
    status: 400,
    description: 'Validation error',
  })
  create(@Body() dto: CreatePostDto, @CurrentUser() user: any) {
    return this.postsService.create(dto, user);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update an existing post',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    example: 1,
  })
  @ApiBody({
    type: UpdatePostDto,
  })
  @ApiResponse({
    status: 200,
    description: 'Post updated successfully',
    type: PostSchema,
  })
  @ApiResponse({
    status: 403,
    description: 'You cannot modify this post',
  })
  @ApiResponse({
    status: 404,
    description: 'Post not found',
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePostDto,
    @CurrentUser() user: any,
  ) {
    return this.postsService.update(id, dto, user);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete a post',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    example: 1,
  })
  @ApiResponse({
    status: 204,
    description: 'Post deleted successfully',
  })
  @ApiResponse({
    status: 403,
    description: 'You cannot delete this post',
  })
  @ApiResponse({
    status: 404,
    description: 'Post not found',
  })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: any,
  ) {
    await this.postsService.remove(id, user);
  }
}

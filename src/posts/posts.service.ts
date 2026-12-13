import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreatePostDto } from './dto/create-post.dto.js';
import { UpdatePostDto } from './dto/update-post.dto.js';

interface CurrentUser {
  id: number;
  email: string;
  name: string;
  role: string;
}

@Injectable()
export class PostsService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly postInclude = {
    author: {
      select: {
        id: true,
        name: true,
      },
    },
    tags: true,
  };

  private async checkOwnership(postId: number, user: CurrentUser) {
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

  async findAll(query: {
    page?: number;
    limit?: number;
    search?: string;
    published?: boolean;
    authorId?: number;
  }) {
    const page = Math.max(1, query.page || 1);
    const limit = Math.min(100, Math.max(1, query.limit || 10));

    const where: any = {};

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

  async findOne(id: number) {
    const post = await this.prisma.post.findUnique({
      where: { id },
      include: this.postInclude,
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    return post;
  }

  async create(dto: CreatePostDto, user: CurrentUser) {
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

  async update(id: number, dto: UpdatePostDto, user: CurrentUser) {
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

  async remove(id: number, user: CurrentUser) {
    await this.checkOwnership(id, user);

    await this.prisma.post.delete({
      where: { id },
    });
  }
}

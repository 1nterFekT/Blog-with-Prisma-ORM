import { PrismaService } from '../prisma/prisma.service.js';
import { CreatePostDto } from './dto/create-post.dto.js';
import { UpdatePostDto } from './dto/update-post.dto.js';
interface CurrentUser {
    id: number;
    email: string;
    name: string;
    role: string;
}
export declare class PostsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private readonly postInclude;
    private checkOwnership;
    findAll(query: {
        page?: number;
        limit?: number;
        search?: string;
        published?: boolean;
        authorId?: number;
    }): Promise<{
        data: ({
            tags: {
                id: number;
                name: string;
            }[];
            author: {
                id: number;
                name: string;
            };
        } & {
            title: string;
            content: string | null;
            published: boolean;
            id: number;
            createdAt: Date;
            authorId: number;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            pages: number;
        };
    }>;
    findOne(id: number): Promise<{
        tags: {
            id: number;
            name: string;
        }[];
        author: {
            id: number;
            name: string;
        };
    } & {
        title: string;
        content: string | null;
        published: boolean;
        id: number;
        createdAt: Date;
        authorId: number;
    }>;
    create(dto: CreatePostDto, user: CurrentUser): Promise<{
        tags: {
            id: number;
            name: string;
        }[];
        author: {
            id: number;
            name: string;
        };
    } & {
        title: string;
        content: string | null;
        published: boolean;
        id: number;
        createdAt: Date;
        authorId: number;
    }>;
    update(id: number, dto: UpdatePostDto, user: CurrentUser): Promise<{
        tags: {
            id: number;
            name: string;
        }[];
        author: {
            id: number;
            name: string;
        };
    } & {
        title: string;
        content: string | null;
        published: boolean;
        id: number;
        createdAt: Date;
        authorId: number;
    }>;
    remove(id: number, user: CurrentUser): Promise<void>;
}
export {};

import { PostsService } from './posts.service.js';
import { CreatePostDto } from './dto/create-post.dto.js';
import { UpdatePostDto } from './dto/update-post.dto.js';
export declare class PostsController {
    private readonly postsService;
    constructor(postsService: PostsService);
    findAll(page?: string, limit?: string, search?: string, published?: string, authorId?: string): Promise<{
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
    create(dto: CreatePostDto, user: any): Promise<{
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
    update(id: number, dto: UpdatePostDto, user: any): Promise<{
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
    remove(id: number, user: any): Promise<void>;
}

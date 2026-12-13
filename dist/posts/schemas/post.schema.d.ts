export declare class PostAuthorSchema {
    id: number;
    name: string;
}
export declare class PostTagSchema {
    id: number;
    name: string;
}
export declare class PostSchema {
    id: number;
    title: string;
    content: string | null;
    published: boolean;
    createdAt: Date;
    authorId: number;
    author: PostAuthorSchema;
    tags: PostTagSchema[];
}
export declare class PostsListSchema {
    data: PostSchema[];
    meta: {
        total: number;
        page: number;
        limit: number;
        pages: number;
    };
}

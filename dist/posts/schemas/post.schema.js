var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
export class PostAuthorSchema {
    id;
    name;
}
__decorate([
    ApiProperty({ example: 1 }),
    __metadata("design:type", Number)
], PostAuthorSchema.prototype, "id", void 0);
__decorate([
    ApiProperty({ example: 'Test User' }),
    __metadata("design:type", String)
], PostAuthorSchema.prototype, "name", void 0);
export class PostTagSchema {
    id;
    name;
}
__decorate([
    ApiProperty({ example: 1 }),
    __metadata("design:type", Number)
], PostTagSchema.prototype, "id", void 0);
__decorate([
    ApiProperty({ example: 'NestJS' }),
    __metadata("design:type", String)
], PostTagSchema.prototype, "name", void 0);
export class PostSchema {
    id;
    title;
    content;
    published;
    createdAt;
    authorId;
    author;
    tags;
}
__decorate([
    ApiProperty({ example: 1 }),
    __metadata("design:type", Number)
], PostSchema.prototype, "id", void 0);
__decorate([
    ApiProperty({ example: 'My first post' }),
    __metadata("design:type", String)
], PostSchema.prototype, "title", void 0);
__decorate([
    ApiPropertyOptional({
        example: 'Post content',
        nullable: true,
    }),
    __metadata("design:type", Object)
], PostSchema.prototype, "content", void 0);
__decorate([
    ApiProperty({ example: false }),
    __metadata("design:type", Boolean)
], PostSchema.prototype, "published", void 0);
__decorate([
    ApiProperty({ example: '2026-12-13T15:00:00.000Z' }),
    __metadata("design:type", Date)
], PostSchema.prototype, "createdAt", void 0);
__decorate([
    ApiProperty({ example: 1 }),
    __metadata("design:type", Number)
], PostSchema.prototype, "authorId", void 0);
__decorate([
    ApiProperty({ type: PostAuthorSchema }),
    __metadata("design:type", PostAuthorSchema)
], PostSchema.prototype, "author", void 0);
__decorate([
    ApiProperty({
        type: [PostTagSchema],
    }),
    __metadata("design:type", Array)
], PostSchema.prototype, "tags", void 0);
export class PostsListSchema {
    data;
    meta;
}
__decorate([
    ApiProperty({ type: [PostSchema] }),
    __metadata("design:type", Array)
], PostsListSchema.prototype, "data", void 0);
__decorate([
    ApiProperty({
        example: {
            total: 25,
            page: 1,
            limit: 10,
            pages: 3,
        },
    }),
    __metadata("design:type", Object)
], PostsListSchema.prototype, "meta", void 0);
//# sourceMappingURL=post.schema.js.map
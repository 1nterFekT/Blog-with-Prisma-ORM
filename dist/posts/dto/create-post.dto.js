var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { IsArray, IsBoolean, IsOptional, IsString, MaxLength, MinLength, } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
export class CreatePostDto {
    title;
    content;
    published;
    tags;
}
__decorate([
    ApiProperty({
        example: 'My first post',
        description: 'Post title',
        minLength: 1,
        maxLength: 255,
    }),
    IsString(),
    MinLength(1),
    MaxLength(255),
    __metadata("design:type", String)
], CreatePostDto.prototype, "title", void 0);
__decorate([
    ApiPropertyOptional({
        example: 'This is my first post.',
        description: 'Post content',
    }),
    IsOptional(),
    IsString(),
    __metadata("design:type", Object)
], CreatePostDto.prototype, "content", void 0);
__decorate([
    ApiPropertyOptional({
        example: false,
        description: 'Publication status',
        default: false,
    }),
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], CreatePostDto.prototype, "published", void 0);
__decorate([
    ApiPropertyOptional({
        example: ['JavaScript', 'NestJS'],
        description: 'Post tags',
        type: [String],
    }),
    IsOptional(),
    IsArray(),
    IsString({ each: true }),
    __metadata("design:type", Array)
], CreatePostDto.prototype, "tags", void 0);
//# sourceMappingURL=create-post.dto.js.map
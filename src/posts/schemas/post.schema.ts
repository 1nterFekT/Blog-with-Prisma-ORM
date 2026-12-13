import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PostAuthorSchema {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Test User' })
  name: string;
}

export class PostTagSchema {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'NestJS' })
  name: string;
}

export class PostSchema {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'My first post' })
  title: string;

  @ApiPropertyOptional({
    example: 'Post content',
    nullable: true,
  })
  content: string | null;

  @ApiProperty({ example: false })
  published: boolean;

  @ApiProperty({ example: '2026-12-13T15:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: 1 })
  authorId: number;

  @ApiProperty({ type: PostAuthorSchema })
  author: PostAuthorSchema;

  @ApiProperty({
    type: [PostTagSchema],
  })
  tags: PostTagSchema[];
}

export class PostsListSchema {
  @ApiProperty({ type: [PostSchema] })
  data: PostSchema[];

  @ApiProperty({
    example: {
      total: 25,
      page: 1,
      limit: 10,
      pages: 3,
    },
  })
  meta: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

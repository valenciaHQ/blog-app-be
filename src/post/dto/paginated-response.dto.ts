import { Post } from '../post.service';

export class PaginatedPostsDto {
  data: Post[];
  meta: {
    total: number;
    offset: number;
    limit: number;
    nextOffset: number | null;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };

  constructor(posts: Post[], total: number, offset: number, limit: number) {
    this.data = posts;
    const nextOffset = offset + limit;
    this.meta = {
      total,
      offset,
      limit,
      nextOffset: nextOffset < total ? nextOffset : null,
      hasNextPage: nextOffset < total,
      hasPreviousPage: offset > 0,
    };
  }
}

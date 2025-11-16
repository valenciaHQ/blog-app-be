import { Test, TestingModule } from '@nestjs/testing';
import { PostService } from './post.service';
import { SupabaseService } from '../supabase/supabase.service';
import { PaginatedPostsDto } from './dto/paginated-response.dto';

describe('PostService', () => {
  let service: PostService;

  const mockSupabaseClient = {
    from: jest.fn(),
  };

  const mockSupabaseService = {
    getClient: jest.fn(() => mockSupabaseClient),
    storage: {
      from: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PostService,
        {
          provide: SupabaseService,
          useValue: mockSupabaseService,
        },
      ],
    }).compile();

    service = module.get<PostService>(PostService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });
  describe('findAll', () => {
    it('should return paginated posts with correct metadata for offset 0', async () => {
      const mockPosts = Array.from({ length: 10 }, (_, i) => ({
        id: `post-${i + 1}`,
        title: `Post ${i + 1}`,
        image_url: `https://example.com/image${i + 1}.jpg`,
        image_path: `path/to/image${i + 1}.jpg`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }));

      const mockOrder = jest.fn().mockReturnThis();
      const mockRange = jest.fn().mockResolvedValue({
        data: mockPosts,
        error: null,
      });

      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockImplementation((query, options) => {
          if (options?.count === 'exact' && options?.head === true) {
            return Promise.resolve({ count: 25, error: null });
          }
          return {
            order: mockOrder,
          };
        }),
      });

      mockOrder.mockReturnValue({
        range: mockRange,
      });

      const result = await service.findAll({ offset: 0, limit: 10 });

      expect(result).toBeInstanceOf(PaginatedPostsDto);
      expect(result.data).toHaveLength(10);
      expect(result.meta.total).toBe(25);
      expect(result.meta.offset).toBe(0);
      expect(result.meta.limit).toBe(10);
      expect(result.meta.nextOffset).toBe(10);
      expect(result.meta.hasNextPage).toBe(true); // 0 + 10 < 25
      expect(result.meta.hasPreviousPage).toBe(false); // 0 > 0 is false
    });

    it('should return correct pagination metadata for middle offset', async () => {
      const mockPosts = Array.from({ length: 10 }, (_, i) => ({
        id: `post-${i + 21}`,
        title: `Post ${i + 21}`,
        image_url: `https://example.com/image${i + 21}.jpg`,
        image_path: `path/to/image${i + 21}.jpg`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }));

      const mockOrder = jest.fn().mockReturnThis();
      const mockRange = jest.fn().mockResolvedValue({
        data: mockPosts,
        error: null,
      });

      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockImplementation((query, options) => {
          if (options?.count === 'exact' && options?.head === true) {
            return Promise.resolve({ count: 50, error: null });
          }
          return {
            order: mockOrder,
          };
        }),
      });

      mockOrder.mockReturnValue({
        range: mockRange,
      });

      const result = await service.findAll({ offset: 20, limit: 10 });

      expect(result.meta.total).toBe(50);
      expect(result.meta.offset).toBe(20);
      expect(result.meta.limit).toBe(10);
      expect(result.meta.nextOffset).toBe(30);
      expect(result.meta.hasNextPage).toBe(true); // 20 + 10 < 50
      expect(result.meta.hasPreviousPage).toBe(true); // 20 > 0
    });

    it('should return correct pagination metadata for last offset', async () => {
      const mockPosts = Array.from({ length: 5 }, (_, i) => ({
        id: `post-${i + 21}`,
        title: `Post ${i + 21}`,
        image_url: `https://example.com/image${i + 21}.jpg`,
        image_path: `path/to/image${i + 21}.jpg`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }));

      const mockOrder = jest.fn().mockReturnThis();
      const mockRange = jest.fn().mockResolvedValue({
        data: mockPosts,
        error: null,
      });

      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockImplementation((query, options) => {
          if (options?.count === 'exact' && options?.head === true) {
            return Promise.resolve({ count: 25, error: null });
          }
          return {
            order: mockOrder,
          };
        }),
      });

      mockOrder.mockReturnValue({
        range: mockRange,
      });

      const result = await service.findAll({ offset: 20, limit: 10 });

      expect(result.data).toHaveLength(5);
      expect(result.meta.total).toBe(25);
      expect(result.meta.offset).toBe(20);
      expect(result.meta.limit).toBe(10);
      expect(result.meta.nextOffset).toBe(null); // 20 + 10 >= 25
      expect(result.meta.hasNextPage).toBe(false); // 20 + 10 >= 25
      expect(result.meta.hasPreviousPage).toBe(true); // 20 > 0
    });

    it('should handle exact boundary correctly', async () => {
      const mockPosts = Array.from({ length: 10 }, (_, i) => ({
        id: `post-${i + 11}`,
        title: `Post ${i + 11}`,
        image_url: `https://example.com/image${i + 11}.jpg`,
        image_path: `path/to/image${i + 11}.jpg`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }));

      const mockOrder = jest.fn().mockReturnThis();
      const mockRange = jest.fn().mockResolvedValue({
        data: mockPosts,
        error: null,
      });

      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockImplementation((query, options) => {
          if (options?.count === 'exact' && options?.head === true) {
            return Promise.resolve({ count: 20, error: null });
          }
          return {
            order: mockOrder,
          };
        }),
      });

      mockOrder.mockReturnValue({
        range: mockRange,
      });

      const result = await service.findAll({ offset: 10, limit: 10 });

      expect(result.meta.total).toBe(20);
      expect(result.meta.offset).toBe(10);
      expect(result.meta.limit).toBe(10);
      expect(result.meta.nextOffset).toBe(null); // 10 + 10 >= 20
      expect(result.meta.hasNextPage).toBe(false); // 10 + 10 >= 20
      expect(result.meta.hasPreviousPage).toBe(true); // 10 > 0
    });

    it('should handle different limit sizes correctly', async () => {
      const mockPosts = Array.from({ length: 5 }, (_, i) => ({
        id: `post-${i + 1}`,
        title: `Post ${i + 1}`,
        image_url: `https://example.com/image${i + 1}.jpg`,
        image_path: `path/to/image${i + 1}.jpg`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }));

      const mockOrder = jest.fn().mockReturnThis();
      const mockRange = jest.fn().mockResolvedValue({
        data: mockPosts,
        error: null,
      });

      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockImplementation((query, options) => {
          if (options?.count === 'exact' && options?.head === true) {
            return Promise.resolve({ count: 23, error: null });
          }
          return {
            order: mockOrder,
          };
        }),
      });

      mockOrder.mockReturnValue({
        range: mockRange,
      });

      const result = await service.findAll({ offset: 0, limit: 5 });

      expect(result.meta.total).toBe(23);
      expect(result.meta.offset).toBe(0);
      expect(result.meta.limit).toBe(5);
      expect(result.meta.nextOffset).toBe(5);
      expect(result.meta.hasNextPage).toBe(true); // 0 + 5 < 23
      expect(result.meta.hasPreviousPage).toBe(false); // 0 > 0 is false
    });

    it('should handle empty results correctly', async () => {
      const mockOrder = jest.fn().mockReturnThis();
      const mockRange = jest.fn().mockResolvedValue({
        data: [],
        error: null,
      });

      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockImplementation((query, options) => {
          if (options?.count === 'exact' && options?.head === true) {
            return Promise.resolve({ count: 0, error: null });
          }
          return {
            order: mockOrder,
          };
        }),
      });

      mockOrder.mockReturnValue({
        range: mockRange,
      });

      const result = await service.findAll({ offset: 0, limit: 10 });

      expect(result.data).toHaveLength(0);
      expect(result.meta.total).toBe(0);
      expect(result.meta.offset).toBe(0);
      expect(result.meta.limit).toBe(10);
      expect(result.meta.nextOffset).toBe(null);
      expect(result.meta.hasNextPage).toBe(false); // 0 + 10 >= 0 is false
      expect(result.meta.hasPreviousPage).toBe(false); // 0 > 0 is false
    });

    it('should use default pagination values when not provided', async () => {
      const mockPosts = Array.from({ length: 10 }, (_, i) => ({
        id: `post-${i + 1}`,
        title: `Post ${i + 1}`,
        image_url: `https://example.com/image${i + 1}.jpg`,
        image_path: `path/to/image${i + 1}.jpg`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }));

      const mockOrder = jest.fn().mockReturnThis();
      const mockRange = jest.fn().mockResolvedValue({
        data: mockPosts,
        error: null,
      });

      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockImplementation((query, options) => {
          if (options?.count === 'exact' && options?.head === true) {
            return Promise.resolve({ count: 15, error: null });
          }
          return {
            order: mockOrder,
          };
        }),
      });

      mockOrder.mockReturnValue({
        range: mockRange,
      });

      const result = await service.findAll({});

      expect(result.meta.offset).toBe(0);
      expect(result.meta.limit).toBe(10);
      expect(mockRange).toHaveBeenCalledWith(0, 9); // offset 0 to 0 + 10 - 1
    });

    it('should calculate correct range for pagination', async () => {
      const mockPosts = [];
      const mockOrder = jest.fn().mockReturnThis();
      const mockRange = jest.fn().mockResolvedValue({
        data: mockPosts,
        error: null,
      });

      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockImplementation((query, options) => {
          if (options?.count === 'exact' && options?.head === true) {
            return Promise.resolve({ count: 100, error: null });
          }
          return {
            order: mockOrder,
          };
        }),
      });

      mockOrder.mockReturnValue({
        range: mockRange,
      });

      // Test offset 0, limit 10: should be range 0-9
      await service.findAll({ offset: 0, limit: 10 });
      expect(mockRange).toHaveBeenLastCalledWith(0, 9);

      // Test offset 10, limit 10: should be range 10-19
      await service.findAll({ offset: 10, limit: 10 });
      expect(mockRange).toHaveBeenLastCalledWith(10, 19);

      // Test offset 30, limit 15: should be range 30-44
      await service.findAll({ offset: 30, limit: 15 });
      expect(mockRange).toHaveBeenLastCalledWith(30, 44);
    });

    it('should handle changing limit sizes correctly: first 10, then 3 more', async () => {
      // First request: offset 0, limit 10 - gets posts 1-10
      const mockPostsFirst = Array.from({ length: 10 }, (_, i) => ({
        id: `post-${i + 1}`,
        title: `Post ${i + 1}`,
        image_url: `https://example.com/image${i + 1}.jpg`,
        image_path: `path/to/image${i + 1}.jpg`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }));

      const mockOrderFirst = jest.fn().mockReturnThis();
      const mockRangeFirst = jest.fn().mockResolvedValue({
        data: mockPostsFirst,
        error: null,
      });

      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockImplementation((query, options) => {
          if (options?.count === 'exact' && options?.head === true) {
            return Promise.resolve({ count: 11, error: null });
          }
          return {
            order: mockOrderFirst,
          };
        }),
      });

      mockOrderFirst.mockReturnValue({
        range: mockRangeFirst,
      });

      const resultFirst = await service.findAll({ offset: 0, limit: 10 });

      expect(resultFirst.data).toHaveLength(10);
      expect(resultFirst.meta.total).toBe(11);
      expect(resultFirst.meta.offset).toBe(0);
      expect(resultFirst.meta.limit).toBe(10);
      expect(resultFirst.meta.nextOffset).toBe(10); // Continue from 10
      expect(resultFirst.meta.hasNextPage).toBe(true); // 0 + 10 < 11
      expect(resultFirst.meta.hasPreviousPage).toBe(false); // 0 > 0 is false
      expect(mockRangeFirst).toHaveBeenCalledWith(0, 9);

      // Second request: offset 10, limit 3 - gets post 11 (only 1 remaining)
      const mockPostsSecond = [
        {
          id: 'post-11',
          title: 'Post 11',
          image_url: 'https://example.com/image11.jpg',
          image_path: 'path/to/image11.jpg',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ];

      const mockOrderSecond = jest.fn().mockReturnThis();
      const mockRangeSecond = jest.fn().mockResolvedValue({
        data: mockPostsSecond,
        error: null,
      });

      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockImplementation((query, options) => {
          if (options?.count === 'exact' && options?.head === true) {
            return Promise.resolve({ count: 11, error: null });
          }
          return {
            order: mockOrderSecond,
          };
        }),
      });

      mockOrderSecond.mockReturnValue({
        range: mockRangeSecond,
      });

      const resultSecond = await service.findAll({ offset: 10, limit: 3 });

      expect(resultSecond.data).toHaveLength(1); // Only 1 post remaining
      expect(resultSecond.meta.total).toBe(11);
      expect(resultSecond.meta.offset).toBe(10);
      expect(resultSecond.meta.limit).toBe(3);
      expect(resultSecond.meta.nextOffset).toBe(null); // 10 + 3 >= 11
      expect(resultSecond.meta.hasNextPage).toBe(false); // 10 + 3 >= 11
      expect(resultSecond.meta.hasPreviousPage).toBe(true); // 10 > 0
      expect(mockRangeSecond).toHaveBeenCalledWith(10, 12);
    });
  });
});

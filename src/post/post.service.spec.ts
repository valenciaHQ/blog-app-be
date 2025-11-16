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
    it('should return paginated posts with correct metadata for first page', async () => {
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

      const result = await service.findAll({ page: 1, limit: 10 });

      expect(result).toBeInstanceOf(PaginatedPostsDto);
      expect(result.data).toHaveLength(10);
      expect(result.meta.total).toBe(25);
      expect(result.meta.page).toBe(1);
      expect(result.meta.limit).toBe(10);
      expect(result.meta.totalPages).toBe(3); // Math.ceil(25 / 10)
      expect(result.meta.hasNextPage).toBe(true); // 1 * 10 < 25
      expect(result.meta.hasPreviousPage).toBe(false); // 1 > 1 is false
    });

    it('should return correct pagination metadata for middle page', async () => {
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

      const result = await service.findAll({ page: 3, limit: 10 });

      expect(result.meta.total).toBe(50);
      expect(result.meta.page).toBe(3);
      expect(result.meta.limit).toBe(10);
      expect(result.meta.totalPages).toBe(5); // Math.ceil(50 / 10)
      expect(result.meta.hasNextPage).toBe(true); // 3 * 10 < 50
      expect(result.meta.hasPreviousPage).toBe(true); // 3 > 1
    });

    it('should return correct pagination metadata for last page', async () => {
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

      const result = await service.findAll({ page: 3, limit: 10 });

      expect(result.data).toHaveLength(5);
      expect(result.meta.total).toBe(25);
      expect(result.meta.page).toBe(3);
      expect(result.meta.limit).toBe(10);
      expect(result.meta.totalPages).toBe(3); // Math.ceil(25 / 10)
      expect(result.meta.hasNextPage).toBe(false); // 3 * 10 < 25 is false (30 < 25)
      expect(result.meta.hasPreviousPage).toBe(true); // 3 > 1
    });

    it('should handle exact page boundary correctly', async () => {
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

      const result = await service.findAll({ page: 2, limit: 10 });

      expect(result.meta.total).toBe(20);
      expect(result.meta.page).toBe(2);
      expect(result.meta.limit).toBe(10);
      expect(result.meta.totalPages).toBe(2); // Math.ceil(20 / 10)
      expect(result.meta.hasNextPage).toBe(false); // 2 * 10 < 20 is false (20 < 20)
      expect(result.meta.hasPreviousPage).toBe(true); // 2 > 1
    });

    it('should handle different page sizes correctly', async () => {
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

      const result = await service.findAll({ page: 1, limit: 5 });

      expect(result.meta.total).toBe(23);
      expect(result.meta.page).toBe(1);
      expect(result.meta.limit).toBe(5);
      expect(result.meta.totalPages).toBe(5); // Math.ceil(23 / 5)
      expect(result.meta.hasNextPage).toBe(true); // 1 * 5 < 23
      expect(result.meta.hasPreviousPage).toBe(false); // 1 > 1 is false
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

      const result = await service.findAll({ page: 1, limit: 10 });

      expect(result.data).toHaveLength(0);
      expect(result.meta.total).toBe(0);
      expect(result.meta.page).toBe(1);
      expect(result.meta.limit).toBe(10);
      expect(result.meta.totalPages).toBe(0); // Math.ceil(0 / 10)
      expect(result.meta.hasNextPage).toBe(false); // 1 * 10 < 0 is false
      expect(result.meta.hasPreviousPage).toBe(false); // 1 > 1 is false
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

      expect(result.meta.page).toBe(1);
      expect(result.meta.limit).toBe(10);
      expect(mockRange).toHaveBeenCalledWith(0, 9); // (1-1)*10 to (1-1)*10 + 10 - 1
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

      // Test page 1, limit 10: should be range 0-9
      await service.findAll({ page: 1, limit: 10 });
      expect(mockRange).toHaveBeenLastCalledWith(0, 9);

      // Test page 2, limit 10: should be range 10-19
      await service.findAll({ page: 2, limit: 10 });
      expect(mockRange).toHaveBeenLastCalledWith(10, 19);

      // Test page 3, limit 15: should be range 30-44
      await service.findAll({ page: 3, limit: 15 });
      expect(mockRange).toHaveBeenLastCalledWith(30, 44);
    });

    it('should handle real database scenario: 11 posts = 2 pages (10 + 1)', async () => {
      // Page 1: 10 posts
      const mockPostsPage1 = Array.from({ length: 10 }, (_, i) => ({
        id: `post-${i + 1}`,
        title: `Post ${i + 1}`,
        image_url: `https://example.com/image${i + 1}.jpg`,
        image_path: `path/to/image${i + 1}.jpg`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }));

      const mockOrderPage1 = jest.fn().mockReturnThis();
      const mockRangePage1 = jest.fn().mockResolvedValue({
        data: mockPostsPage1,
        error: null,
      });

      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockImplementation((query, options) => {
          if (options?.count === 'exact' && options?.head === true) {
            return Promise.resolve({ count: 11, error: null });
          }
          return {
            order: mockOrderPage1,
          };
        }),
      });

      mockOrderPage1.mockReturnValue({
        range: mockRangePage1,
      });

      const resultPage1 = await service.findAll({ page: 1, limit: 10 });

      expect(resultPage1.data).toHaveLength(10);
      expect(resultPage1.meta.total).toBe(11);
      expect(resultPage1.meta.page).toBe(1);
      expect(resultPage1.meta.limit).toBe(10);
      expect(resultPage1.meta.totalPages).toBe(2); // Math.ceil(11 / 10)
      expect(resultPage1.meta.hasNextPage).toBe(true); // 1 * 10 < 11
      expect(resultPage1.meta.hasPreviousPage).toBe(false); // 1 > 1 is false

      // Page 2: 1 post
      const mockPostsPage2 = [
        {
          id: 'post-11',
          title: 'Post 11',
          image_url: 'https://example.com/image11.jpg',
          image_path: 'path/to/image11.jpg',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ];

      const mockOrderPage2 = jest.fn().mockReturnThis();
      const mockRangePage2 = jest.fn().mockResolvedValue({
        data: mockPostsPage2,
        error: null,
      });

      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockImplementation((query, options) => {
          if (options?.count === 'exact' && options?.head === true) {
            return Promise.resolve({ count: 11, error: null });
          }
          return {
            order: mockOrderPage2,
          };
        }),
      });

      mockOrderPage2.mockReturnValue({
        range: mockRangePage2,
      });

      const resultPage2 = await service.findAll({ page: 2, limit: 10 });

      expect(resultPage2.data).toHaveLength(1);
      expect(resultPage2.meta.total).toBe(11);
      expect(resultPage2.meta.page).toBe(2);
      expect(resultPage2.meta.limit).toBe(10);
      expect(resultPage2.meta.totalPages).toBe(2); // Math.ceil(11 / 10)
      expect(resultPage2.meta.hasNextPage).toBe(false); // 2 * 10 < 11 is false (20 < 11)
      expect(resultPage2.meta.hasPreviousPage).toBe(true); // 2 > 1
    });
  });
});

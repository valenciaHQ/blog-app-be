import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { CreatePostDto } from './dto/create-post.dto';
import { PaginationQueryDto } from './dto/pagination-query.dto';
import { PaginatedPostsDto } from './dto/paginated-response.dto';
import { randomUUID } from 'crypto';

export interface Post {
  id: string;
  title: string;
  image_url: string;
  image_path: string;
  created_at?: string;
  updated_at?: string;
}

@Injectable()
export class PostService {
  private readonly logger = new Logger(PostService.name);

  constructor(private readonly supabaseService: SupabaseService) {}

  async create(createPostDto: CreatePostDto, file: Express.Multer.File): Promise<Post> {
    this.logger.log('Starting post creation');

    if (!file) {
      this.logger.error('No file provided');
      throw new BadRequestException('Image file is required');
    }

    // Generate unique filename
    const fileExt = file.originalname.split('.').pop();
    const fileName = `${randomUUID()}.${fileExt}`;
    const filePath = `${fileName}`;

    this.logger.debug(`Generated filename: ${fileName}`);
    this.logger.debug(`File size: ${file.size} bytes`);
    this.logger.debug(`File mimetype: ${file.mimetype}`);

    // Upload image to Supabase Storage
    this.logger.log('Uploading image to Supabase Storage...');
    const { error: uploadError } = await this.supabaseService.storage
      .from('blog')
      .upload(filePath, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });

    if (uploadError) {
      this.logger.error(`Upload failed: ${uploadError.message}`);
      throw new Error(`Failed to upload image: ${uploadError.message}`);
    }

    this.logger.log('Image uploaded successfully');

    // Get public URL for the uploaded image
    const { data: urlData } = this.supabaseService.storage.from('blog').getPublicUrl(filePath);

    this.logger.debug(`Generated public URL: ${urlData.publicUrl}`);

    // Create post record with image URL
    this.logger.log('Creating post record in database...');
    const { data, error } = await this.supabaseService
      .getClient()
      .from('posts')
      .insert([
        {
          title: createPostDto.title,
          image_url: urlData.publicUrl,
          image_path: filePath,
        },
      ])
      .select()
      .single();

    if (error) {
      this.logger.error(`Database insert failed: ${error.message}`);
      this.logger.log('Cleaning up uploaded image...');
      // If post creation fails, delete the uploaded image
      await this.supabaseService.storage.from('blog').remove([filePath]);
      throw new Error(`Failed to create post: ${error.message}`);
    }

    this.logger.log(`Post created with ID: ${data.id}`);
    return data;
  }

  async findAll(query: PaginationQueryDto): Promise<PaginatedPostsDto> {
    const { page = 1, limit = 10 } = query;
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    this.logger.log(`Fetching posts from database - page: ${page}, limit: ${limit}`);

    // Get total count
    const { count, error: countError } = await this.supabaseService
      .getClient()
      .from('posts')
      .select('*', { count: 'exact', head: true });

    if (countError) {
      this.logger.error(`Failed to count posts: ${countError.message}`);
      throw new Error(`Failed to count posts: ${countError.message}`);
    }

    // Get paginated data
    const { data, error } = await this.supabaseService
      .getClient()
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) {
      this.logger.error(`Failed to fetch posts: ${error.message}`);
      throw new Error(`Failed to fetch posts: ${error.message}`);
    }

    this.logger.log(`Retrieved ${data?.length || 0} posts (total: ${count})`);
    return new PaginatedPostsDto(data || [], count || 0, page, limit);
  }

  async findOne(id: string): Promise<Post> {
    this.logger.log(`Fetching post with ID: ${id}`);
    const { data, error } = await this.supabaseService
      .getClient()
      .from('posts')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      this.logger.warn(`Post with ID ${id} not found`);
      throw new NotFoundException(`Post with ID ${id} not found`);
    }

    this.logger.log(`Post retrieved: ${data.title}`);
    return data;
  }
}

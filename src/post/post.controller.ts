import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { PostService } from './post.service';
import { CreatePostDto } from './dto/create-post.dto';
import { PaginationQueryDto } from './dto/pagination-query.dto';
import { PaginatedPostsDto } from './dto/paginated-response.dto';
import { Post as PostInterface } from './post.service';

@Controller('posts')
export class PostController {
  private readonly logger = new Logger(PostController.name);

  constructor(private readonly postService: PostService) {}

  @Post()
  @UseInterceptors(FileInterceptor('image'))
  async create(
    @Body() createPostDto: CreatePostDto,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<PostInterface> {
    this.logger.log(`Creating post: ${createPostDto.title}`);
    this.logger.debug(`File info: ${file ? file.originalname : 'No file'}`);

    if (!file) {
      this.logger.error('Image file is missing');
      throw new BadRequestException('Image file is required');
    }

    const result = await this.postService.create(createPostDto, file);
    this.logger.log(`Post created successfully with ID: ${result.id}`);
    return result;
  }

  @Get()
  async findAll(@Query() query: PaginationQueryDto): Promise<PaginatedPostsDto> {
    this.logger.log(`Fetching posts - offset: ${query.offset}, limit: ${query.limit}`);
    const result = await this.postService.findAll(query);
    this.logger.log(`Found ${result.data.length} posts (total: ${result.meta.total})`);
    return result;
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<PostInterface> {
    this.logger.log(`Fetching post with ID: ${id}`);
    const post = await this.postService.findOne(id);
    this.logger.log(`Post found: ${post.title}`);
    return post;
  }
}

# Blog Backend API - NestJS + Supabase

A RESTful API built with NestJS and TypeScript for a blog application, using Supabase for PostgreSQL database and file storage.

## Features

- 🚀 Built with NestJS and TypeScript
- 🗄️ PostgreSQL database hosted on Supabase
- 📁 Image storage with Supabase Storage
- 🖼️ Multipart file upload support
- 📄 Offset-based pagination for efficient data retrieval
- ✅ Input validation with class-validator
- 🧪 Comprehensive unit tests with Jest
- 🌐 CORS enabled
- 📝 Blog post CRUD operations

## API Endpoints

### Get All Posts (Paginated)
```
GET /api/posts?offset=0&limit=10
```
Returns paginated blog posts ordered by creation date (newest first).

**Query Parameters:**
- `offset` (number, optional, default: 0): Starting position for pagination
- `limit` (number, optional, default: 10, max: 100): Number of posts to return

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "title": "Post Title",
      "image_url": "https://...",
      "image_path": "filename.jpg",
      "created_at": "2025-11-16T...",
      "updated_at": "2025-11-16T..."
    }
  ],
  "meta": {
    "total": 25,
    "offset": 0,
    "limit": 10,
    "nextOffset": 10,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

**Pagination Usage:**
- First request: `GET /api/posts?limit=10` → Returns posts 1-10 with `nextOffset: 10`
- Second request: `GET /api/posts?offset=10&limit=10` → Returns posts 11-20 with `nextOffset: 20`
- Continue using the `nextOffset` value from the response for subsequent requests

### Get Single Post
```
GET /api/posts/:id
```
Returns a specific post by ID.

**Parameters:**
- `id` (string, UUID): The post ID

**Responses:**
- 200: Post found
- 404: Post not found

### Create Post
```
POST /api/posts
```
Creates a new blog post with image upload.

**Request:**
- Content-Type: `multipart/form-data`

**Form Fields:**
- `title` (string, required): Post title
- `image` (file, required): Image file to upload

**Response:** Returns the created post with generated ID, public image URL, and timestamps.

**Example using cURL:**
```bash
curl -X POST http://localhost:8080/api/posts \
  -F "title=My Blog Post" \
  -F "image=@/path/to/image.jpg"
```

## Database Schema

### Post Entity
| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key (auto-generated) |
| title | VARCHAR | Post title |
| image_url | TEXT | Public URL to the image in Supabase Storage |
| image_path | TEXT | Storage path of the image |
| created_at | TIMESTAMP | Creation timestamp |
| updated_at | TIMESTAMP | Last update timestamp |

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Supabase account with:
  - PostgreSQL database
  - Storage bucket named `blog` (with public access)

### Installation

1. **Install dependencies:**
```bash
npm install
```

2. **Configure environment variables:**

Create a `.env` file in the root directory with your Supabase credentials:
```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-anon-key
PORT=8080
```

3. **Run the application:**

Development mode (with auto-reload):
```bash
npm run start:dev
```

Production mode:
```bash
npm run build
npm run start:prod
```

The API will be available at `http://localhost:8080`

## Project Structure

```
src/
├── post/
│   ├── dto/
│   │   ├── create-post.dto.ts          # DTO for creating posts
│   │   ├── pagination-query.dto.ts     # DTO for pagination parameters
│   │   └── paginated-response.dto.ts   # DTO for paginated response
│   ├── entities/
│   │   └── post.entity.ts              # Post database entity
│   ├── post.controller.ts              # API endpoints
│   ├── post.service.ts                 # Business logic
│   ├── post.service.spec.ts            # Unit tests
│   └── post.module.ts                  # Post module configuration
├── supabase/
│   ├── supabase.service.ts             # Supabase client service
│   └── supabase.module.ts              # Supabase module configuration
├── app.module.ts                        # Main application module
└── main.ts                              # Application entry point
```

## Testing

The application includes comprehensive unit tests for the PostService, covering all pagination scenarios and edge cases.

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage report
npm run test:cov
```

### Test Coverage

The test suite covers:
- **Offset-based pagination**: Validates correct offset calculation and range queries
- **Changing limit sizes**: Tests pagination continuity when limit changes between requests
- **Boundary conditions**: Tests first offset, middle offset, and last offset scenarios
- **Edge cases**: Empty results, exact boundaries, default values
- **Metadata validation**: Verifies `nextOffset`, `hasNextPage`, and `hasPreviousPage` flags

**Example test scenario:**
```typescript
// First request: offset=0, limit=10 → Returns posts 1-10
// Second request: offset=10, limit=3 → Returns posts 11-13
// Validates that pagination continues correctly regardless of limit changes
```

All tests use mocked Supabase client to avoid external dependencies during testing.

## API Usage Examples

### Using cURL

**Create a post:**
```bash
curl -X POST http://localhost:8080/api/posts \
  -F "title=My First Blog Post" \
  -F "image=@./photo.jpg"
```

**Get first 10 posts:**
```bash
curl http://localhost:8080/api/posts?limit=10
```

**Get next 10 posts:**
```bash
curl http://localhost:8080/api/posts?offset=10&limit=10
```

**Get a specific post:**
```bash
curl http://localhost:8080/api/posts/{post-id}
```

### Using Postman or Insomnia

1. **Create Post:**
   - Method: POST
   - URL: `http://localhost:8080/api/posts`
   - Body: form-data
     - `title`: "Sample Post"
     - `image`: [Select File]

2. **Get Posts:**
   - Method: GET
   - URL: `http://localhost:8080/api/posts?offset=0&limit=10`

3. **Get Single Post:**
   - Method: GET
   - URL: `http://localhost:8080/api/posts/:id`

## Development Scripts

- `npm run start` - Start the application
- `npm run start:dev` - Start in development mode (watch mode)
- `npm run start:debug` - Start in debug mode
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier
- `npm test` - Run unit tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:cov` - Run tests with coverage report

## Technologies Used

- **NestJS** - Progressive Node.js framework
- **TypeScript** - Typed superset of JavaScript
- **Supabase** - Backend as a service (PostgreSQL + Storage)
- **@supabase/supabase-js** - Supabase JavaScript client
- **class-validator** - Validation decorators
- **class-transformer** - Transform plain objects to class instances
- **Jest** - Testing framework
- **Multer** - Multipart form-data handling

## Key Implementation Details

### Image Upload Flow
1. Client sends multipart/form-data with title and image file
2. Server generates unique filename using UUID
3. Image is uploaded to Supabase Storage bucket `blog`
4. Public URL is generated for the uploaded image
5. Post record is created in database with image URL and path
6. If database insert fails, uploaded image is automatically cleaned up

### Pagination Strategy
The API uses **offset-based pagination** instead of page-based pagination. This allows clients to:
- Continue pagination seamlessly even when changing `limit` values between requests
- Use the `nextOffset` value from the response for the next request
- Know exactly where to start fetching without calculating page numbers

## License

MIT

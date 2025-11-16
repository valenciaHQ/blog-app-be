#!/bin/bash

echo "======================================"
echo "Testing Blog API Endpoints"
echo "======================================"
echo ""

# Test 1: Create a new post
echo "1. Creating a new post..."
echo ""
curl -X POST http://localhost:3000/api/post \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My First Blog Post",
    "image": "https://images.unsplash.com/photo-1499750310107-5fef28a66643"
  }'
echo ""
echo ""

# Test 2: Create another post
echo "2. Creating another post..."
echo ""
curl -X POST http://localhost:3000/api/post \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Learning NestJS with Supabase",
    "image": "https://images.unsplash.com/photo-1516116216624-53e697fedbea"
  }'
echo ""
echo ""

# Test 3: Get all posts
echo "3. Getting all posts..."
echo ""
curl -X GET http://localhost:3000/api/post
echo ""
echo ""

# Test 4: Get a specific post (you'll need to replace POST_ID with actual ID from response)
echo "4. To get a specific post, use:"
echo "curl -X GET http://localhost:3000/api/post/{POST_ID}"
echo ""
echo "======================================"
echo "Tests completed!"
echo "======================================"

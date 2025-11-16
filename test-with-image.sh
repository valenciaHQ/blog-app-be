#!/bin/bash

echo "======================================"
echo "Testing Blog API with Image Upload"
echo "======================================"
echo ""

echo "1. Download a sample image..."
curl -s -o /tmp/sample-blog.jpg https://picsum.photos/800/600
echo "Sample image downloaded to /tmp/sample-blog.jpg"
echo ""

echo "2. Creating a blog post with image..."
curl -X POST http://localhost:3000/api/post \
  -F "title=Beautiful Random Image" \
  -F "image=@/tmp/sample-blog.jpg"
echo ""
echo ""

echo "3. Getting all posts..."
curl -X GET http://localhost:3000/api/post
echo ""


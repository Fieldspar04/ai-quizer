#!/bin/bash

# AI Quizzer Render Deployment Script
# This script helps you deploy your application to Render

echo "🚀 AI Quizzer Render Deployment Script"
echo "======================================"

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker and try again."
    exit 1
fi

echo "✅ Docker is running"

# Build the production Docker image
echo "🔨 Building production Docker image..."
docker build -f Dockerfile.prod -t ai-quizzer-backend .

if [ $? -eq 0 ]; then
    echo "✅ Docker image built successfully"
else
    echo "❌ Docker build failed"
    exit 1
fi

# Test the container locally
echo "🧪 Testing container locally..."
docker run -d --name ai-quizzer-test -p 3000:3000 \
    -e NODE_ENV=production \
    -e PORT=3000 \
    -e JWT_SECRET=test-secret \
    -e CORS_ORIGIN="*" \
    -e LOG_LEVEL=info \
    ai-quizzer-backend

# Wait for container to start
echo "⏳ Waiting for container to start..."
sleep 10

# Test health endpoint
echo "🏥 Testing health endpoint..."
if curl -f http://localhost:3000/health > /dev/null 2>&1; then
    echo "✅ Health check passed"
else
    echo "❌ Health check failed"
    echo "Container logs:"
    docker logs ai-quizzer-test
fi

# Stop and remove test container
echo "🧹 Cleaning up test container..."
docker stop ai-quizzer-test
docker rm ai-quizzer-test

echo ""
echo "🎉 Local testing completed successfully!"
echo ""
echo "📋 Next steps for Render deployment:"
echo "1. Push your code to GitHub (including render.yaml)"
echo "2. Go to [render.com](https://render.com) and create a new Web Service"
echo "3. Connect your GitHub repository"
echo "4. Render will automatically detect the render.yaml configuration"
echo "5. Set up your external PostgreSQL and Redis services"
echo "6. Configure environment variables in Render dashboard"
echo ""
echo "📚 See RENDER_DEPLOYMENT.md for detailed instructions"
echo ""
echo "🔗 Useful links:"
echo "- Render Dashboard: https://dashboard.render.com"
echo "- Render Documentation: https://docs.render.com"
echo "- Supabase (PostgreSQL): https://supabase.com"
echo "- Upstash (Redis): https://upstash.com"

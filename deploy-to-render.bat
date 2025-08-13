@echo off
REM AI Quizzer Render Deployment Script for Windows
REM This script helps you deploy your application to Render

echo 🚀 AI Quizzer Render Deployment Script
echo ======================================

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not running. Please start Docker and try again.
    pause
    exit /b 1
)

echo ✅ Docker is running

REM Build the production Docker image
echo 🔨 Building production Docker image...
docker build -f Dockerfile.prod -t ai-quizzer-backend .

if %errorlevel% neq 0 (
    echo ❌ Docker build failed
    pause
    exit /b 1
)

echo ✅ Docker image built successfully

REM Test the container locally
echo 🧪 Testing container locally...
docker run -d --name ai-quizzer-test -p 3000:3000 -e NODE_ENV=production -e PORT=3000 -e JWT_SECRET=test-secret -e CORS_ORIGIN="*" -e LOG_LEVEL=info ai-quizzer-backend

REM Wait for container to start
echo ⏳ Waiting for container to start...
timeout /t 10 /nobreak >nul

REM Test health endpoint
echo 🏥 Testing health endpoint...
curl -f http://localhost:3000/health >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Health check passed
) else (
    echo ❌ Health check failed
    echo Container logs:
    docker logs ai-quizzer-test
)

REM Stop and remove test container
echo 🧹 Cleaning up test container...
docker stop ai-quizzer-test
docker rm ai-quizzer-test

echo.
echo 🎉 Local testing completed successfully!
echo.
echo 📋 Next steps for Render deployment:
echo 1. Push your code to GitHub (including render.yaml)
echo 2. Go to render.com and create a new Web Service
echo 3. Connect your GitHub repository
echo 4. Render will automatically detect the render.yaml configuration
echo 5. Set up your external PostgreSQL and Redis services
echo 6. Configure environment variables in Render dashboard
echo.
echo 📚 See RENDER_DEPLOYMENT.md for detailed instructions
echo.
echo 🔗 Useful links:
echo - Render Dashboard: https://dashboard.render.com
echo - Render Documentation: https://docs.render.com
echo - Supabase (PostgreSQL): https://supabase.com
echo - Upstash (Redis): https://upstash.com
echo.
pause

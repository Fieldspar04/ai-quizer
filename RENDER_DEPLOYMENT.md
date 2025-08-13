# Deploying AI Quizzer on Render

This guide will walk you through deploying your AI Quizzer backend application on Render using Docker.

## Prerequisites

1. **Render Account**: Sign up at [render.com](https://render.com)
2. **GitHub Repository**: Your code should be in a GitHub repository
3. **External Services**: You'll need external PostgreSQL and Redis services

## Step 1: Prepare External Services

Since Render doesn't support multi-container deployments like docker-compose, you'll need external services:

### Option A: Use Render's Managed Services (Recommended)

1. **Create PostgreSQL Database**:
   - Go to Render Dashboard → New → PostgreSQL
   - Name: `ai-quizzer-db`
   - Database: `ai_quizzer`
   - User: `ai_quizzer_user`
   - Plan: Starter ($7/month)
   - Region: Oregon (same as your app)

2. **Create Redis Instance**:
   - Go to Render Dashboard → New → Redis
   - Name: `ai-quizzer-redis`
   - Plan: Starter ($7/month)
   - Region: Oregon (same as your app)

### Option B: Use External Services

- **PostgreSQL**: [Supabase](https://supabase.com) (free tier available)
- **Redis**: [Upstash](https://upstash.com) (free tier available)

## Step 2: Deploy Your Application

### Method 1: Using render.yaml (Recommended)

1. **Push your code to GitHub** with the `render.yaml` file
2. **Connect Repository to Render**:
   - Go to Render Dashboard → New → Web Service
   - Connect your GitHub repository
   - Render will automatically detect the `render.yaml` configuration

### Method 2: Manual Configuration

1. **Create New Web Service**:
   - Go to Render Dashboard → New → Web Service
   - Connect your GitHub repository

2. **Configure Service**:
   - **Name**: `ai-quizzer-backend`
   - **Environment**: `Docker`
   - **Dockerfile Path**: `./Dockerfile.prod`
   - **Branch**: `main`
   - **Region**: Oregon (or your preferred region)
   - **Plan**: Starter ($7/month)

3. **Set Environment Variables**:
   ```
   NODE_ENV=production
   PORT=3000
   JWT_SECRET=<generate-a-secure-secret>
   GROQ_API_KEY=<your-groq-api-key>
   DATABASE_URL=<your-postgres-connection-string>
   REDIS_URL=<your-redis-connection-string>
   EMAIL_SERVICE=gmail
   EMAIL_USER=<your-email>
   EMAIL_PASSWORD=<your-app-password>
   CORS_ORIGIN=*
   LOG_LEVEL=info
   ```

## Step 3: Configure Environment Variables

### Required Variables:

1. **JWT_SECRET**: Generate a secure random string
2. **GROQ_API_KEY**: Get from [Groq Console](https://console.groq.com)
3. **DATABASE_URL**: Your PostgreSQL connection string
4. **REDIS_URL**: Your Redis connection string
5. **EMAIL_USER/PASSWORD**: Gmail credentials (if using email features)

### Example DATABASE_URL:
```
postgresql://username:password@host:port/database
```

### Example REDIS_URL:
```
redis://username:password@host:port
```

## Step 4: Deploy and Monitor

1. **Click "Create Web Service"**
2. **Monitor Build Process**: Watch the build logs for any errors
3. **Check Health**: Ensure the health check passes at `/health`
4. **Test Endpoints**: Verify your API endpoints are working

## Step 5: Custom Domain (Optional)

1. **Add Custom Domain**:
   - Go to your service → Settings → Custom Domains
   - Add your domain (e.g., `api.yourdomain.com`)
   - Update DNS records as instructed

2. **Update CORS_ORIGIN**:
   - Set to your frontend domain
   - Example: `https://yourdomain.com`

## Troubleshooting

### Common Issues:

1. **Build Failures**:
   - Check Dockerfile syntax
   - Verify all dependencies are in package.json
   - Check build logs for specific errors

2. **Runtime Errors**:
   - Verify environment variables are set correctly
   - Check application logs in Render dashboard
   - Ensure external services are accessible

3. **Health Check Failures**:
   - Verify your app responds at the health check endpoint
   - Check if the app is binding to the correct port

### Useful Commands:

```bash
# Test locally
docker build -f Dockerfile.prod -t ai-quizzer-backend .
docker run -p 3000:3000 -e NODE_ENV=production ai-quizzer-backend

# Check logs
docker logs <container-id>
```

## Cost Estimation

- **Web Service**: $7/month (Starter plan)
- **PostgreSQL**: $7/month (Starter plan)
- **Redis**: $7/month (Starter plan)
- **Total**: ~$21/month

## Security Considerations

1. **Environment Variables**: Never commit sensitive data to Git
2. **CORS**: Configure CORS_ORIGIN properly for production
3. **Rate Limiting**: Ensure rate limiting is enabled
4. **HTTPS**: Render provides HTTPS automatically

## Monitoring and Maintenance

1. **Logs**: Monitor application logs in Render dashboard
2. **Metrics**: Use Render's built-in metrics
3. **Updates**: Set up auto-deploy for your main branch
4. **Backups**: Regular database backups (Render handles this for managed services)

## Support

- **Render Documentation**: [docs.render.com](https://docs.render.com)
- **Render Community**: [community.render.com](https://community.render.com)
- **Project Issues**: Check your GitHub repository issues

---

**Note**: This deployment uses external managed services for PostgreSQL and Redis. If you need a fully self-contained deployment, consider using platforms like DigitalOcean App Platform, Railway, or Heroku that support multi-container deployments.

# Render Environment Variables Template

Copy these environment variables to your Render Web Service configuration:

## Required Environment Variables

| Key | Value | Description |
|-----|-------|-------------|
| `NODE_ENV` | `production` | Application environment |
| `PORT` | `3000` | Port for the application to listen on |
| `JWT_SECRET` | `[GENERATE_SECURE_SECRET]` | Secret for JWT token signing |
| `GROQ_API_KEY` | `[YOUR_GROQ_API_KEY]` | API key for Groq AI service |
| `DATABASE_URL` | `[YOUR_POSTGRES_CONNECTION_STRING]` | PostgreSQL database connection |
| `REDIS_URL` | `[YOUR_REDIS_CONNECTION_STRING]` | Redis connection string |

## Optional Environment Variables

| Key | Value | Description |
|-----|-------|-------------|
| `EMAIL_SERVICE` | `gmail` | Email service provider |
| `EMAIL_USER` | `[YOUR_EMAIL]` | Email address for sending emails |
| `EMAIL_PASSWORD` | `[YOUR_APP_PASSWORD]` | Email app password |
| `CORS_ORIGIN` | `*` | CORS allowed origins |
| `LOG_LEVEL` | `info` | Logging level |
| `API_VERSION` | `v1` | API version |

## Example Values

### JWT_SECRET
Generate a secure random string (at least 32 characters):
```
JWT_SECRET=your-super-secret-jwt-key-here-make-it-long-and-random
```

### DATABASE_URL
PostgreSQL connection string format:
```
DATABASE_URL=postgresql://username:password@host:port/database
```

Example for Render PostgreSQL:
```
DATABASE_URL=postgresql://ai_quizzer_user:password@dpg-xxxxx-a.oregon-postgres.render.com:5432/ai_quizzer
```

### REDIS_URL
Redis connection string format:
```
REDIS_URL=redis://username:password@host:port
```

Example for Render Redis:
```
REDIS_URL=redis://default:password@redis-xxxxx.oregon.render.com:6379
```

### GROQ_API_KEY
Get your API key from [Groq Console](https://console.groq.com):
```
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

## How to Set in Render

1. Go to your Web Service in Render Dashboard
2. Click on "Environment" tab
3. Add each key-value pair
4. Click "Save Changes"
5. Redeploy your service

## Security Notes

- **Never commit sensitive values to Git**
- **Use Render's secret management** for sensitive data
- **Generate unique secrets** for each environment
- **Rotate secrets regularly** in production

## Testing

After setting environment variables, test your endpoints:
- Health check: `https://your-app.onrender.com/health`
- API info: `https://your-app.onrender.com/api/v1`
- Documentation: `https://your-app.onrender.com/api-docs`

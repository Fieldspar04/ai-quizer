# AI Quizzer Backend

A comprehensive AI-powered quiz application backend built with Node.js, TypeScript, Express, and PostgreSQL. The application features AI-generated quizzes, intelligent scoring, and comprehensive user management.

## 🚀 Features

### ✅ Core Features (All Implemented)

#### Authentication & User Management
- **User Registration & Login** - JWT-based authentication with refresh tokens
- **Password Management** - Secure password hashing with bcrypt
- **User Profiles** - Complete profile management with grade level tracking
- **Session Management** - Secure token-based sessions with Redis

#### Quiz Management
- **AI-Generated Quizzes** - Dynamic quiz generation using Google Gemini AI
- **Quiz Creation** - Create quizzes with customizable parameters (grade, subject, difficulty, questions)
- **Quiz Submission** - Submit answers with AI-powered evaluation
- **Quiz History** - Comprehensive quiz history with filtering options
- **Quiz Retrieval** - Get specific quizzes by ID with full question details

#### AI Features
- **Smart Question Generation** - AI generates contextually appropriate questions
- **Intelligent Scoring** - AI evaluates answers and provides detailed feedback
- **Improvement Tips** - AI-generated personalized improvement suggestions
- **Dynamic Hints** - AI-powered hints for individual questions

#### Leaderboard System
- **Global Leaderboard** - Overall performance rankings
- **Subject-wise Rankings** - Rankings filtered by subject
- **Grade-level Rankings** - Rankings within specific grade levels
- **User Rankings** - Individual user ranking information
- **Pagination Support** - Efficient data loading with pagination

#### User Statistics & Analytics
- **Comprehensive Stats** - Total quizzes, average scores, best/worst performances
- **Subject-wise Analytics** - Performance breakdown by subject
- **Recent Activity** - Latest quiz attempts and results
- **Leaderboard Position** - Current ranking information

#### Notification System
- **Quiz Results** - Notifications for completed quizzes
- **Achievement Notifications** - Recognition for milestones
- **System Notifications** - Important updates and announcements
- **Read/Unread Management** - Notification status tracking

### 🔧 Technical Features

- **TypeScript** - Full type safety and modern JavaScript features
- **PostgreSQL** - Robust relational database with advanced features
- **Redis** - High-performance caching and session storage
- **JWT Authentication** - Secure token-based authentication
- **Rate Limiting** - Protection against abuse
- **Input Validation** - Comprehensive request validation with Joi
- **Error Handling** - Centralized error handling and logging
- **API Documentation** - Complete Swagger/OpenAPI documentation
- **Docker Support** - Containerized deployment
- **Health Checks** - Application health monitoring

## 📋 API Endpoints

### Authentication
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/refresh` - Refresh access token
- `POST /api/v1/auth/logout` - User logout
- `GET /api/v1/auth/me` - Get current user profile
- `POST /api/v1/auth/verify-token` - Verify token validity

### Quiz Management
- `POST /api/v1/quizzes` - Generate new AI quiz
- `GET /api/v1/quizzes/:quizId` - Get specific quiz
- `POST /api/v1/quizzes/:quizId/submit` - Submit quiz answers
- `GET /api/v1/quizzes/history` - Get quiz history with filters
- `GET /api/v1/quizzes/subjects` - Get available subjects
- `GET /api/v1/quizzes/:quizId/questions/:questionId/hint` - Get AI hint

### User Management
- `GET /api/v1/user/profile` - Get user profile
- `PUT /api/v1/user/profile` - Update user profile
- `POST /api/v1/user/change-password` - Change password
- `GET /api/v1/user/stats` - Get user statistics
- `GET /api/v1/user/notifications` - Get notifications
- `PUT /api/v1/user/notifications/:id/read` - Mark notification as read

### Leaderboard
- `GET /api/v1/leaderboard` - Global leaderboard
- `GET /api/v1/leaderboard/subject/:subjectId` - Subject-wise leaderboard
- `GET /api/v1/leaderboard/grade/:gradeLevel` - Grade-level leaderboard
- `GET /api/v1/leaderboard/user/:userId` - User ranking

## 🛠️ Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- Redis (v6 or higher)
- Docker (optional)

### Environment Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ai-quizzer-master
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   ```bash
   cp env.example .env
   ```
   
   Update `.env` with your configuration:
   ```env
   # Server Configuration
   NODE_ENV=development
   PORT=3000
   
   # Database Configuration
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=ai_quizzer
   DB_USER=your_username
   DB_PASSWORD=your_password
   
   # Redis Configuration
   REDIS_HOST=localhost
   REDIS_PORT=6379
   REDIS_PASSWORD=
   
   # JWT Configuration
   JWT_SECRET=your_jwt_secret_key
   JWT_REFRESH_SECRET=your_refresh_secret_key
   JWT_EXPIRES_IN=15m
   JWT_REFRESH_EXPIRES_IN=7d
   
   # Google Gemini AI
   GEMINI_API_KEY=your_gemini_api_key
   
   # Rate Limiting
   RATE_LIMIT_WINDOW_MS=900000
   RATE_LIMIT_MAX_REQUESTS=100
   
   # CORS
   CORS_ORIGIN=http://localhost:3000
   ```

4. **Database Setup**
   ```bash
   # Create database
   createdb ai_quizzer
   
   # Run migrations
   npm run migrate
   
   # Seed data
   npm run seed
   ```

5. **Start the application**
   ```bash
   # Development
   npm run dev
   
   # Production
   npm run build
   npm start
   ```

### Docker Setup

1. **Build and run with Docker Compose**
   ```bash
   docker-compose up --build
   ```

2. **Access the application**
   - API: http://localhost:3000
   - Documentation: http://localhost:3000/api-docs
   - Health Check: http://localhost:3000/health

## 📊 Database Schema

The application uses a comprehensive PostgreSQL schema with the following main tables:

- **users** - User accounts and profiles
- **subjects** - Available quiz subjects
- **quizzes** - Quiz metadata and configuration
- **questions** - Individual quiz questions
- **answer_options** - Multiple choice options
- **quiz_submissions** - User quiz attempts and results
- **user_answers** - Individual question responses
- **quiz_hints** - AI-generated hints
- **leaderboard** - Performance rankings
- **user_sessions** - JWT session management
- **notifications** - User notifications

## 🔒 Security Features

- **JWT Authentication** - Secure token-based authentication
- **Password Hashing** - bcrypt with salt rounds
- **Rate Limiting** - Protection against brute force attacks
- **Input Validation** - Comprehensive request validation
- **CORS Protection** - Cross-origin request security
- **Helmet Security** - HTTP security headers
- **SQL Injection Protection** - Parameterized queries

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

## 📚 API Documentation

The API documentation is available at `/api-docs` when the server is running. It provides:

- Interactive API explorer
- Request/response examples
- Authentication requirements
- Error codes and messages
- Schema definitions

## 🚀 Deployment

### Production Deployment

1. **Environment Setup**
   ```bash
   NODE_ENV=production
   PORT=3000
   # Configure production database and Redis
   ```

2. **Build Application**
   ```bash
   npm run build
   ```

3. **Start Production Server**
   ```bash
   npm start
   ```

### Docker Deployment

```bash
# Build production image
docker build -t ai-quizzer .

# Run container
docker run -p 3000:3000 --env-file .env ai-quizzer
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new features
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the API documentation
- Review the logs for debugging

## 🔄 Changelog

### v1.0.0
- Initial release with all core features
- AI-powered quiz generation
- Comprehensive user management
- Leaderboard system
- Notification system
- Complete API documentation

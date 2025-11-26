# ProgressMark Backend - Project Structure

## 📁 Cấu trúc thư mục

```
backend/
├── prisma/
│   └── schema.prisma          # Database schema (Models, Relations)
├── src/
│   ├── config/
│   │   ├── database.js        # Prisma client configuration
│   │   ├── jwt.js             # JWT token generation & verification
│   │   ├── email.js           # Nodemailer configuration
│   │   └── queue.js           # BullMQ queue setup (Redis)
│   │
│   ├── middleware/
│   │   ├── auth.js            # JWT authentication middleware
│   │   ├── authorization.js   # RBAC authorization checks
│   │   ├── validate.js        # Zod schema validation wrapper
│   │   └── errorHandler.js    # Global error handler
│   │
│   ├── validators/
│   │   ├── authValidator.js   # Auth request validation schemas
│   │   ├── teamValidator.js   # Team request validation schemas
│   │   ├── projectValidator.js # Project request validation schemas
│   │   └── taskValidator.js   # Task request validation schemas
│   │
│   ├── services/
│   │   ├── authService.js     # Auth business logic
│   │   ├── teamService.js     # Team & invitation logic
│   │   ├── projectService.js  # Project & documents logic
│   │   ├── taskService.js     # Task & assignments logic
│   │   └── aiService.js       # Google Gemini AI integration
│   │
│   ├── controllers/
│   │   ├── authController.js  # Auth HTTP handlers
│   │   ├── teamController.js  # Team HTTP handlers
│   │   ├── projectController.js # Project HTTP handlers
│   │   └── taskController.js  # Task HTTP handlers
│   │
│   ├── routes/
│   │   ├── authRoutes.js      # Auth endpoints
│   │   ├── teamRoutes.js      # Team endpoints
│   │   ├── projectRoutes.js   # Project endpoints
│   │   └── taskRoutes.js      # Task endpoints
│   │
│   ├── workers/
│   │   ├── aiScoringWorker.js # BullMQ worker for AI scoring
│   │   └── emailWorker.js     # BullMQ worker for email sending
│   │
│   └── server.js              # Main Express app & server
│
├── .env                       # Environment variables
├── .gitignore
├── package.json
├── README.md                  # Full documentation
└── QUICKSTART.md              # Quick start guide
```

## 🔄 Luồng hoạt động của một request

### Ví dụ: Cập nhật task

```
Client Request
    ↓
[Express Router] /api/v1/tasks/:taskId
    ↓
[Rate Limiter Middleware] (100 req/min)
    ↓
[Auth Middleware] - Verify JWT token
    ↓
[Validation Middleware] - Zod schema validation
    ↓
[Task Controller] - taskController.updateTask()
    ↓
[Task Service] - taskService.updateTask()
    |
    ├─→ [Prisma] Update database
    ├─→ [Task Activity] Log changes
    └─→ [BullMQ Queue] Trigger AI scoring (if needed)
    ↓
[Response] JSON back to client
    ↓
[Background] AI Worker processes scoring
```

## 🗄️ Database Models

### Core Tables

1. **users** - Người dùng hệ thống
2. **projects** - Dự án
3. **project_documents** - Tài liệu dự án
4. **teams** - Đội nhóm
5. **team_members** - Thành viên đội (vai trò, trạng thái)
6. **invitations** - Lời mời vào đội (hết hạn 7 ngày)
7. **tasks** - Công việc
8. **task_assignees** - Người được giao việc
9. **task_activity** - Lịch sử hoạt động task
10. **refresh_tokens** - JWT refresh tokens

### Relations

```
User
 ├─ owns many Projects (ownerId)
 ├─ manages many Teams (managerUserId)
 ├─ belongs to many Teams via TeamMembers
 ├─ assigned to many Tasks via TaskAssignees
 └─ has many RefreshTokens

Project
 ├─ belongs to one User (owner)
 ├─ has many ProjectDocuments
 ├─ has many Teams
 └─ has many Tasks

Team
 ├─ belongs to one Project
 ├─ has one User as manager
 ├─ has many TeamMembers
 ├─ has many Invitations
 └─ has many Tasks

Task
 ├─ belongs to one Project
 ├─ belongs to one Team
 ├─ has many TaskAssignees
 └─ has many TaskActivities
```

## 🎯 Các module chính

### 1. Authentication Module
- Đăng ký, đăng nhập, logout
- JWT access & refresh tokens
- Quên mật khẩu, reset password
- Profile management

### 2. Teams Module
- CRUD teams
- Invite members (kể cả chưa có tài khoản)
- Accept/decline invitations
- Manage team members & roles
- RBAC: manager, mentor, member, viewer

### 3. Projects Module
- CRUD projects
- Manage documents
- Link teams to projects
- Project ownership & permissions

### 4. Tasks Module
- CRUD tasks
- Assign members to tasks
- Task status workflow: todo → in_progress → review → done
- Priority levels: low → medium → high → critical
- Leader review (score & feedback)
- **AI scoring** via Google Gemini
- Task activity history

### 5. AI Scoring (Gemini)
- Auto-trigger on status change to `review`/`done`
- Auto-trigger on `resultText` update
- Validate JSON response format
- Retry mechanism (max 3 attempts)
- Score: 0-10 with reason (max 800 chars)
- Async processing via BullMQ

## 🔐 Security Features

1. **JWT Authentication**
   - Access token: 15 minutes
   - Refresh token: 7 days
   - Token blacklisting via database

2. **Password Hashing**
   - bcrypt with salt rounds 10

3. **RBAC (Role-Based Access Control)**
   - Project level: owner, team manager, member
   - Team level: manager, mentor, member, viewer

4. **Rate Limiting**
   - 100 requests per minute per IP

5. **Input Validation**
   - Zod schema validation on all endpoints
   - SQL injection prevention via Prisma

6. **CORS**
   - Configured allowed origins from .env

## 🚀 Background Jobs (BullMQ)

### AI Scoring Queue
- Queue name: `ai-scoring`
- Concurrency: 2
- Rate limit: 10 req/min
- Retry: 3 attempts with backoff

### Email Queue
- Queue name: `email`
- Concurrency: 5
- No rate limit

## 📧 Email Templates

1. **Team Invitation**
   - Sent when member is invited
   - Contains accept link
   - Different message for existing vs new users

2. **Password Reset**
   - Sent on forgot password
   - Contains reset link (1 hour expiry)

## 🎨 API Design Principles

1. **RESTful** - Standard HTTP methods (GET, POST, PATCH, DELETE)
2. **Consistent Response Format**
   ```json
   {
     "success": true/false,
     "data": { ... } or "error": "message"
   }
   ```
3. **Pagination** - All list endpoints support page & limit
4. **Filtering** - Support query params for filtering
5. **Sorting** - Support sort param (field:direction)
6. **Status Codes**
   - 200: Success
   - 201: Created
   - 400: Bad Request (validation)
   - 401: Unauthorized
   - 403: Forbidden
   - 404: Not Found
   - 500: Server Error

## 🔧 Configuration Files

### .env
All environment variables:
- Server: PORT, NODE_ENV
- Database: DATABASE_URL
- JWT: JWT_SECRET, expiry times
- CORS: CORS_ORIGIN
- Rate Limiting: window & max requests
- Redis: REDIS_URL
- Email: SMTP config
- AI: GEMINI_API_KEY

### prisma/schema.prisma
- Database provider: MySQL
- All models with relations
- Indexes for performance
- Enums for types

### package.json
- Scripts: start, dev, prisma commands
- Dependencies: production packages
- DevDependencies: development tools

## 🧪 Testing Strategy (Future)

1. **Unit Tests** - Test services independently
2. **Integration Tests** - Test API endpoints
3. **E2E Tests** - Test complete workflows
4. **Load Tests** - Test performance under load

## 📊 Performance Optimization

1. **Database Indexes**
   - Composite index on tasks: (team_id, status, priority, due_at)
   - Unique indexes on emails, team memberships

2. **Query Optimization**
   - Select only needed fields
   - Use includes for relations
   - Pagination on all lists

3. **Caching** (Future)
   - Redis cache for frequent queries
   - Cache invalidation strategy

4. **Background Processing**
   - AI scoring via BullMQ (non-blocking)
   - Email sending via queue

## 🔍 Monitoring & Logging

1. **Console Logs**
   - Request/response in development
   - Errors in all environments

2. **Prisma Logs**
   - Query logging in development
   - Error logging always

3. **Queue Logs**
   - Job completion/failure
   - Worker status

## 📈 Scalability Considerations

1. **Horizontal Scaling**
   - Stateless API (JWT)
   - Redis for shared state
   - MySQL read replicas

2. **Vertical Scaling**
   - Optimize queries
   - Add database indexes
   - Increase worker concurrency

3. **Load Balancing**
   - Multiple API instances
   - Nginx reverse proxy
   - Session affinity not needed

## 🎓 Best Practices Used

1. **Separation of Concerns** - MVC + Service layer
2. **DRY** - Reusable middleware, validators
3. **Error Handling** - Centralized error handler
4. **Input Validation** - Schema-based validation
5. **Security First** - Authentication, authorization, rate limiting
6. **Async/Await** - Modern async patterns
7. **Environment Config** - .env for all config
8. **Code Organization** - Clear folder structure

## 🚀 Deployment Checklist

- [ ] Change JWT_SECRET in production
- [ ] Configure SSL/TLS for MySQL
- [ ] Enable Redis authentication
- [ ] Setup process manager (PM2)
- [ ] Configure Nginx reverse proxy
- [ ] Enable HTTPS
- [ ] Setup logging service
- [ ] Configure monitoring
- [ ] Setup automated backups
- [ ] Create deployment scripts
- [ ] Document environment variables

---

**Version:** 1.0.0  
**Last Updated:** 2025-10-17

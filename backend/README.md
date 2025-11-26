# ProgressMark Backend API

Backend API cho hệ thống quản lý dự án ProgressMark - quản lý dự án theo luồng **Dự án → Đội → Thành viên → Task → Đánh giá (Leader & AI)**.

## 🚀 Công nghệ

- **Node.js** + **Express** - Web framework
- **Prisma** - ORM cho MySQL
- **MySQL** - Database
- **JWT** - Authentication
- **bcrypt** - Password hashing
- **BullMQ** + **Redis** - Job queue
- **Nodemailer** - Email service
- **Google Gemini AI** - AI scoring
- **Zod** - Validation

## 📋 Yêu cầu

- Node.js >= 16.x
- MySQL >= 8.x
- Redis >= 6.x (cho BullMQ)

## 🔧 Cài đặt

### 1. Clone repository

```bash
cd backend
```

### 2. Cài đặt dependencies

```bash
npm install
```

### 3. Cấu hình môi trường

Tạo file `.env` (đã có sẵn ở thư mục root):

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DATABASE_URL="mysql://root:@localhost:3306/progressmarkv1"

# JWT Configuration
JWT_SECRET=progressmark_secret_key_2024_change_in_production
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# CORS Configuration
CORS_ORIGIN=http://localhost:3000,http://localhost:3001

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100

# Redis Configuration
REDIS_URL=redis://localhost:6379

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password
SMTP_FROM=noreply@progressmark.com

# AI Configuration
GEMINI_API_KEY=your_gemini_api_key_here
AI_MAX_RETRIES=3

# Frontend URL
FRONTEND_URL=http://localhost:3001
```

### 4. Thiết lập Database

```bash
# Generate Prisma Client
npm run prisma:generate

# Push schema to database (development)
npm run prisma:push

# Or run migrations (production)
npm run prisma:migrate
```

### 5. Khởi động Redis

```bash
redis-server
```

### 6. Chạy server

```bash
# Development
npm run dev

# Production
npm start
```

Server sẽ chạy tại: `http://localhost:5000`

## 📚 API Documentation

### Base URL

```
http://localhost:5000/api/v1
```

### Authentication

Tất cả các endpoint (trừ auth) yêu cầu JWT token trong header:

```
Authorization: Bearer <access_token>
```

---

## 🔐 Auth Endpoints

### 1. Đăng ký

```http
POST /auth/register
Content-Type: application/json

{
  "fullName": "Nguyen Van A",
  "email": "user@example.com",
  "phone": "0123456789",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "fullName": "Nguyen Van A",
      "email": "user@example.com",
      "phone": "0123456789",
      "status": "active"
    },
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc...",
    "pendingInvitations": 0
  }
}
```

### 2. Đăng nhập

```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

### 3. Refresh Token

```http
POST /auth/refresh
Content-Type: application/json

{
  "refreshToken": "eyJhbGc..."
}
```

### 4. Đăng xuất

```http
POST /auth/logout
Content-Type: application/json

{
  "refreshToken": "eyJhbGc..."
}
```

### 5. Quên mật khẩu

```http
POST /auth/forgot-password
Content-Type: application/json

{
  "email": "user@example.com"
}
```

### 6. Reset mật khẩu

```http
POST /auth/reset-password
Content-Type: application/json

{
  "token": "reset_token_from_email",
  "password": "new_password123"
}
```

### 7. Lấy thông tin profile

```http
GET /auth/me
Authorization: Bearer <access_token>
```

### 8. Cập nhật profile

```http
PATCH /auth/me
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "fullName": "New Name",
  "phone": "0987654321"
}
```

---

## 👥 Teams Endpoints

### 1. Tạo đội

```http
POST /teams
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "projectId": 1,
  "name": "Development Team",
  "description": "Team phát triển sản phẩm"
}
```

### 2. Lấy danh sách đội

```http
GET /teams?projectId=1&scope=managing&page=1&limit=20
Authorization: Bearer <access_token>
```

Query params:
- `projectId`: Filter theo dự án
- `scope`: `all` | `managing` | `member`
- `page`: Trang (default: 1)
- `limit`: Số lượng (default: 20)

### 3. Chi tiết đội

```http
GET /teams/:teamId
Authorization: Bearer <access_token>
```

### 4. Cập nhật đội

```http
PATCH /teams/:teamId
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "name": "New Team Name",
  "description": "Updated description"
}
```

### 5. Xóa đội

```http
DELETE /teams/:teamId
Authorization: Bearer <access_token>
```

### 6. Mời thành viên vào đội

**Quan trọng:** Có thể mời cả người chưa có tài khoản!

```http
POST /teams/:teamId/members
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "email": "member@example.com",
  "role": "member"
}
```

Roles: `manager` | `mentor` | `member` | `viewer`

### 7. Danh sách thành viên

```http
GET /teams/:teamId/members
Authorization: Bearer <access_token>
```

### 8. Cập nhật vai trò thành viên

```http
PATCH /teams/:teamId/members/:userId
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "role": "manager"
}
```

### 9. Xóa thành viên

```http
DELETE /teams/:teamId/members/:userId
Authorization: Bearer <access_token>
```

---

## 📨 Invitations Endpoints

### 1. Lấy lời mời của tôi

```http
GET /teams/invitations/me
Authorization: Bearer <access_token>
```

### 2. Chấp nhận lời mời

```http
POST /teams/invitations/:inviteId/accept
Authorization: Bearer <access_token>
```

### 3. Từ chối lời mời

```http
POST /teams/invitations/:inviteId/decline
Authorization: Bearer <access_token>
```

---

## 📁 Projects Endpoints

### 1. Tạo dự án

```http
POST /projects
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "name": "Website Redesign",
  "description": "Làm lại giao diện website",
  "startDate": "2025-01-01",
  "endDate": "2025-06-30",
  "documents": [
    {
      "title": "Design Spec",
      "url": "https://example.com/spec.pdf"
    }
  ]
}
```

### 2. Danh sách dự án

```http
GET /projects?scope=mine&search=website&page=1&limit=20
Authorization: Bearer <access_token>
```

Query params:
- `scope`: `mine` (của tôi) | `member` (tham gia)
- `search`: Tìm kiếm theo tên/mô tả
- `page`, `limit`: Phân trang

### 3. Chi tiết dự án

```http
GET /projects/:projectId
Authorization: Bearer <access_token>
```

### 4. Cập nhật dự án

```http
PATCH /projects/:projectId
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "name": "Updated Project Name",
  "description": "New description"
}
```

### 5. Xóa dự án

```http
DELETE /projects/:projectId
Authorization: Bearer <access_token>
```

### 6. Thêm tài liệu

```http
POST /projects/:projectId/documents
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "title": "API Documentation",
  "url": "https://example.com/api-docs.pdf"
}
```

### 7. Xóa tài liệu

```http
DELETE /projects/:projectId/documents/:docId
Authorization: Bearer <access_token>
```

---

## ✅ Tasks Endpoints

### 1. Tạo task

```http
POST /teams/:teamId/tasks
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "title": "Implement login feature",
  "description": "Implement user login with JWT",
  "priority": "high",
  "dueAt": "2025-12-31T23:59:59Z",
  "assignees": [1, 2]
}
```

Priority: `low` | `medium` | `high` | `critical`

### 2. Danh sách tasks

```http
GET /teams/:teamId/tasks?status=in_progress&priority=high&page=1&limit=50
Authorization: Bearer <access_token>
```

Query params:
- `status`: `todo` | `in_progress` | `review` | `done` | `blocked`
- `priority`: `low` | `medium` | `high` | `critical`
- `assignee`: Filter theo user ID
- `q`: Tìm kiếm
- `sort`: `createdAt:desc` (default), `dueAt:asc`, etc.

### 3. Chi tiết task

```http
GET /tasks/:taskId
Authorization: Bearer <access_token>
```

### 4. Cập nhật task

```http
PATCH /tasks/:taskId
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "status": "review",
  "resultText": "Đã hoàn thành module authentication với 95% test coverage"
}
```

**Lưu ý:** Khi cập nhật `status` thành `review` hoặc `done`, hoặc cập nhật `resultText`, hệ thống sẽ tự động kích hoạt AI scoring!

### 5. Xóa task

```http
DELETE /tasks/:taskId
Authorization: Bearer <access_token>
```

### 6. Thêm người được giao

```http
POST /tasks/:taskId/assignees
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "userId": 3
}
```

### 7. Xóa người được giao

```http
DELETE /tasks/:taskId/assignees/:userId
Authorization: Bearer <access_token>
```

### 8. Leader review (Manager/Mentor only)

```http
POST /tasks/:taskId/leader-review
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "leaderScore": 8,
  "leaderFeedback": "Làm tốt, nhưng cần improve test coverage"
}
```

Score: 0-10

### 9. Tính lại AI score (manual)

```http
POST /tasks/:taskId/ai/recompute
Authorization: Bearer <access_token>
```

### 10. Lịch sử hoạt động task

```http
GET /tasks/:taskId/activity
Authorization: Bearer <access_token>
```

---

## 🔄 Workflow chính

### 1. Đăng ký và đăng nhập

```bash
# Đăng ký
POST /api/v1/auth/register

# Đăng nhập
POST /api/v1/auth/login
```

### 2. Tạo đội và mời thành viên

```bash
# Tạo đội
POST /api/v1/teams

# Mời thành viên (có thể chưa có tài khoản)
POST /api/v1/teams/:teamId/members
{
  "email": "newmember@example.com",
  "role": "member"
}
```

### 3. Người được mời chấp nhận

```bash
# Nếu chưa có tài khoản: Đăng ký trước
POST /api/v1/auth/register

# Xem lời mời
GET /api/v1/teams/invitations/me

# Chấp nhận
POST /api/v1/teams/invitations/:inviteId/accept
```

### 4. Tạo dự án

```bash
POST /api/v1/projects
```

### 5. Thêm đội vào dự án

Đội đã được tạo trong dự án (qua `projectId` khi tạo team), hoặc có thể update team để chuyển sang dự án khác.

### 6. Giao task cho thành viên

```bash
# Tạo task
POST /api/v1/teams/:teamId/tasks

# Giao task
POST /api/v1/tasks/:taskId/assignees
```

### 7. Thành viên cập nhật tiến độ

```bash
PATCH /api/v1/tasks/:taskId
{
  "status": "in_progress",
  "resultText": "Đang làm..."
}
```

### 8. Hoàn thành và đánh giá

```bash
# Member cập nhật kết quả
PATCH /api/v1/tasks/:taskId
{
  "status": "review",
  "resultText": "Đã hoàn thành..."
}

# -> Hệ thống tự động chạy AI scoring qua BullMQ

# Leader đánh giá
POST /api/v1/tasks/:taskId/leader-review
{
  "leaderScore": 9,
  "leaderFeedback": "Excellent work!"
}
```

---

## 🤖 AI Scoring

Hệ thống sử dụng **Google Gemini AI** để tự động đánh giá task.

### Khi nào AI chấm điểm?

- Khi task chuyển sang trạng thái `review` hoặc `done`
- Khi cập nhật `resultText`
- Khi gọi API `/tasks/:taskId/ai/recompute` (manual)

### Format đánh giá AI

```json
{
  "aiScore": 7.5,
  "aiReason": "Good progress with complete implementation. Minor improvements needed in error handling and code documentation."
}
```

- `aiScore`: 0-10 (1 chữ số thập phân)
- `aiReason`: Lý do chi tiết (max 800 ký tự)

### Cấu hình

Trong `.env`:
```env
GEMINI_API_KEY=your_gemini_api_key_here
AI_MAX_RETRIES=3
```

---

## 📧 Email Notifications

Hệ thống tự động gửi email cho:

1. **Invitation** - Khi được mời vào đội
2. **Password Reset** - Khi quên mật khẩu

Email được xử lý qua **BullMQ queue** để không block request.

---

## 🔒 Phân quyền (RBAC)

### Vai trò trong Team

| Role | Quyền hạn |
|------|-----------|
| **manager** | Toàn quyền trong team: CRUD tasks, mời/xóa members, đánh giá leader |
| **mentor** | Review tasks, đề xuất, mời members |
| **member** | Tạo/cập nhật tasks được giao, xem thông tin |
| **viewer** | Chỉ xem |

### Quyền hạn Project

- **Project Owner**: Toàn quyền dự án, CRUD teams, CRUD tasks
- **Team Manager**: Quản lý team và tasks trong team
- **Member**: Làm việc với tasks được giao

---

## 🗄️ Database Schema

Xem file `prisma/schema.prisma` để biết chi tiết schema.

Các bảng chính:
- `users` - Người dùng
- `projects` - Dự án
- `project_documents` - Tài liệu dự án
- `teams` - Đội
- `team_members` - Thành viên đội
- `invitations` - Lời mời (hết hạn 7 ngày)
- `tasks` - Công việc
- `task_assignees` - Người được giao task
- `task_activity` - Lịch sử hoạt động
- `refresh_tokens` - JWT refresh tokens

---

## 🧪 Testing

```bash
# Kiểm tra health
curl http://localhost:5000/health

# Test API với curl
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Test User","email":"test@example.com","password":"test123"}'
```

---

## 📝 Notes

1. **Invitations tự động hết hạn sau 7 ngày** (có thể chạy cron job để cleanup)
2. **AI scoring chạy async** qua BullMQ, không block request
3. **Rate limiting**: 100 requests/phút mặc định
4. **JWT access token**: 15 phút
5. **JWT refresh token**: 7 ngày
6. **Redis** bắt buộc phải chạy cho BullMQ

---

## 🐛 Troubleshooting

### Lỗi kết nối Database

```bash
# Kiểm tra MySQL đang chạy
sudo systemctl status mysql

# Kiểm tra connection string trong .env
DATABASE_URL="mysql://root:@localhost:3306/progressmarkv1"
```

### Lỗi Redis connection

```bash
# Khởi động Redis
redis-server

# Kiểm tra Redis
redis-cli ping
# Phải trả về: PONG
```

### Lỗi Prisma

```bash
# Regenerate client
npm run prisma:generate

# Reset database (WARNING: xóa toàn bộ data!)
npx prisma migrate reset
```

### Lỗi AI Scoring

```bash
# Kiểm tra GEMINI_API_KEY trong .env
# Lấy API key tại: https://makersuite.google.com/app/apikey
```

---

## 📦 Production Deployment

```bash
# Build
npm install --production

# Run migrations
npm run prisma:migrate

# Start
NODE_ENV=production npm start
```

Nhớ:
- Đổi `JWT_SECRET` trong production
- Cấu hình SSL/TLS cho MySQL
- Setup Redis với authentication
- Sử dụng process manager (PM2, systemd)
- Setup reverse proxy (Nginx)
- Enable HTTPS

---

## 👨‍💻 Author

ProgressMark Backend API v1.0.0

## 📄 License

ISC

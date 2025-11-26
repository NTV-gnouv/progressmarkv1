# ProgressMark Backend - Quick Start Guide

## 📋 Checklist trước khi chạy

- [x] Node.js đã cài
- [x] MySQL đã cài và đang chạy
- [ ] Redis đã cài và đang chạy
- [x] Dependencies đã cài (`npm install`)
- [x] Database schema đã được tạo (`npm run prisma:push`)
- [ ] File `.env` đã được cấu hình

## 🚀 Các bước chạy hệ thống

### 1. Khởi động Redis (Terminal 1)

```bash
redis-server
```

Hoặc nếu đã cài dưới dạng service:
```bash
sudo systemctl start redis
# Kiểm tra
redis-cli ping
```

### 2. Khởi động Backend Server (Terminal 2)

```bash
cd backend
npm run dev
```

Server sẽ chạy tại: `http://localhost:5000`

### 3. Test API

```bash
# Health check
curl http://localhost:5000/health

# Hoặc mở browser: http://localhost:5000/health
```

## 🔧 Workflow đầy đủ (theo yêu cầu)

### Bước 1: Đăng ký tài khoản

```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Nguyen Van A",
    "email": "manager@example.com",
    "phone": "0123456789",
    "password": "password123"
  }'
```

Lưu lại `accessToken` từ response!

### Bước 2: Đăng nhập

```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "manager@example.com",
    "password": "password123"
  }'
```

### Bước 3: Tạo đội (Team) trước

**LƯU Ý:** Theo workflow, cần tạo đội TRƯỚC để có thể gửi lời mời!

```bash
export TOKEN="your_access_token_here"

# Tạo dự án trước (để có projectId)
curl -X POST http://localhost:5000/api/v1/projects \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Website Redesign Project",
    "description": "Dự án thiết kế lại website công ty",
    "startDate": "2025-01-01"
  }'

# Lấy projectId từ response, sau đó tạo team
curl -X POST http://localhost:5000/api/v1/teams \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "projectId": 1,
    "name": "Development Team",
    "description": "Đội phát triển sản phẩm"
  }'
```

### Bước 4: Gửi lời mời thành viên (kể cả chưa có tài khoản)

```bash
# Lấy teamId từ response bước 3
export TEAM_ID=1

curl -X POST http://localhost:5000/api/v1/teams/$TEAM_ID/members \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "member@example.com",
    "role": "member"
  }'
```

Email sẽ được gửi cho người được mời (nếu cấu hình SMTP đúng).

### Bước 5: Người được mời đăng ký (nếu chưa có tài khoản)

```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Tran Thi B",
    "email": "member@example.com",
    "password": "password123"
  }'
```

Response sẽ có `pendingInvitations > 0` nếu có lời mời chờ!

### Bước 6: Chấp nhận lời mời

```bash
# Đăng nhập với tài khoản vừa tạo
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "member@example.com",
    "password": "password123"
  }'

# Lưu token mới
export MEMBER_TOKEN="member_access_token"

# Xem lời mời
curl -X GET http://localhost:5000/api/v1/teams/invitations/me \
  -H "Authorization: Bearer $MEMBER_TOKEN"

# Chấp nhận lời mời (lấy inviteId từ response trên)
curl -X POST http://localhost:5000/api/v1/teams/invitations/1/accept \
  -H "Authorization: Bearer $MEMBER_TOKEN"
```

### Bước 7: Manager tạo dự án (nếu chưa có)

```bash
curl -X POST http://localhost:5000/api/v1/projects \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mobile App Project",
    "description": "Phát triển ứng dụng mobile",
    "documents": [
      {
        "title": "Design Mockup",
        "url": "https://figma.com/design-link"
      }
    ]
  }'
```

### Bước 8: Thêm đội vào dự án

Đội đã được tạo với `projectId` nên đã thuộc dự án rồi!

### Bước 9: Giao task cho thành viên

```bash
# Manager tạo task
curl -X POST http://localhost:5000/api/v1/teams/$TEAM_ID/tasks \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Implement user authentication",
    "description": "Xây dựng module đăng nhập với JWT",
    "priority": "high",
    "dueAt": "2025-12-31T23:59:59Z",
    "assignees": [2]
  }'
```

### Bước 10: Thành viên cập nhật tiến độ

```bash
export TASK_ID=1

# Member cập nhật task
curl -X PATCH http://localhost:5000/api/v1/tasks/$TASK_ID \
  -H "Authorization: Bearer $MEMBER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "in_progress",
    "resultText": "Đã hoàn thành 50%, hiện đang implement JWT token generation"
  }'
```

### Bước 11: Hoàn thành task (tự động chấm điểm AI)

```bash
# Member hoàn thành task
curl -X PATCH http://localhost:5000/api/v1/tasks/$TASK_ID \
  -H "Authorization: Bearer $MEMBER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "review",
    "resultText": "Đã hoàn thành module authentication với JWT. Bao gồm: register, login, refresh token, logout. Test coverage 95%. Code đã được review và optimize."
  }'
```

**Hệ thống sẽ tự động kích hoạt AI scoring qua BullMQ!**

### Bước 12: Manager đánh giá

```bash
curl -X POST http://localhost:5000/api/v1/tasks/$TASK_ID/leader-review \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "leaderScore": 9,
    "leaderFeedback": "Excellent work! Code quality tốt, test coverage cao. Chỉ cần thêm documentation cho API endpoints."
  }'
```

### Bước 13: Xem chi tiết task (có cả AI score)

```bash
curl -X GET http://localhost:5000/api/v1/tasks/$TASK_ID \
  -H "Authorization: Bearer $TOKEN"
```

Response sẽ có:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Implement user authentication",
    "status": "review",
    "resultText": "Đã hoàn thành...",
    "leaderScore": 9,
    "leaderFeedback": "Excellent work!...",
    "aiScore": 8.5,
    "aiReason": "Strong implementation with high test coverage. Minor improvements in documentation recommended.",
    ...
  }
}
```

## 🎯 Tổng kết Workflow

```
1. Đăng ký/Đăng nhập
   ↓
2. Tạo dự án
   ↓
3. Tạo đội (trong dự án)
   ↓
4. Gửi lời mời thành viên (có thể chưa có tài khoản)
   ↓
5. Người được mời: Đăng ký → Chấp nhận lời mời
   ↓
6. Đội đã có trong dự án
   ↓
7. Manager giao task cho thành viên
   ↓
8. Thành viên cập nhật tiến độ
   ↓
9. Thành viên hoàn thành → AI tự động chấm điểm
   ↓
10. Manager đánh giá
```

## 🔍 Các endpoint quan trọng

- Health check: `GET /health`
- Đăng ký: `POST /api/v1/auth/register`
- Đăng nhập: `POST /api/v1/auth/login`
- Tạo dự án: `POST /api/v1/projects`
- Tạo đội: `POST /api/v1/teams`
- Mời thành viên: `POST /api/v1/teams/:teamId/members`
- Lời mời của tôi: `GET /api/v1/teams/invitations/me`
- Chấp nhận lời mời: `POST /api/v1/teams/invitations/:inviteId/accept`
- Tạo task: `POST /api/v1/teams/:teamId/tasks`
- Cập nhật task: `PATCH /api/v1/tasks/:taskId`
- Leader review: `POST /api/v1/tasks/:taskId/leader-review`

## 📚 Tài liệu đầy đủ

Xem file `README.md` để biết chi tiết tất cả API endpoints và cách sử dụng.

## ⚠️ Lưu ý quan trọng

1. **Redis phải chạy** để BullMQ hoạt động (AI scoring, email)
2. **Invitation hết hạn sau 7 ngày** - có thể resend
3. **AI scoring tự động** khi task chuyển sang `review` hoặc `done`
4. **JWT access token hết hạn sau 15 phút** - dùng refresh token để gia hạn
5. **Email cần cấu hình SMTP** trong `.env` để gửi được

## 🐛 Debug

```bash
# Kiểm tra Redis
redis-cli ping

# Xem logs MySQL
sudo tail -f /var/log/mysql/error.log

# Xem Prisma Studio (GUI database)
npm run prisma:studio
```

Chúc bạn thành công! 🚀

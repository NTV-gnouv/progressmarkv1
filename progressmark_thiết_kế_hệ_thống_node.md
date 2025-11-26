# PROGRESSMARK – PHÂN TÍCH & THIẾT KẾ HỆ THỐNG

> Mục tiêu: Hệ thống quản lý dự án theo luồng **Dự án → Đội → Thành viên → Task → Đánh giá (Leader & AI)**, UI dạng dashboard hiện đại, cấu trúc MVC rõ ràng, công nghệ: **Node.js (backend), React (frontend), MySQL (DB)** ( user : root, pas:, dataname: progressmarkv1).

---

## 1) Phạm vi & quy ước
- **Đối tượng**: Tổ chức/nhóm cần theo dõi nhiều dự án, nhiều đội (team), giao việc chi tiết, có đánh giá AI.
- **Thuật ngữ**:
  - **Leader/Manager**: người quản lý team (có thể trùng project owner/manager).
  - **Mentor**: người hướng dẫn (review, đánh giá leader).
  - **Member**: thành viên làm việc.
  - **Viewer**: chỉ xem.
- **Mốc thời gian**: Lời mời (invite) **hết hạn sau 7 ngày**.
- **Yêu cầu bảo mật**: Email duy nhất, mật khẩu băm (bcrypt/argon2), JWT, RBAC, nhật ký audit.

---

## 2) Workflow cấp cao
1. **Đăng ký / Đăng nhập**  
   Nhập: *Họ tên, Gmail, SĐT, Mật khẩu*. Xác thực email (tùy chọn). Đăng nhập cấp **JWT** + **refresh token**.

2. **Dự án**  
   Tạo dự án: *Tên, Mô tả, Tài liệu (nhiều), Ngày bắt đầu, Ngày kết thúc (có thể trống)*. Mặc định người tạo là **Project Owner**.

3. **Đội (Teams) trong Dự án**  
   Mỗi dự án có nhiều đội. Tạo đội: *Tên đội, Mô tả đội*.  
   Thêm thành viên: nhập **gmail** + **vai trò** → gửi **invite**.  
   Nếu email chưa có tài khoản: **giữ invite**, khi người dùng đăng ký bằng đúng gmail → thấy lời mời chờ, có thể **Accept/Decline** (hết hạn sau 7 ngày).

4. **Task (Excel-like list)**  
   Sau khi có đội → tạo task: hiển thị dạng bảng chỉnh sửa nhanh.  
   Trường: **Id, Tên task, Thành viên đảm nhiệm, Trạng thái, Mức độ, Hết hạn (ngày/giờ), Kết quả đã làm (thành viên cập nhật), Đánh giá Leader, Đánh giá AI**.

5. **Đánh giá AI (Gemini)**  
   Gửi **mô tả task + kết quả đã làm + bối cảnh liên quan** *(không gửi đánh giá Leader)* → yêu cầu trả về **Điểm (0–10)** và **Lý do** đúng **định dạng JSON**.  
   Validate format → nếu sai, **yêu cầu dựng lại** cho đến khi đúng (giới hạn retry, ví dụ 2–3 lần) → Lưu **ai_score, ai_reason**.

---

## 3) Vai trò & Quyền (RBAC)
| Đối tượng | Projects | Teams | Members | Tasks | Đánh giá | Tài liệu |
|---|---|---|---|---|---|---|
| **Admin (toàn hệ thống)** | CRUD tất cả | CRUD tất cả | CRUD | CRUD | xem & sửa | CRUD |
| **Project Owner** | CRUD dự án mình sở hữu | CRUD team trong dự án | mời/xóa/sửa vai trò | CRUD | duyệt/khóa kết quả | CRUD |
| **Team Manager/Leader** | đọc | CRUD team mình quản | CRUD thành viên team mình | CRUD | nhập **leader_score/leader_feedback** | CRUD trong dự án |
| **Mentor** | đọc | đọc | đề xuất | cập nhật *result?* (tuỳ cấu hình) | đề xuất review | đọc |
| **Member** | đọc | đọc | rời team | **tạo/đọc/cập nhật task mình phụ trách** | không chỉnh leader_score | đọc |
| **Viewer** | đọc | đọc | - | đọc | - | đọc |

> Gợi ý chi tiết quyền sẽ được map thành **policy middleware** theo dự án/team.

---

## 4) Mô hình dữ liệu (ERD)
```
Users (id, full_name, email, phone, password_hash, status, created_at, updated_at)
Projects (id, owner_id→Users, name, description, start_date, end_date, created_at, updated_at)
ProjectDocuments (id, project_id→Projects, title, url, created_at)
Teams (id, project_id→Projects, name, description, manager_user_id→Users, created_at, updated_at)
TeamMembers (id, team_id→Teams, user_id→Users, role ENUM('manager','mentor','member','viewer'),
             status ENUM('active','invited','removed'), created_at, updated_at,
             UNIQUE(team_id,user_id))
Invitations (id, project_id→Projects NULLABLE, team_id→Teams, email, role,
             token, expires_at, status ENUM('pending','accepted','expired','cancelled'),
             invited_by_user_id→Users, accepted_by_user_id→Users NULLABLE, created_at)
Tasks (id, project_id→Projects, team_id→Teams, title, description,
       status ENUM('todo','in_progress','review','done','blocked'),
       priority ENUM('low','medium','high','critical'),
       due_at DATETIME NULL,
       leader_score INT NULL, leader_feedback TEXT NULL,
       ai_score INT NULL, ai_reason TEXT NULL,
       created_by→Users, updated_by→Users, created_at, updated_at)
TaskAssignees (id, task_id→Tasks, user_id→Users, UNIQUE(task_id,user_id))
TaskActivity (id, task_id→Tasks, user_id→Users, action, field, old_value, new_value, created_at)
RefreshTokens (id, user_id→Users, token, expires_at, created_at)
```
**Chỉ mục gợi ý**:  
- `Users.email` UNIQUE; `Invitations.email` INDEX.  
- `Tasks(team_id, status, priority, due_at)` composite index cho lọc/bảng.  
- `TeamMembers(team_id, role, status)`.

**Ràng buộc & Nghiệp vụ**:  
- Invitation tự **expire** (job cron) sau 7 ngày.  
- Chỉ thành viên team mới được assign task của team đó.  
- Khi set `status=review/done` → trigger hàng đợi **AI scoring**.

---

## 5) Kiến trúc kỹ thuật
### 5.1 Backend (Node.js)
- **Stack**: Node.js + Express (hoặc Fastify), ORM **Prisma** (MySQL), **Zod** cho validate, **JWT** (access/refresh), **BullMQ + Redis** cho hàng đợi AI & email.
- **Thư mục (MVC + service layer)**
```
```
- **Trải nghiệm**: loading skeleton, optimistic update cho inline edit, toasts, keyboard shortcuts (Enter, Tab) cho lưới task.

---

## 6) API thiết kế (REST)
> Base: `/api/v1` (JSON). Tất cả endpoints yêu cầu JWT trừ auth.

### 6.1 Auth
- `POST /auth/register` → body: { fullName, email, phone, password }  
- `POST /auth/login` → { email, password } → { accessToken, refreshToken, user }
- `POST /auth/refresh` → { refreshToken }
- `POST /auth/logout` → revoke refresh token

### 6.2 Users
- `GET /users/me`  
- `PATCH /users/me` → cập nhật hồ sơ  
- `DELETE /users/me` → vô hiệu hóa tài khoản

### 6.3 Projects
- `GET /projects?scope=mine|member&search=&page=`  
- `POST /projects` → { name, description, startDate?, endDate?, documents?:[{title,url}] }
- `GET /projects/:projectId`  
- `PATCH /projects/:projectId`  
- `DELETE /projects/:projectId`
- `POST /projects/:projectId/documents`  
- `DELETE /projects/:projectId/documents/:docId`

### 6.4 Teams & Members & Invites
- `GET /projects/:projectId/teams`  
- `POST /projects/:projectId/teams` → { name, description, managerUserId? }
- `GET /teams/:teamId`  
- `PATCH /teams/:teamId`  
- `DELETE /teams/:teamId`
- **Members**:  
  - `GET /teams/:teamId/members`  
  - `POST /teams/:teamId/members` → { email, role }  (tạo **Invitation**)  
  - `PATCH /teams/:teamId/members/:userId` → đổi vai trò/trạng thái  
  - `DELETE /teams/:teamId/members/:userId`
- **Invitations**:  
  - `GET /invites` (của tôi)  
  - `POST /invites/:inviteId/accept`  
  - `POST /invites/:inviteId/decline`

### 6.5 Tasks
- `GET /teams/:teamId/tasks?status=&priority=&assignee=&q=&page=&sort=`  
- `POST /teams/:teamId/tasks` → { title, description?, priority?, dueAt?, assignees?:[userId] }
- `GET /tasks/:taskId`  
- `PATCH /tasks/:taskId` → cập nhật *bất kỳ trường* hợp lệ  
- `DELETE /tasks/:taskId`
- **Assignees**:  
  - `POST /tasks/:taskId/assignees` → { userId }  
  - `DELETE /tasks/:taskId/assignees/:userId`
- **Leader review**:  
  - `POST /tasks/:taskId/leader-review` → { leaderScore, leaderFeedback }
- **AI review**:  
  - `POST /tasks/:taskId/ai/recompute` (triggers job thủ công)

### 6.6 Activity & Audit
- `GET /tasks/:taskId/activity`

---

## 7) Luồng Invite (chi tiết)
1) Manager nhập **email + role** → tạo **Invitation** với `token` ngẫu nhiên, `expires_at = now()+7d`, `status=pending`.  
2) Gửi email (nếu có) + hiển thị trong **Tab Lời mời** của người nhận (khi có tài khoản).  
3) Người nhận **Accept**:  
   - Nếu chưa có tài khoản: đăng ký → hệ thống match **email** → hiển thị invite → Accept.  
   - Khi Accept: thêm vào **TeamMembers** với role tương ứng, `status=active`.  
4) Cron mỗi 1h: **expire** invite quá hạn.

---

## 8) Luồng Task Excel-like
- Bảng với các cột: `Id | Tên task | Assignees | Trạng thái | Mức độ | Hết hạn | Kết quả đã làm | Leader | AI`  
- **Inline edit**: click cell để đổi nhanh; Enter/Tab để lưu; undo (Ctrl+Z) cục bộ.  
- **Filter/Sort**: theo `status, priority, due_at, assignee`.  
- **Bulk actions**: đổi trạng thái hàng loạt, assign hàng loạt.  
- **Rules**:
  - Chỉ **Leader/Manager** đổi `leader_score/leader_feedback`.  
  - **Member** cập nhật `result_text` và thay đổi tiến độ.  
  - Chuyển `status → review/done` tự động **queue AI scoring**.

---

## 9) Đánh giá AI (Gemini) – chuẩn hóa
### 9.1 Prompt Template (ví dụ)
```
You are an assistant that scores a task outcome on a 0-10 scale.
Constraints:
- Return **only** JSON with keys: score (number 0-10), reason (string, max 400 chars).
- Do not include any other keys or text.

Context:
- Project: {{project.name}}
- Team: {{team.name}}
- Task: {{task.title}}
- Description: {{task.description}}
- Priority: {{task.priority}}
- DueAt: {{task.dueAt}}
- Member Result: {{task.resultText}}
- History (optional): {{recent_activity}}

Output JSON example:
{"score": 7.5, "reason": "..."}
```

### 9.2 Validator & Retry logic
- **JSON.parse** → validate bằng Zod/JSON Schema:  
```
{
  type: 'object',
  properties: { score: {type:'number', minimum:0, maximum:10}, reason:{type:'string', minLength:5, maxLength:800} },
  required:['score','reason'], additionalProperties:false
}
```
- Nếu **không đúng định dạng** → gửi lại yêu cầu ngắn: *"Format invalid. Return only JSON with keys score, reason."* (tối đa 2–3 lần).  
- Sau khi hợp lệ → **round** điểm đến 1 chữ số thập phân, **strip HTML**, lưu `ai_score, ai_reason`.

### 9.3 Kích hoạt tự động
- Hook: khi `result_text` thay đổi **hoặc** `status ∈ {review, done}` thay đổi.  
- Hàng đợi **BullMQ** (`ai:score:taskId`).  
- Trường hợp lỗi (timeout, rate limit) → **retry backoff** + ghi TaskActivity.

---

## 10) UI/UX – các trang bắt buộc
1. **Đăng ký**  
2. **Đăng nhập**  
3. **Dự án**: Tab *Dự án của tôi* (owner), *Dự án tham gia* (member). View **cards/list**, nút *Tạo dự án*.
4. **Chi tiết/Sửa dự án**: cùng layout, form hai cột; panel **Tài liệu** (add/remove), panel **Teams**.
5. **Đội**: Tab *Đội của tôi*, *Đội tôi tham gia*, *Lời mời* (accept/decline). Card team + quick actions.
6. **Task List (team)**: lưới dạng Excel; thanh filter; *New Task*; bulk actions; cột trạng thái, mức độ có badge.
7. **Task Detail / Edit**: cùng layout; tabs: *Thông tin*, *Hoạt động*, *Đánh giá* (Leader & AI), *Assignees*.

**Dashboard Shell**: Sidebar (Projects, Teams, Tasks, Invites), Topbar (search, user menu), màn hình responsive.

---

## 11) Cấu trúc dữ liệu hiển thị (frontend)
```ts
// TaskRow API model (frontend)
interface TaskRow {
  id: number;
  title: string;
  assignees: Array<{ id:number; name:string }>;
  status: 'todo'|'in_progress'|'review'|'done'|'blocked';
  priority: 'low'|'medium'|'high'|'critical';
  dueAt?: string; // ISO
  resultText?: string;
  leader?: { score?: number; feedback?: string };
  ai?: { score?: number; reason?: string };
}
```

---

## 12) Mẫu DDL (MySQL) rút gọn
```sql
CREATE TABLE users (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  phone VARCHAR(30),
  password_hash VARCHAR(255) NOT NULL,
  status ENUM('active','disabled') DEFAULT 'active',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE projects (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  owner_id BIGINT NOT NULL,
  name VARCHAR(160) NOT NULL,
  description TEXT,
  start_date DATE NULL,
  end_date DATE NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES users(id)
);

CREATE TABLE project_documents (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  project_id BIGINT NOT NULL,
  title VARCHAR(160) NOT NULL,
  url VARCHAR(500) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

CREATE TABLE teams (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  project_id BIGINT NOT NULL,
  name VARCHAR(160) NOT NULL,
  description TEXT,
  manager_user_id BIGINT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (manager_user_id) REFERENCES users(id)
);

CREATE TABLE team_members (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  team_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  role ENUM('manager','mentor','member','viewer') NOT NULL,
  status ENUM('active','invited','removed') DEFAULT 'active',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_team_user (team_id, user_id),
  FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE invitations (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  project_id BIGINT NULL,
  team_id BIGINT NOT NULL,
  email VARCHAR(190) NOT NULL,
  role ENUM('manager','mentor','member','viewer') NOT NULL,
  token CHAR(36) NOT NULL,
  expires_at DATETIME NOT NULL,
  status ENUM('pending','accepted','expired','cancelled') DEFAULT 'pending',
  invited_by_user_id BIGINT NOT NULL,
  accepted_by_user_id BIGINT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL,
  FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
  FOREIGN KEY (invited_by_user_id) REFERENCES users(id),
  FOREIGN KEY (accepted_by_user_id) REFERENCES users(id)
);

CREATE TABLE tasks (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  project_id BIGINT NOT NULL,
  team_id BIGINT NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  status ENUM('todo','in_progress','review','done','blocked') DEFAULT 'todo',
  priority ENUM('low','medium','high','critical') DEFAULT 'medium',
  due_at DATETIME NULL,
  leader_score INT NULL,
  leader_feedback TEXT NULL,
  ai_score DECIMAL(4,1) NULL,
  ai_reason TEXT NULL,
  created_by BIGINT NOT NULL,
  updated_by BIGINT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_team_status_priority_due (team_id, status, priority, due_at),
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(id),
  FOREIGN KEY (updated_by) REFERENCES users(id)
);

CREATE TABLE task_assignees (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  task_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  UNIQUE KEY uq_task_user (task_id, user_id),
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE task_activity (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  task_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  action VARCHAR(60) NOT NULL,
  field VARCHAR(60) NULL,
  old_value TEXT NULL,
  new_value TEXT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

---

## 13) Luồng bảo mật & kiểm soát truy cập
- **JWT**: Access (ngắn hạn), Refresh (dài hạn, có blacklist).  
- **RBAC** dựa trên **Project/Team scope**: middleware lấy `projectId/teamId` từ params → kiểm tra quyền.  
- **Rate limit** auth & invite.  
- **Nhật ký**: mọi thay đổi task ghi vào `task_activity`.

---

## 14) Kiến trúc triển khai & DevOps (gợi ý)
- **Docker**: `api`, `web`, `mysql`, `redis`.  
- **Migrations**: Prisma Migrate.  
- **.env**: DB_URL, JWT_SECRET, GEMINI_API_KEY, REDIS_URL.  
- **CI/CD**: Lint, test, build, deploy.  
- **Backup** MySQL (mysqldump).  
- **Monitoring**: pino logs + Loki/Grafana (tùy).

---

## 15) Màn hình & luồng UI (chi tiết)
### 15.1 Auth
- **Đăng ký**: Form 2 cột, kiểm tra trùng email, hiển thị điều khoản.  
- **Đăng nhập**: nhớ tôi (refresh token), quên mật khẩu (email link).

### 15.2 Dự án
- **List**: tabs *Của tôi*/*Tham gia*; Card hiển thị: tên, ngày, tiến độ tasks.  
- **Create/Edit/Detail**: Form 2 cột; panel **Tài liệu** (repeater title+url).  
- **Teams** hiển thị phía dưới (liên kết vào trang Teams).

### 15.3 Teams
- **List**: tabs *Đội của tôi*/*Tôi tham gia*/*Lời mời*.  
- **Detail/Edit**: card members (badge role), form mời bằng email (role selector), lịch sử invite.

### 15.4 Tasks
- **List/Grid**: TanStack Table + inline edit; sticky header; quick filters; export CSV.  
- **Detail/Edit**: tabs *Thông tin*/*Hoạt động*/*Đánh giá* (leader & AI), panel Assignees (multi-select).

---

## 16) Quy tắc nghiệp vụ quan trọng
- Không cho thêm assignee **không thuộc team** của task.  
- Không cho sửa leader review nếu không phải **Leader/Manager**.  
- Invite hết hạn **auto** → không thể accept; có thể **re-send** tạo token mới.  
- Khi xóa team → **cascade** tasks/team_members/invites (theo FK).  
- Xóa user → giữ lại activity (user id tham chiếu, hoặc ẩn danh hóa tùy chính sách).

---

## 17) Ví dụ payload
```json
POST /projects
{
  "name": "Website v2",
  "description": "Refactor landing & blog",
  "startDate": "2025-10-05",
  "documents": [
    {"title":"Spec v1","url":"https://..."},
    {"title":"Design","url":"https://..."}
  ]
}
```
```json
POST /teams/{teamId}/members
{ "email": "user@example.com", "role": "member" }
```
```json
PATCH /tasks/{id}
{ "status":"review", "resultText":"Hoàn thiện module auth, tests 90%" }
```

---

## 18) Kế hoạch phát triển (milestones)
1. **M1 – Auth & Users** (JWT, profile, refresh).  
2. **M2 – Projects & Documents**.  
3. **M3 – Teams, Invites (expire 7d)**.  
4. **M4 – Tasks (CRUD, grid inline edit)**.  
5. **M5 – Reviews (Leader & AI + queue)**.  
6. **M6 – Audit, Export CSV, Polishing UI.**

---

## 19) Mẫu code gợi ý
### 19.1 Policy middleware (pseudo)
```ts
export const canManageTeam = async (req,res,next)=>{
  const userId = req.user.id; const teamId = +req.params.teamId;
  const member = await prisma.teamMembers.findFirst({ where:{team_id:teamId, user_id:userId}});
  if(!member || !['manager','mentor'].includes(member.role)) return res.status(403).end();
  next();
}
```

### 19.2 AI service (pseudo)
```ts

```

---

## 20) Kết luận
Thiết kế trên đảm bảo **workflow chuẩn** mà bạn yêu cầu, tối ưu mở rộng: nhiều dự án → nhiều đội → quản lý thành viên → task dạng lưới → đánh giá tự động bằng AI với kiểm định định dạng. Kiến trúc tách lớp, dễ CI/CD, phù hợp nâng cấp lâu dài (OKR, file đính kèm, lịch, webhooks…).


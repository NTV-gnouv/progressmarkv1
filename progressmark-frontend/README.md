# ProgressMark Frontend

Frontend React TypeScript cho ứng dụng quản lý dự án ProgressMark với đánh giá AI.

## Tính năng

- 🏠 **Trang chủ đầy đủ**: Giới thiệu, tầm nhìn, sứ mệnh, bảng giá, đánh giá khách hàng, FAQ
- 🔐 **Xác thực**: Đăng nhập, đăng ký với validation đầy đủ
- 📊 **Dashboard User**: Quản lý dự án, task, thống kê cá nhân
- ⚙️ **Dashboard Admin**: Quản lý hệ thống, người dùng, giám sát hoạt động
- 🎨 **UI/UX hiện đại**: Sử dụng Tailwind CSS với components tùy chỉnh
- 🔄 **Tích hợp API**: Kết nối đầy đủ với backend ProgressMark
- 📱 **Responsive**: Tối ưu cho mọi thiết bị

## Công nghệ sử dụng

- **React 18** với TypeScript
- **React Router** cho routing
- **TanStack Query** cho data fetching
- **Tailwind CSS** cho styling
- **Lucide React** cho icons
- **Axios** cho HTTP requests
- **Context API** cho state management

## Cài đặt

1. **Clone repository**
   ```bash
   git clone <repository-url>
   cd progressmark-frontend
   ```

2. **Cài đặt dependencies**
   ```bash
   npm install
   ```

3. **Cấu hình environment**
   ```bash
   cp .env.example .env
   ```
   
   Cập nhật file `.env`:
   ```
   REACT_APP_API_URL=http://localhost:3000/api/v1
   REACT_APP_NAME=ProgressMark
   REACT_APP_VERSION=1.0.0
   ```

4. **Chạy ứng dụng**
   ```bash
   npm start
   ```

Ứng dụng sẽ chạy tại `http://localhost:3000`

## Cấu trúc thư mục

```
src/
├── components/          # Components dùng chung
│   ├── common/         # Header, Footer, Layout
│   └── ui/             # Button, Input, Card
├── pages/              # Các trang chính
│   ├── Home/           # Trang chủ
│   ├── Auth/           # Đăng nhập, đăng ký
│   ├── User/           # Dashboard user
│   └── Admin/          # Dashboard admin
├── contexts/           # React Context
├── services/           # API services
├── hooks/              # Custom hooks
├── utils/              # Utility functions
├── types/              # TypeScript types
└── config/             # Configuration
```

## API Integration

Frontend tích hợp đầy đủ với backend API:

- **Authentication**: Login, register, refresh token
- **Groups**: Quản lý nhóm và thành viên
- **Tasks**: CRUD operations cho tasks
- **Evaluations**: Đánh giá AI và manager
- **Projects**: Quản lý dự án
- **Reports**: Báo cáo và thống kê

## Scripts

- `npm start` - Chạy development server
- `npm run build` - Build production
- `npm test` - Chạy tests
- `npm run eject` - Eject CRA

## Deployment

1. **Build ứng dụng**
   ```bash
   npm run build
   ```

2. **Deploy lên hosting**
   - Upload thư mục `build/` lên server
   - Cấu hình web server (Nginx, Apache)
   - Cập nhật API URL trong production

## Liên hệ

- **Email**: support@progressmark.com
- **Website**: https://progressmark.com
- **Documentation**: https://docs.progressmark.com

## License

MIT License - Xem file LICENSE để biết thêm chi tiết.
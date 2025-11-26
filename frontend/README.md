# ProgressMark FrontendThis is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).



Modern project management frontend built with Next.js 14, TypeScript, and Tailwind CSS.## Getting Started



## 🚀 FeaturesFirst, run the development server:



- ✅ **Authentication System** - Login, Register with JWT tokens```bash

- ✅ **Dashboard Layout** - Responsive sidebar with smooth animationsnpm run dev

- ✅ **Teams Management** - Create teams, invite members, manage roles# or

- ✅ **Projects Management** - CRUD operations with status trackingyarn dev

- ✅ **Tasks Management** - Excel-like grid with inline editing# or

- ✅ **Real-time Updates** - Polling every 5 seconds for live datapnpm dev

- ✅ **AI Scoring** - Display AI-generated task scores# or

- ✅ **Modern UI** - Framer Motion animations, Toast notificationsbun dev

- ✅ **Type Safety** - Full TypeScript support```

- ✅ **MCP Standard** - Clean API client with interceptors

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 🎨 Color Palette

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

Based on the ProgressMark logo:

- **Primary Blue**: `#1E40AF` - Main actions, buttonsThis project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

- **Secondary Purple**: `#8B5CF6` - Accents, highlights  

- **Accent Orange**: `#F59E0B` - Warnings, important items## Learn More



## 🛠️ Tech StackTo learn more about Next.js, take a look at the following resources:



- **Framework**: Next.js 14.2.3 (App Router)- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.

- **Language**: TypeScript 5.4- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

- **Styling**: Tailwind CSS 3.4

- **State Management**: Zustand 4.5You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

- **HTTP Client**: Axios 1.6

- **Animations**: Framer Motion 11.2## Deploy on Vercel

- **Forms**: React Hook Form 7.51 + Zod 3.23

- **Icons**: Lucide React 0.378The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

- **Notifications**: React Hot Toast 2.4

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Backend API running on `http://localhost:5000`

### Installation

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:3000`

### Environment Variables

Create `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_APP_NAME=ProgressMark
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 📱 Features Overview

### Authentication
- **Login**: Email/password authentication
- **Register**: User registration with validation
- **JWT Tokens**: Auto-refresh with axios interceptors
- **Protected Routes**: Automatic redirect if not authenticated

### Dashboard
- **Responsive Sidebar**: Collapsible navigation
- **User Menu**: Profile, logout dropdown
- **Smooth Animations**: Framer Motion transitions
- **Real-time User Info**: Display current user

### Teams
- **Create Teams**: Name + description
- **Invite Members**: Email invitation with role selection
- **Manage Roles**: Manager, Mentor, Member, Viewer
- **Delete Teams**: With confirmation

### Projects  
- **CRUD Operations**: Create, read, update, delete
- **Status Tracking**: Planning, Active, On-hold, Completed, Cancelled
- **Team Assignment**: Link projects to teams
- **Date Range**: Start and end dates

### Tasks
- **Excel-like Grid**: Table view with inline editing
- **Status Dropdown**: Change status directly in table
- **Progress Bar**: Drag slider to update progress (0-100%)
- **AI Scoring**: Trigger AI scoring, display results
- **Priority Levels**: Low, Medium, High, Urgent
- **Real-time Polling**: Auto-refresh every 5 seconds

## 🔄 Real-time Updates

Tasks page uses polling for real-time updates:

```typescript
useEffect(() => {
  loadTasks(); // Initial load
  const interval = setInterval(loadTasks, 5000); // Poll every 5s
  return () => clearInterval(interval);
}, []);
```

## 🔒 Authentication Flow

1. User enters credentials
2. API call to `/api/v1/auth/login`
3. Store tokens in localStorage
4. Set axios Authorization header
5. Redirect to dashboard
6. Auto-refresh token if 401 error
7. Redirect to login if refresh fails

## 📊 API Integration

```typescript
import { api } from '@/lib/api';

// Teams
const teams = await api.teams.getAll();
await api.teams.create({ name, description });

// Projects
const projects = await api.projects.getAll();

// Tasks
const tasks = await api.tasks.getAll();
await api.tasks.update(taskId, { status });
await api.tasks.triggerAIScore(taskId);
```

## 🎯 Build & Deploy

```bash
# Build for production
npm run build

# Start production server
npm start

# Type check
npm run type-check

# Lint
npm run lint
```

## 📝 Notes

- ✅ **No page reload**: Smooth transitions between pages
- ✅ **No flickering**: Skeleton loaders while fetching data
- ✅ **Error handling**: Toast notifications for all errors
- ✅ **TypeScript**: Full type safety throughout
- ✅ **Responsive**: Mobile-first design

## 🤝 Backend Connection

Ensure backend is running on `http://localhost:5000` before starting frontend.

## 📄 License

© 2025 ProgressMark. All rights reserved.

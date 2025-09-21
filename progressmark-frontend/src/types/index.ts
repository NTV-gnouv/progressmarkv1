// API Response Types
export interface ApiResponse<T = any> {
  ok: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  meta?: {
    pagination?: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}

// Auth Types
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'USER';
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

// Group Types
export interface Group {
  id: string;
  name: string;
  description?: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  memberCount: number;
  userRole: 'OWNER' | 'ADMIN' | 'MEMBER' | 'VIEWER';
}

export interface GroupMember {
  id: string;
  userId: string;
  groupId: string;
  role: 'OWNER' | 'ADMIN' | 'MEMBER' | 'VIEWER';
  joinedAt: string;
  user: User;
}

// Task Types
export interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE' | 'CANCELLED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  projectId: string;
  groupId: string;
  assigneeId?: string;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
  assignee?: User;
  worklogs?: Worklog[];
  comments?: Comment[];
}

export interface Worklog {
  id: string;
  taskId: string;
  userId: string;
  description: string;
  hours: number;
  loggedAt: string;
  user: User;
}

export interface Comment {
  id: string;
  taskId: string;
  userId: string;
  content: string;
  createdAt: string;
  user: User;
}

// Evaluation Types
export interface Evaluation {
  id: string;
  taskId: string;
  type: 'MANAGER' | 'AI';
  score: number;
  summary: string;
  verdict: 'PASS' | 'CONDITIONAL' | 'FAIL';
  details: any;
  createdAt: string;
  evaluatorId?: string;
  evaluator?: User;
}

// Project Types
export interface Project {
  id: string;
  name: string;
  description?: string;
  groupId: string;
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  startDate?: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
  taskCount: number;
  completedTasks: number;
}

// Navigation Types
export interface NavItem {
  name: string;
  href: string;
  icon?: React.ComponentType<any>;
  children?: NavItem[];
  roles?: string[];
}

// Dashboard Types
export interface DashboardStats {
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  overdueTasks: number;
  totalGroups: number;
  totalProjects: number;
  recentActivity: Activity[];
}

export interface Activity {
  id: string;
  type: 'TASK_CREATED' | 'TASK_UPDATED' | 'TASK_COMPLETED' | 'MEMBER_ADDED' | 'EVALUATION_CREATED';
  description: string;
  userId: string;
  createdAt: string;
  user: User;
  metadata?: any;
}

// API Types
export interface User {
  id: number;
  email: string;
  fullName: string;
  phone?: string;
  avatar?: string;
  status?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
}

export interface Team {
  id: number;
  name: string;
  description?: string;
  ownerId: number;
  createdAt: string;
  updatedAt: string;
  currentUserRole?: "manager" | "member" | "reviewer" | null;
  isCurrentUserCreator?: boolean;
  _count?: {
    members: number;
    projects: number;
  };
}

export interface TeamMember {
  id: number;
  teamId: number;
  userId: number;
  role: "manager" | "mentor" | "member" | "viewer";
  joinedAt: string;
  user: User;
}

export interface Invitation {
  id: number;
  teamId: number;
  email: string;
  role: "manager" | "mentor" | "member" | "viewer";
  status: "pending" | "accepted" | "declined";
  expiresAt: string;
  createdAt: string;
  team: Team;
}

export interface Project {
  id: number;
  name: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  status: "planning" | "active" | "on-hold" | "completed" | "cancelled";
  ownerId: number;
  teamId?: number;
  createdAt: string;
  updatedAt: string;
  owner: User;
  team?: Team;
  _count?: {
    tasks: number;
    documents: number;
  };
}

export interface ProjectDocument {
  id: number;
  projectId: number;
  name: string;
  url: string;
  type: string;
  size: number;
  uploadedBy: number;
  createdAt: string;
}

export interface Task {
  id: number;
  title: string;
  description?: string;
  status: "todo" | "in-progress" | "review" | "done";
  priority: "low" | "medium" | "high" | "urgent";
  projectId: number;
  teamId?: number;
  createdBy: number;
  startDate?: string;
  dueDate?: string;
  progress: number;
  aiScore?: number;
  leaderReview?: string;
  leaderScore?: number;
  createdAt: string;
  updatedAt: string;
  project: Project;
  team?: Team;
  creator: User;
  assignees?: TaskAssignee[];
  _count?: {
    assignees: number;
    activities: number;
  };
}

export interface TaskAssignee {
  id: number;
  taskId: number;
  userId: number;
  assignedAt: string;
  user: User;
}

export interface TaskActivity {
  id: number;
  taskId: number;
  userId: number;
  action: string;
  oldValue?: string;
  newValue?: string;
  createdAt: string;
  user: User;
}

// Form Types
export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  fullName: string;
  email: string;
  phone?: string;
  password: string;
}

export interface CreateTeamInput {
  name: string;
  description?: string;
}

export interface InviteMemberInput {
  email: string;
  role: "manager" | "mentor" | "member" | "viewer";
}

export interface CreateProjectInput {
  name: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  status: "planning" | "active" | "on-hold" | "completed" | "cancelled";
  teamId?: number;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  status: "todo" | "in-progress" | "review" | "done";
  priority: "low" | "medium" | "high" | "urgent";
  projectId: number;
  teamId?: number;
  startDate?: string;
  dueDate?: string;
  progress: number;
}

// API Response Types
export interface ApiResponse<T = any> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ApiError {
  message: string;
  error?: string;
  statusCode?: number;
}

import axios, { AxiosError, AxiosInstance, AxiosRequestConfig } from "axios";
import { storage } from "./utils";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor - Add auth token
apiClient.interceptors.request.use(
  (config) => {
    const tokens = storage.get("auth_tokens");
    if (tokens?.accessToken) {
      config.headers.Authorization = `Bearer ${tokens.accessToken}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle token refresh
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

    // If error is 401 and we haven't retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const tokens = storage.get("auth_tokens");
        if (tokens?.refreshToken) {
          // Try to refresh token
          const response = await axios.post(`${API_URL}/auth/refresh-token`, {
            refreshToken: tokens.refreshToken,
          });

          const newTokens = response.data.tokens;
          storage.set("auth_tokens", newTokens);

          // Retry original request with new token
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${newTokens.accessToken}`;
          }
          return apiClient(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed, clear tokens and redirect to login
        storage.remove("auth_tokens");
        storage.remove("auth_user");
        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// API Methods
export const api = {
  // Auth endpoints
  auth: {
    register: (data: any) => apiClient.post("/auth/register", data),
    login: (data: any) => apiClient.post("/auth/login", data),
    logout: () => apiClient.post("/auth/logout"),
    refreshToken: (refreshToken: string) =>
      apiClient.post("/auth/refresh-token", { refreshToken }),
    forgotPassword: (email: string) =>
      apiClient.post("/auth/forgot-password", { email }),
    resetPassword: (token: string, newPassword: string) =>
      apiClient.post("/auth/reset-password", { token, newPassword }),
    getProfile: () => apiClient.get("/auth/me"),
    updateProfile: (data: any) => apiClient.patch("/auth/me", data),
  },

  // Teams endpoints
  teams: {
    getAll: () => apiClient.get("/teams"),
    getById: (id: number) => apiClient.get(`/teams/${id}`),
    create: (data: any) => apiClient.post("/teams", data),
    update: (id: number, data: any) => apiClient.put(`/teams/${id}`, data),
    delete: (id: number) => apiClient.delete(`/teams/${id}`),
    inviteMember: (id: number, data: any) =>
      apiClient.post(`/teams/${id}/members`, data),
    getTeamInvitations: (id: number) =>
      apiClient.get(`/teams/${id}/invitations`),
    resendInvitation: (teamId: number, invitationId: number) =>
      apiClient.post(`/teams/${teamId}/invitations/${invitationId}/resend`),
    cancelInvitation: (teamId: number, invitationId: number) =>
      apiClient.delete(`/teams/${teamId}/invitations/${invitationId}`),
    acceptInvitation: (token: string) =>
      apiClient.post(`/teams/invitations/${token}/accept`),
    declineInvitation: (token: string) =>
      apiClient.post(`/teams/invitations/${token}/decline`),
    updateMember: (teamId: number, memberId: number, data: any) =>
      apiClient.patch(`/teams/${teamId}/members/${memberId}`, data),
    removeMember: (teamId: number, memberId: number) =>
      apiClient.delete(`/teams/${teamId}/members/${memberId}`),
    leaveTeam: (teamId: number) =>
      apiClient.post(`/teams/${teamId}/leave`),
  },

  // Projects endpoints
  projects: {
    getAll: (params?: any) => apiClient.get("/projects", { params }),
    getById: (id: number) => apiClient.get(`/projects/${id}`),
    create: (data: any) => apiClient.post("/projects", data),
    update: (id: number, data: any) => apiClient.put(`/projects/${id}`, data),
    delete: (id: number) => apiClient.delete(`/projects/${id}`),
    addDocument: (id: number, data: any) =>
      apiClient.post(`/projects/${id}/documents`, data),
    deleteDocument: (projectId: number, documentId: number) =>
      apiClient.delete(`/projects/${projectId}/documents/${documentId}`),
    getMembers: (id: number) => apiClient.get(`/projects/${id}/members`),
  },

  // Tasks endpoints
  tasks: {
    getAll: (params?: any) => apiClient.get("/tasks", { params }),
    getById: (id: number) => apiClient.get(`/tasks/${id}`),
    create: (data: any) => {
      const { teamId, ...taskData } = data;
      return apiClient.post(`/teams/${teamId}/tasks`, taskData);
    },
  update: (id: number, data: any) => apiClient.patch(`/tasks/${id}`, data),
    delete: (id: number) => apiClient.delete(`/tasks/${id}`),
    addAssignee: (id: number, userId: number) =>
      apiClient.post(`/tasks/${id}/assignees`, { userId }),
    removeAssignee: (taskId: number, assigneeId: number) =>
      apiClient.delete(`/tasks/${taskId}/assignees/${assigneeId}`),
    addLeaderReview: (id: number, data: any) =>
      apiClient.post(`/tasks/${id}/leader-review`, data),
    addReviewerReview: (id: number, data: any) =>
      apiClient.post(`/tasks/${id}/reviewer-review`, data),
    triggerAIScore: (id: number) =>
      apiClient.post(`/tasks/${id}/ai/recompute`),
    getActivities: (id: number) => apiClient.get(`/tasks/${id}/activity`),
  },

  // Notifications endpoints
  notifications: {
    getAll: (params?: any) => apiClient.get("/notifications", { params }),
    getUnreadCount: () => apiClient.get("/notifications/unread-count"),
    markAsRead: (id: number) => apiClient.post(`/notifications/${id}/read`),
    markAllAsRead: () => apiClient.post("/notifications/mark-all-read"),
    delete: (id: number) => apiClient.delete(`/notifications/${id}`),
  },

  // Invitations endpoints
  invitations: {
    getPending: () => apiClient.get("/invitations/pending"),
    accept: (id: number) => apiClient.post(`/invitations/${id}/accept`),
    decline: (id: number) => apiClient.post(`/invitations/${id}/decline`),
  },
};

export default apiClient;

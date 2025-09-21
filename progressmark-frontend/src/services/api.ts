import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { ApiResponse } from '../types';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3000/api/v1',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor to handle token refresh
    this.api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          // Skip refresh for refresh token endpoint to prevent infinite loop
          if (originalRequest.url?.includes('/auth/refresh')) {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            window.location.href = '/auth/login';
            return Promise.reject(error);
          }

          try {
            const refreshToken = localStorage.getItem('refreshToken');
            if (refreshToken) {
              // Call refresh endpoint directly without using this.request to avoid interceptor loop
              const response = await this.api.post('/auth/refresh', {
                refreshToken,
              });

              if (response.data?.ok && response.data?.data?.tokens) {
                const { accessToken } = response.data.data.tokens;
                localStorage.setItem('accessToken', accessToken);
                
                originalRequest.headers.Authorization = `Bearer ${accessToken}`;
                return this.api(originalRequest);
              }
            }
          } catch (refreshError) {
            // Refresh failed, redirect to login
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            window.location.href = '/auth/login';
          }
        }

        return Promise.reject(error);
      }
    );
  }

  private async request<T = any>(
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const response: AxiosResponse<ApiResponse<T>> = await this.api.request({
        method,
        url,
        data,
        ...config,
      });
      return response.data;
    } catch (error: any) {
      if (error.response?.data) {
        return error.response.data;
      }
      throw error;
    }
  }

  // Auth API
  async login(credentials: { email: string; password: string }): Promise<ApiResponse<{ user: any; tokens: any }>> {
    return this.request('POST', '/auth/login', credentials);
  }

  async register(userData: { name: string; email: string; password: string; confirmPassword: string }): Promise<ApiResponse<{ user: any; tokens: any }>> {
    return this.request('POST', '/auth/register', userData);
  }

  async refresh(refreshToken: string): Promise<ApiResponse<{ accessToken: string }>> {
    return this.request('POST', '/auth/refresh', { refreshToken });
  }

  async logout(): Promise<ApiResponse> {
    return this.request('POST', '/auth/logout');
  }

  async forgotPassword(email: string): Promise<ApiResponse> {
    return this.request('POST', '/auth/forgot', { email });
  }

  async resetPassword(token: string, password: string): Promise<ApiResponse> {
    return this.request('POST', '/auth/reset', { token, password });
  }

  // Groups API
  async getGroups(): Promise<ApiResponse<any[]>> {
    return this.request('GET', '/groups');
  }

  async getGroup(id: string): Promise<ApiResponse<any>> {
    return this.request('GET', `/groups/${id}`);
  }

  async createGroup(groupData: { name: string; description?: string }): Promise<ApiResponse<any>> {
    return this.request('POST', '/groups', groupData);
  }

  async updateGroup(id: string, groupData: { name?: string; description?: string }): Promise<ApiResponse<any>> {
    return this.request('PATCH', `/groups/${id}`, groupData);
  }

  async deleteGroup(id: string): Promise<ApiResponse> {
    return this.request('DELETE', `/groups/${id}`);
  }

  async getGroupMembers(id: string): Promise<ApiResponse<any[]>> {
    return this.request('GET', `/groups/${id}/members`);
  }

  async addGroupMember(id: string, memberData: { email: string; role: string }): Promise<ApiResponse<any>> {
    return this.request('POST', `/groups/${id}/members`, memberData);
  }

  async updateMemberRole(groupId: string, memberId: string, role: string): Promise<ApiResponse<any>> {
    return this.request('PATCH', `/groups/${groupId}/members/${memberId}`, { role });
  }

  async removeGroupMember(groupId: string, memberId: string): Promise<ApiResponse> {
    return this.request('DELETE', `/groups/${groupId}/members/${memberId}`);
  }

  // Tasks API
  async getTasks(projectId: string): Promise<ApiResponse<any[]>> {
    return this.request('GET', `/projects/${projectId}/tasks`);
  }

  async getTask(id: string): Promise<ApiResponse<any>> {
    return this.request('GET', `/tasks/${id}`);
  }

  async createTask(projectId: string, taskData: any): Promise<ApiResponse<any>> {
    return this.request('POST', `/projects/${projectId}/tasks`, taskData);
  }

  async updateTask(id: string, taskData: any): Promise<ApiResponse<any>> {
    return this.request('PATCH', `/tasks/${id}`, taskData);
  }

  async deleteTask(id: string): Promise<ApiResponse> {
    return this.request('DELETE', `/tasks/${id}`);
  }

  async addTaskAssignee(taskId: string, userId: string): Promise<ApiResponse<any>> {
    return this.request('POST', `/tasks/${taskId}/assignees`, { userId });
  }

  async removeTaskAssignee(taskId: string, userId: string): Promise<ApiResponse> {
    return this.request('DELETE', `/tasks/${taskId}/assignees/${userId}`);
  }

  async updateTaskStatus(taskId: string, status: string): Promise<ApiResponse<any>> {
    return this.request('POST', `/tasks/${taskId}/status`, { status });
  }

  async getTaskStatusHistory(taskId: string): Promise<ApiResponse<any[]>> {
    return this.request('GET', `/tasks/${taskId}/status-history`);
  }

  async addWorklog(taskId: string, worklogData: { description: string; hours: number }): Promise<ApiResponse<any>> {
    return this.request('POST', `/tasks/${taskId}/worklogs`, worklogData);
  }

  async getWorklogs(taskId: string): Promise<ApiResponse<any[]>> {
    return this.request('GET', `/tasks/${taskId}/worklogs`);
  }

  async addComment(taskId: string, content: string): Promise<ApiResponse<any>> {
    return this.request('POST', `/tasks/${taskId}/comments`, { content });
  }

  async getComments(taskId: string): Promise<ApiResponse<any[]>> {
    return this.request('GET', `/tasks/${taskId}/comments`);
  }

  async addTaskAssignee(taskId: string, userId: string): Promise<ApiResponse<any>> {
    return this.request('POST', `/tasks/${taskId}/assignees`, { userId });
  }

  async removeTaskAssignee(taskId: string, userId: string): Promise<ApiResponse> {
    return this.request('DELETE', `/tasks/${taskId}/assignees/${userId}`);
  }

  async updateTaskStatus(taskId: string, status: string): Promise<ApiResponse<any>> {
    return this.request('POST', `/tasks/${taskId}/status`, { status });
  }

  async getTaskStatusHistory(taskId: string): Promise<ApiResponse<any[]>> {
    return this.request('GET', `/tasks/${taskId}/status-history`);
  }

  // Evaluations API
  async getTaskEvaluations(taskId: string): Promise<ApiResponse<any[]>> {
    return this.request('GET', `/tasks/${taskId}/evaluations`);
  }

  async createManagerEvaluation(taskId: string, evaluationData: any): Promise<ApiResponse<any>> {
    return this.request('POST', `/tasks/${taskId}/evaluations/manager`, evaluationData);
  }

  async createAIEvaluation(taskId: string, evaluationData: any): Promise<ApiResponse<any>> {
    return this.request('POST', `/tasks/${taskId}/evaluations/ai`, evaluationData);
  }

  async getEvaluation(id: string): Promise<ApiResponse<any>> {
    return this.request('GET', `/evaluations/${id}`);
  }

  async getEvaluationRuns(id: string): Promise<ApiResponse<any[]>> {
    return this.request('GET', `/evaluations/${id}/runs`);
  }

  // Projects API
  async getProjects(): Promise<ApiResponse<any[]>> {
    return this.request('GET', '/projects');
  }

  async getProject(id: string): Promise<ApiResponse<any>> {
    return this.request('GET', `/projects/${id}`);
  }

  async createProject(projectData: any): Promise<ApiResponse<any>> {
    return this.request('POST', '/projects', projectData);
  }

  async updateProject(id: string, projectData: any): Promise<ApiResponse<any>> {
    return this.request('PATCH', `/projects/${id}`, projectData);
  }

  async deleteProject(id: string): Promise<ApiResponse> {
    return this.request('DELETE', `/projects/${id}`);
  }

  async getProjectMembers(projectId: string): Promise<ApiResponse<any[]>> {
    return this.request('GET', `/projects/${projectId}/members`);
  }

  async addProjectMember(projectId: string, memberData: any): Promise<ApiResponse<any>> {
    return this.request('POST', `/projects/${projectId}/members`, memberData);
  }

  async updateProjectMemberRole(projectId: string, memberId: string, role: string): Promise<ApiResponse<any>> {
    return this.request('PATCH', `/projects/${projectId}/members/${memberId}`, { role });
  }

  async removeProjectMember(projectId: string, memberId: string): Promise<ApiResponse> {
    return this.request('DELETE', `/projects/${projectId}/members/${memberId}`);
  }

  // Health check
  async healthCheck(): Promise<ApiResponse<any>> {
    return this.request('GET', '/health');
  }
}

export const apiService = new ApiService();
export default apiService;

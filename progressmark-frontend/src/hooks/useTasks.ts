import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiService from '../services/api';

export const useTasks = (projectId?: string) => {
  return useQuery({
    queryKey: ['tasks', projectId],
    queryFn: async () => {
      if (projectId) {
        const response = await apiService.getTasks(projectId);
        if (response.ok) {
          return response.data;
        }
        throw new Error(response.error?.message || 'Failed to fetch tasks');
      }
      return [];
    },
    enabled: !!projectId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useTask = (id: string) => {
  return useQuery({
    queryKey: ['task', id],
    queryFn: async () => {
      const response = await apiService.getTask(id);
      if (response.ok) {
        return response.data;
      }
      throw new Error(response.error?.message || 'Failed to fetch task');
    },
    enabled: !!id,
  });
};

export const useCreateTask = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ projectId, data }: { projectId: string; data: any }) => {
      const response = await apiService.createTask(projectId, data);
      if (response.ok) {
        return response.data;
      }
      throw new Error(response.error?.message || 'Failed to create task');
    },
    onSuccess: (_, { projectId }) => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
    },
  });
};

export const useUpdateTask = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await apiService.updateTask(id, data);
      if (response.ok) {
        return response.data;
      }
      throw new Error(response.error?.message || 'Failed to update task');
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['task', id] });
    },
  });
};

export const useDeleteTask = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiService.deleteTask(id);
      if (response.ok) {
        return response.data;
      }
      throw new Error(response.error?.message || 'Failed to delete task');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
};

export const useUpdateTaskStatus = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ taskId, status }: { taskId: string; status: string }) => {
      const response = await apiService.updateTaskStatus(taskId, status);
      if (response.ok) {
        return response.data;
      }
      throw new Error(response.error?.message || 'Failed to update task status');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
};

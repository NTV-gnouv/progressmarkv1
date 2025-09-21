import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiService from '../services/api';

export const useProjects = () => {
  return useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const response = await apiService.getProjects();
      if (response.ok) {
        return response.data;
      }
      throw new Error(response.error?.message || 'Failed to fetch projects');
    },
    staleTime: 5 * 60 * 1000,
  });
};

export const useProject = (id: string) => {
  return useQuery({
    queryKey: ['project', id],
    queryFn: async () => {
      const response = await apiService.getProject(id);
      if (response.ok) {
        return response.data;
      }
      throw new Error(response.error?.message || 'Failed to fetch project');
    },
    enabled: !!id,
  });
};

export const useCreateProject = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (projectData: any) => {
      const response = await apiService.createProject(projectData);
      if (response.ok) {
        return response.data;
      }
      throw new Error(response.error?.message || 'Failed to create project');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
};

export const useUpdateProject = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await apiService.updateProject(id, data);
      if (response.ok) {
        return response.data;
      }
      throw new Error(response.error?.message || 'Failed to update project');
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['project', id] });
    },
  });
};

export const useDeleteProject = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiService.deleteProject(id);
      if (response.ok) {
        return response.data;
      }
      throw new Error(response.error?.message || 'Failed to delete project');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
};

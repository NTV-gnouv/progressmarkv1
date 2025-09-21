import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiService from '../services/api';

export const useGroups = () => {
  return useQuery({
    queryKey: ['groups'],
    queryFn: async () => {
      const response = await apiService.getGroups();
      if (response.ok) {
        return response.data;
      }
      throw new Error(response.error?.message || 'Failed to fetch groups');
    },
    staleTime: 5 * 60 * 1000,
  });
};

export const useGroup = (id: string) => {
  return useQuery({
    queryKey: ['group', id],
    queryFn: async () => {
      const response = await apiService.getGroup(id);
      if (response.ok) {
        return response.data;
      }
      throw new Error(response.error?.message || 'Failed to fetch group');
    },
    enabled: !!id,
  });
};

export const useCreateGroup = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (groupData: { name: string; description?: string }) => {
      const response = await apiService.createGroup(groupData);
      if (response.ok) {
        return response.data;
      }
      throw new Error(response.error?.message || 'Failed to create group');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
    },
  });
};

export const useUpdateGroup = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await apiService.updateGroup(id, data);
      if (response.ok) {
        return response.data;
      }
      throw new Error(response.error?.message || 'Failed to update group');
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      queryClient.invalidateQueries({ queryKey: ['group', id] });
    },
  });
};

export const useDeleteGroup = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiService.deleteGroup(id);
      if (response.ok) {
        return response.data;
      }
      throw new Error(response.error?.message || 'Failed to delete group');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
    },
  });
};

export const useGroupMembers = (groupId: string) => {
  return useQuery({
    queryKey: ['group-members', groupId],
    queryFn: async () => {
      const response = await apiService.getGroupMembers(groupId);
      if (response.ok) {
        return response.data;
      }
      throw new Error(response.error?.message || 'Failed to fetch group members');
    },
    enabled: !!groupId,
  });
};

export const useAddGroupMember = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ groupId, memberData }: { groupId: string; memberData: any }) => {
      const response = await apiService.addGroupMember(groupId, memberData);
      if (response.ok) {
        return response.data;
      }
      throw new Error(response.error?.message || 'Failed to add group member');
    },
    onSuccess: (_, { groupId }) => {
      queryClient.invalidateQueries({ queryKey: ['group-members', groupId] });
    },
  });
};

export const useUpdateMemberRole = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ groupId, memberId, role }: { groupId: string; memberId: string; role: string }) => {
      const response = await apiService.updateMemberRole(groupId, memberId, role);
      if (response.ok) {
        return response.data;
      }
      throw new Error(response.error?.message || 'Failed to update member role');
    },
    onSuccess: (_, { groupId }) => {
      queryClient.invalidateQueries({ queryKey: ['group-members', groupId] });
    },
  });
};

export const useRemoveGroupMember = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ groupId, memberId }: { groupId: string; memberId: string }) => {
      const response = await apiService.removeGroupMember(groupId, memberId);
      if (response.ok) {
        return response.data;
      }
      throw new Error(response.error?.message || 'Failed to remove group member');
    },
    onSuccess: (_, { groupId }) => {
      queryClient.invalidateQueries({ queryKey: ['group-members', groupId] });
    },
  });
};
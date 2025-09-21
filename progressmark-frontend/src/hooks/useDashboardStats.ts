import { useQuery } from '@tanstack/react-query';
import apiService from '../services/api';

export const useDashboardStats = () => {
  return useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      // Lấy dữ liệu từ các API khác nhau
      const [projectsRes, groupsRes, tasksRes] = await Promise.all([
        apiService.getProjects(),
        apiService.getGroups(),
        // Tạm thời trả về empty array cho tasks vì cần projectId
        Promise.resolve({ ok: true, data: [] })
      ]);

      const projects = projectsRes.ok ? projectsRes.data : [];
      const groups = groupsRes.ok ? groupsRes.data : [];
      const tasks = tasksRes.ok ? tasksRes.data : [];

      // Tính toán thống kê
      const activeProjects = projects?.filter((p: any) => p.status === 'ACTIVE').length || 0;
      const completedTasks = tasks?.filter((t: any) => t.status === 'COMPLETED').length || 0;
      const totalTasks = tasks?.length || 0;
      const myGroups = groups?.length || 0;

      return {
        activeProjects,
        completedTasks,
        totalTasks,
        myGroups,
        projects,
        groups,
        tasks
      };
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  });
};

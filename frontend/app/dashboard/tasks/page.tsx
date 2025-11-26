'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useLanguage } from '@/lib/contexts/LanguageContext';

interface User {
  id: string;
  fullName: string;
  email: string;
}

interface Assignee {
  id: string;
  user: User;
}

interface Project {
  id: string;
  name: string;
}

interface Team {
  id: string;
  name: string;
}

interface Task {
  id: string;
  title: string;
  description: string;
  status: 'backlog' | 'todo' | 'inprogress' | 'done';
  priority: 'low' | 'medium' | 'high';
  dueDate: string | null;
  resultText: string | null;
  project: Project;
  team: Team;
  assignees: Assignee[];
  createdAt: string;
}

export default function TasksPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');

  useEffect(() => {
    loadTasks();
  }, [statusFilter, priorityFilter]);

  const loadTasks = async () => {
    try {
      setLoading(true);
      const params: any = {
        page: 1,
        limit: 100,
        sort: 'dueDate:asc',
      };
      
      if (statusFilter !== 'all') {
        params.status = statusFilter;
      }
      
      if (priorityFilter !== 'all') {
        params.priority = priorityFilter;
      }

      const response = await api.tasks.getAll(params);
      // Backend returns: { success: true, data: { tasks: [], pagination: {} } }
      setTasks(response.data?.data?.tasks || response.data?.tasks || []);
    } catch (error) {
      console.error('Error loading tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTaskClick = (task: Task) => {
    router.push(`/dashboard/projects/${task.project.id}/tasks/${task.id}`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'backlog':
        return 'bg-gray-100 text-gray-800';
      case 'todo':
        return 'bg-blue-100 text-blue-800';
      case 'inprogress':
        return 'bg-yellow-100 text-yellow-800';
      case 'done':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low':
        return 'bg-gray-100 text-gray-600';
      case 'medium':
        return 'bg-orange-100 text-orange-600';
      case 'high':
        return 'bg-red-100 text-red-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return t('noDeadline') || 'No deadline';
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  const getStatusLabel = (status: string) => {
    const labels: { [key: string]: string } = {
      backlog: t('backlog') || 'Backlog',
      todo: t('todo') || 'To Do',
      inprogress: t('inProgress') || 'In Progress',
      done: t('done') || 'Done',
    };
    return labels[status] || status;
  };

  const getPriorityLabel = (priority: string) => {
    const labels: { [key: string]: string } = {
      low: t('low') || 'Low',
      medium: t('medium') || 'Medium',
      high: t('high') || 'High',
    };
    return labels[priority] || priority;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-gray-500">{t('loading') || 'Loading'}...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">{t('myTasks') || 'My Tasks'}</h1>

      {/* Filters */}
      <div className="mb-6 flex gap-4 flex-wrap">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t('status') || 'Status'}
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 min-w-[150px]"
          >
            <option value="all">{t('all') || 'All'}</option>
            <option value="backlog">{t('backlog') || 'Backlog'}</option>
            <option value="todo">{t('todo') || 'To Do'}</option>
            <option value="inprogress">{t('inProgress') || 'In Progress'}</option>
            <option value="done">{t('done') || 'Done'}</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t('priority') || 'Priority'}
          </label>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 min-w-[150px]"
          >
            <option value="all">{t('all') || 'All'}</option>
            <option value="low">{t('low') || 'Low'}</option>
            <option value="medium">{t('medium') || 'Medium'}</option>
            <option value="high">{t('high') || 'High'}</option>
          </select>
        </div>
      </div>

      {/* Task Cards Grid */}
      {tasks.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          {t('noTasksFound') || 'No tasks found'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tasks.map((task) => (
            <div
              key={task.id}
              onClick={() => handleTaskClick(task)}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow cursor-pointer bg-white"
            >
              {/* Project Name */}
              <div className="text-sm text-gray-500 mb-2 flex items-center">
                <svg
                  className="w-4 h-4 mr-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
                  />
                </svg>
                {task.project.name}
              </div>

              {/* Task Title */}
              <h3 className="text-lg font-semibold mb-2 line-clamp-2">{task.title}</h3>

              {/* Description */}
              {task.description && (
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">{task.description}</p>
              )}

              {/* Status and Priority */}
              <div className="flex gap-2 mb-3">
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                    task.status
                  )}`}
                >
                  {getStatusLabel(task.status)}
                </span>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(
                    task.priority
                  )}`}
                >
                  {getPriorityLabel(task.priority)}
                </span>
              </div>

              {/* Due Date */}
              <div className="text-sm text-gray-500 mb-3 flex items-center">
                <svg
                  className="w-4 h-4 mr-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                {formatDate(task.dueDate)}
              </div>

              {/* Assignees */}
              {task.assignees && task.assignees.length > 0 && (
                <div className="flex items-center gap-2">
                  <svg
                    className="w-4 h-4 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                    />
                  </svg>
                  <div className="flex flex-wrap gap-1">
                    {task.assignees.slice(0, 3).map((assignee) => (
                      <span
                        key={assignee.id}
                        className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded"
                      >
                        {assignee.user.fullName}
                      </span>
                    ))}
                    {task.assignees.length > 3 && (
                      <span className="text-xs text-gray-500">
                        +{task.assignees.length - 3}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

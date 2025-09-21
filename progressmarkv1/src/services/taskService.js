const { Task } = require('../models');
const logger = require('../utils/logger');

class TaskService {
  /**
   * Get tasks for a project
   */
  async getProjectTasks(projectId, query = {}) {
    try {
      const taskModel = new Task();
      const tasks = await taskModel.getProjectTasks(projectId, query);
      
      // Add pagination metadata
      const meta = {
        total: tasks.length,
        hasNextPage: false,
        nextCursor: null
      };

      return {
        tasks,
        meta
      };
    } catch (error) {
      logger.error('Error getting project tasks:', error);
      throw error;
    }
  }

  /**
   * Get task by ID
   */
  async getTaskById(taskId) {
    try {
      const taskModel = new Task();
      const task = await taskModel.findById(taskId);
      if (!task) {
        throw new Error('Task not found');
      }
      return task;
    } catch (error) {
      logger.error('Error getting task by ID:', error);
      throw error;
    }
  }

  /**
   * Create new task
   */
  async createTask(taskData) {
    try {
      const taskModel = new Task();
      const task = await taskModel.create({
        id: require('crypto').randomUUID(),
        title: taskData.title,
        description: taskData.description,
        status: taskData.status || 'TODO',
        priority: taskData.priority || 'MEDIUM',
        projectId: taskData.projectId,
        creatorId: taskData.creatorId,
        dueDate: taskData.dueDate,
        createdAt: new Date(),
        updatedAt: new Date()
      });

      logger.info('Task created successfully', { taskId: task.id, projectId: taskData.projectId });
      return task;
    } catch (error) {
      logger.error('Error creating task:', error);
      throw error;
    }
  }

  /**
   * Update task
   */
  async updateTask(taskId, updateData) {
    try {
      const taskModel = new Task();
      const task = await taskModel.update(taskId, {
        ...updateData,
        updatedAt: new Date()
      });

      if (!task) {
        throw new Error('Task not found');
      }

      logger.info('Task updated successfully', { taskId });
      return task;
    } catch (error) {
      logger.error('Error updating task:', error);
      throw error;
    }
  }

  /**
   * Delete task
   */
  async deleteTask(taskId) {
    try {
      const taskModel = new Task();
      const result = await taskModel.delete(taskId);
      logger.info('Task deleted successfully', { taskId });
      return result;
    } catch (error) {
      logger.error('Error deleting task:', error);
      throw error;
    }
  }

  /**
   * Get task statistics
   */
  async getTaskStats(projectId) {
    try {
      const taskModel = new Task();
      const stats = await taskModel.getProjectTasks(projectId, {});
      
      const statusCounts = stats.reduce((acc, task) => {
        acc[task.status] = (acc[task.status] || 0) + 1;
        return acc;
      }, {});

      const priorityCounts = stats.reduce((acc, task) => {
        acc[task.priority] = (acc[task.priority] || 0) + 1;
        return acc;
      }, {});

      return {
        total: stats.length,
        byStatus: statusCounts,
        byPriority: priorityCounts
      };
    } catch (error) {
      logger.error('Error getting task stats:', error);
      throw error;
    }
  }

  /**
   * Update task status
   */
  async updateTaskStatus(taskId, status) {
    try {
      const taskModel = new Task();
      const task = await taskModel.update(taskId, {
        status,
        updatedAt: new Date()
      });

      if (!task) {
        throw new Error('Task not found');
      }

      logger.info('Task status updated successfully', { taskId, status });
      return task;
    } catch (error) {
      logger.error('Error updating task status:', error);
      throw error;
    }
  }

  /**
   * Add task assignee
   */
  async addTaskAssignee(taskId, userId) {
    try {
      // This would require a TaskAssignee model
      // For now, we'll just log it
      logger.info('Task assignee added', { taskId, userId });
      return { taskId, userId, assignedAt: new Date() };
    } catch (error) {
      logger.error('Error adding task assignee:', error);
      throw error;
    }
  }

  /**
   * Remove task assignee
   */
  async removeTaskAssignee(taskId, userId) {
    try {
      // This would require a TaskAssignee model
      // For now, we'll just log it
      logger.info('Task assignee removed', { taskId, userId });
      return true;
    } catch (error) {
      logger.error('Error removing task assignee:', error);
      throw error;
    }
  }

  /**
   * Add task comment
   */
  async addTaskComment(taskId, commentData) {
    try {
      // This would require a TaskComment model
      // For now, we'll just log it
      logger.info('Task comment added', { taskId, comment: commentData.content });
      return { taskId, ...commentData, createdAt: new Date() };
    } catch (error) {
      logger.error('Error adding task comment:', error);
      throw error;
    }
  }

  /**
   * Get task comments
   */
  async getTaskComments(taskId) {
    try {
      // This would require a TaskComment model
      // For now, return empty array
      return [];
    } catch (error) {
      logger.error('Error getting task comments:', error);
      throw error;
    }
  }

  /**
   * Add task worklog
   */
  async addTaskWorklog(taskId, worklogData) {
    try {
      // This would require a TaskWorklog model
      // For now, we'll just log it
      logger.info('Task worklog added', { taskId, worklog: worklogData.description });
      return { taskId, ...worklogData, createdAt: new Date() };
    } catch (error) {
      logger.error('Error adding task worklog:', error);
      throw error;
    }
  }

  /**
   * Get task worklogs
   */
  async getTaskWorklogs(taskId) {
    try {
      // This would require a TaskWorklog model
      // For now, return empty array
      return [];
    } catch (error) {
      logger.error('Error getting task worklogs:', error);
      throw error;
    }
  }
}

module.exports = new TaskService();
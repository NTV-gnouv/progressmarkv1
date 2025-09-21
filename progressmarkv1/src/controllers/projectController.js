const projectService = require('../services/projectService');
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');

class ProjectController {
  /**
   * Get user's projects
   */
  async getUserProjects(req, res) {
    try {
      const userId = req.user.id;
      const result = await projectService.getUserProjects(userId, req.query);

      return success.ok(res, result.projects, result.meta);
    } catch (err) {
      logger.error('Get user projects failed:', err);
      return error.internal(res, 'Failed to get projects');
    }
  }

  /**
   * Get group projects
   */
  async getGroupProjects(req, res) {
    try {
      const { gid } = req.params;
      const userId = req.user.id;
      const result = await projectService.getGroupProjects(gid, userId, req.query);

      return success.ok(res, result.projects, result.meta);
    } catch (err) {
      logger.error('Get group projects failed:', err);
      
      if (err.message === 'Access denied') {
        return error.forbidden(res, 'Access denied');
      }
      
      return error.internal(res, 'Failed to get projects');
    }
  }

  /**
   * Get project by ID
   */
  async getProjectById(req, res) {
    try {
      const { pid } = req.params;
      const userId = req.user.id;

      const project = await projectService.getProjectById(pid, userId);

      return success.ok(res, project);
    } catch (err) {
      logger.error('Get project failed:', err);
      
      if (err.message === 'Project not found') {
        return error.notFound(res, 'Project not found');
      }
      
      if (err.message === 'Access denied') {
        return error.forbidden(res, 'Access denied');
      }
      
      return error.internal(res, 'Failed to get project');
    }
  }

  /**
   * Create new project
   */
  async createProject(req, res) {
    try {
      const userId = req.user.id;
      const projectData = req.body;

      const project = await projectService.createProject(projectData, userId);

      logger.info('Project created successfully', { projectId: project.id, userId });

      return success.created(res, project);
    } catch (err) {
      logger.error('Create project failed:', err);
      
      if (err.message === 'Access denied - Admin role required') {
        return error.forbidden(res, 'Admin role required to create projects');
      }
      
      return error.internal(res, 'Failed to create project');
    }
  }

  /**
   * Update project
   */
  async updateProject(req, res) {
    try {
      const { pid } = req.params;
      const userId = req.user.id;
      const updateData = req.body;

      const project = await projectService.updateProject(pid, updateData, userId);

      logger.info('Project updated successfully', { projectId: pid, userId });

      return success.ok(res, project);
    } catch (err) {
      logger.error('Update project failed:', err);
      
      if (err.message === 'Access denied - PM role required') {
        return error.forbidden(res, 'PM role required to update projects');
      }
      
      if (err.message === 'Project not found') {
        return error.notFound(res, 'Project not found');
      }
      
      return error.internal(res, 'Failed to update project');
    }
  }

  /**
   * Delete project
   */
  async deleteProject(req, res) {
    try {
      const { pid } = req.params;
      const userId = req.user.id;

      await projectService.deleteProject(pid, userId);

      logger.info('Project deleted successfully', { projectId: pid, userId });

      return success.noContent(res);
    } catch (err) {
      logger.error('Delete project failed:', err);
      
      if (err.message === 'Access denied - PM role required') {
        return error.forbidden(res, 'PM role required to delete projects');
      }
      
      return error.internal(res, 'Failed to delete project');
    }
  }

  /**
   * Get project members
   */
  async getProjectMembers(req, res) {
    try {
      const { pid } = req.params;
      const userId = req.user.id;
      const result = await projectService.getProjectMembers(pid, userId);

      return success.ok(res, result.members, result.meta);
    } catch (err) {
      logger.error('Get project members failed:', err);
      return error.internal(res, 'Failed to get project members');
    }
  }

  /**
   * Add member to project
   */
  async addProjectMember(req, res) {
    try {
      const { pid } = req.params;
      const memberData = req.body;

      const member = await projectService.addProjectMember(pid, memberData, req.user.id);

      logger.info('Member added to project successfully', { projectId: pid, memberId: member.id });

      return success.created(res, member);
    } catch (err) {
      logger.error('Add project member failed:', err);
      
      if (err.message === 'Access denied - PM role required') {
        return error.forbidden(res, 'PM role required to add members');
      }
      
      return error.internal(res, 'Failed to add project member');
    }
  }

  /**
   * Update member role
   */
  async updateMemberRole(req, res) {
    try {
      const { pid, memberId } = req.params;
      const { role } = req.body;

      const member = await projectService.updateMemberRole(pid, memberId, role, req.user.id);

      logger.info('Member role updated successfully', { projectId: pid, memberId, role });

      return success.ok(res, member);
    } catch (err) {
      logger.error('Update member role failed:', err);
      
      if (err.message === 'Access denied - PM role required') {
        return error.forbidden(res, 'PM role required to update member role');
      }
      
      return error.internal(res, 'Failed to update member role');
    }
  }

  /**
   * Remove member from project
   */
  async removeProjectMember(req, res) {
    try {
      const { pid, memberId } = req.params;

      await projectService.removeProjectMember(pid, memberId, req.user.id);

      logger.info('Member removed from project successfully', { projectId: pid, memberId });

      return success.noContent(res);
    } catch (err) {
      logger.error('Remove project member failed:', err);
      
      if (err.message === 'Access denied - PM role required') {
        return error.forbidden(res, 'PM role required to remove members');
      }
      
      return error.internal(res, 'Failed to remove project member');
    }
  }
}

module.exports = new ProjectController();

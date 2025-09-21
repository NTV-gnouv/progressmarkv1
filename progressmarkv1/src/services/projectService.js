const { Project, ProjectMember, GroupMember } = require('../models');
const logger = require('../utils/logger');

class ProjectService {
  /**
   * Get user's projects (from all groups)
   */
  async getUserProjects(userId, query = {}) {
    try {
      // Get user's groups first
      const groupMemberModel = new GroupMember();
      const userGroups = await groupMemberModel.getUserGroups(userId);
      
      if (userGroups.length === 0) {
        return { projects: [], meta: { total: 0, hasNextPage: false, nextCursor: null } };
      }

      // Get projects from all user's groups
      const projectModel = new Project();
      const allProjects = [];
      
      for (const group of userGroups) {
        const groupProjects = await projectModel.getGroupProjects(group.id, query);
        allProjects.push(...groupProjects);
      }

      const meta = {
        total: allProjects.length,
        hasNextPage: false,
        nextCursor: null
      };

      return {
        projects: allProjects,
        meta
      };
    } catch (error) {
      logger.error('Error getting user projects:', error);
      throw error;
    }
  }

  /**
   * Get group projects
   */
  async getGroupProjects(groupId, userId, query = {}) {
    try {
      // Check if user is member of this group
      const groupMemberModel = new GroupMember();
      const membership = await groupMemberModel.findByUserAndGroup(userId, groupId);
      if (!membership) {
        throw new Error('Access denied');
      }

      const projectModel = new Project();
      const projects = await projectModel.getGroupProjects(groupId, query);
      
      const meta = {
        total: projects.length,
        hasNextPage: false,
        nextCursor: null
      };

      return {
        projects,
        meta
      };
    } catch (error) {
      logger.error('Error getting group projects:', error);
      throw error;
    }
  }

  /**
   * Get project by ID
   */
  async getProjectById(projectId, userId) {
    try {
      const projectModel = new Project();
      const project = await projectModel.findById(projectId);
      if (!project) {
        throw new Error('Project not found');
      }

      // Check if user has access to this project (through group membership)
      const groupMemberModel = new GroupMember();
      const membership = await groupMemberModel.findByUserAndGroup(userId, project.groupId);
      if (!membership) {
        throw new Error('Access denied');
      }

      return project;
    } catch (error) {
      logger.error('Error getting project by ID:', error);
      throw error;
    }
  }

  /**
   * Create new project
   */
  async createProject(projectData, creatorId) {
    try {
      // Check if user is member of the group
      const groupMemberModel = new GroupMember();
      const membership = await groupMemberModel.findByUserAndGroup(creatorId, projectData.groupId);
      if (!membership || !['ADMIN', 'OWNER'].includes(membership.role)) {
        throw new Error('Access denied - Admin role required');
      }

      const projectModel = new Project();
      const project = await projectModel.createProject({
        ...projectData,
        createdBy: creatorId
      });

      // Add creator as project member with PM role
      const projectMemberModel = new ProjectMember();
      await projectMemberModel.addMember(project.id, creatorId, 'PM');

      logger.info('Project created successfully', { projectId: project.id, creatorId });
      return project;
    } catch (error) {
      logger.error('Error creating project:', error);
      throw error;
    }
  }

  /**
   * Update project
   */
  async updateProject(projectId, updateData, userId) {
    try {
      // Check if user is project member with PM role
      const projectMemberModel = new ProjectMember();
      const membership = await projectMemberModel.findByUserAndProject(userId, projectId);
      if (!membership || !['PM', 'ADMIN'].includes(membership.role)) {
        throw new Error('Access denied - PM role required');
      }

      const projectModel = new Project();
      const project = await projectModel.update(projectId, {
        ...updateData,
        updatedAt: new Date()
      });

      if (!project) {
        throw new Error('Project not found');
      }

      logger.info('Project updated successfully', { projectId });
      return project;
    } catch (error) {
      logger.error('Error updating project:', error);
      throw error;
    }
  }

  /**
   * Delete project
   */
  async deleteProject(projectId, userId) {
    try {
      // Check if user is project member with PM role
      const projectMemberModel = new ProjectMember();
      const membership = await projectMemberModel.findByUserAndProject(userId, projectId);
      if (!membership || !['PM', 'ADMIN'].includes(membership.role)) {
        throw new Error('Access denied - PM role required');
      }

      const projectModel = new Project();
      const result = await projectModel.delete(projectId);
      logger.info('Project deleted successfully', { projectId });
      return result;
    } catch (error) {
      logger.error('Error deleting project:', error);
      throw error;
    }
  }

  /**
   * Get project members
   */
  async getProjectMembers(projectId, userId) {
    try {
      // Check if user has access to this project
      const project = await this.getProjectById(projectId, userId);
      
      const projectMemberModel = new ProjectMember();
      const members = await projectMemberModel.getProjectMembers(projectId);
      
      const meta = {
        total: members.length,
        hasNextPage: false,
        nextCursor: null
      };

      return {
        members,
        meta
      };
    } catch (error) {
      logger.error('Error getting project members:', error);
      throw error;
    }
  }

  /**
   * Add member to project
   */
  async addProjectMember(projectId, memberData, adminId) {
    try {
      // Check if admin has PM role in this project
      const projectMemberModel = new ProjectMember();
      const adminMembership = await projectMemberModel.findByUserAndProject(adminId, projectId);
      if (!adminMembership || !['PM', 'ADMIN'].includes(adminMembership.role)) {
        throw new Error('Access denied - PM role required');
      }

      const membership = await projectMemberModel.addMember(projectId, memberData.userId, memberData.role);
      logger.info('Member added to project', { projectId, userId: memberData.userId, role: memberData.role });
      return membership;
    } catch (error) {
      logger.error('Error adding project member:', error);
      throw error;
    }
  }

  /**
   * Update member role
   */
  async updateMemberRole(projectId, memberId, role, adminId) {
    try {
      // Check if admin has PM role in this project
      const projectMemberModel = new ProjectMember();
      const adminMembership = await projectMemberModel.findByUserAndProject(adminId, projectId);
      if (!adminMembership || !['PM', 'ADMIN'].includes(adminMembership.role)) {
        throw new Error('Access denied - PM role required');
      }

      const membership = await projectMemberModel.findById(memberId);
      if (!membership || membership.projectId !== projectId) {
        throw new Error('Member not found');
      }

      const updatedMembership = await projectMemberModel.update(memberId, { role });
      logger.info('Member role updated', { projectId, memberId, role });
      return updatedMembership;
    } catch (error) {
      logger.error('Error updating member role:', error);
      throw error;
    }
  }

  /**
   * Remove member from project
   */
  async removeProjectMember(projectId, memberId, adminId) {
    try {
      // Check if admin has PM role in this project
      const projectMemberModel = new ProjectMember();
      const adminMembership = await projectMemberModel.findByUserAndProject(adminId, projectId);
      if (!adminMembership || !['PM', 'ADMIN'].includes(adminMembership.role)) {
        throw new Error('Access denied - PM role required');
      }

      const membership = await projectMemberModel.findById(memberId);
      if (!membership || membership.projectId !== projectId) {
        throw new Error('Member not found');
      }

      await projectMemberModel.delete(memberId);
      logger.info('Member removed from project', { projectId, memberId });
      return true;
    } catch (error) {
      logger.error('Error removing project member:', error);
      throw error;
    }
  }
}

module.exports = new ProjectService();

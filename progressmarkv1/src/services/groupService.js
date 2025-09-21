const { Group, GroupMember } = require('../models');
const logger = require('../utils/logger');

class GroupService {
  /**
   * Get user's groups
   */
  async getUserGroups(userId, query = {}) {
    try {
      const groupMemberModel = new GroupMember();
      const groups = await groupMemberModel.getUserGroups(userId);
      
      // Transform groups to include required fields for frontend
      const transformedGroups = groups.map(group => ({
        id: group.id,
        name: group.name,
        description: group.description || 'No description available',
        memberCount: group.memberCount || 1, // Default to 1 for now
        createdAt: group.createdAt,
        updatedAt: group.updatedAt,
        color: group.color,
        role: group.role
      }));
      
      const meta = {
        total: transformedGroups.length,
        hasNextPage: false,
        nextCursor: null
      };

      return {
        groups: transformedGroups,
        meta
      };
    } catch (error) {
      logger.error('Error getting user groups:', error);
      throw error;
    }
  }

  /**
   * Get group by ID
   */
  async getGroupById(groupId, userId) {
    try {
      const groupModel = new Group();
      const group = await groupModel.findById(groupId);
      if (!group) {
        throw new Error('Group not found');
      }

      // Check if user is member of this group
      const groupMemberModel = new GroupMember();
      const membership = await groupMemberModel.findByUserAndGroup(userId, groupId);
      if (!membership) {
        throw new Error('Access denied');
      }

      return group;
    } catch (error) {
      logger.error('Error getting group by ID:', error);
      throw error;
    }
  }

  /**
   * Create new group
   */
  async createGroup(groupData, creatorId) {
    try {
      const groupModel = new Group();
      const group = await groupModel.createGroup({
        name: groupData.name,
        slug: groupData.slug || groupData.name.toLowerCase().replace(/\s+/g, '-'),
        color: groupData.color,
        createdBy: creatorId
      });

      // Add creator as admin
      const groupMemberModel = new GroupMember();
      await groupMemberModel.addMember(group.id, creatorId, 'ADMIN');

      logger.info('Group created successfully', { groupId: group.id, creatorId });
      return group;
    } catch (error) {
      logger.error('Error creating group:', error);
      throw error;
    }
  }

  /**
   * Update group
   */
  async updateGroup(groupId, updateData, userId) {
    try {
      // Check if user is admin of this group
      const groupMemberModel = new GroupMember();
      const membership = await groupMemberModel.findByUserAndGroup(userId, groupId);
      if (!membership || membership.role !== 'ADMIN') {
        throw new Error('Access denied');
      }

      const groupModel = new Group();
      const group = await groupModel.update(groupId, {
        ...updateData,
        updatedAt: new Date()
      });

      if (!group) {
        throw new Error('Group not found');
      }

      logger.info('Group updated successfully', { groupId });
      return group;
    } catch (error) {
      logger.error('Error updating group:', error);
      throw error;
    }
  }

  /**
   * Delete group
   */
  async deleteGroup(groupId, userId) {
    try {
      // Check if user is admin of this group
      const groupMemberModel = new GroupMember();
      const membership = await groupMemberModel.findByUserAndGroup(userId, groupId);
      if (!membership || membership.role !== 'ADMIN') {
        throw new Error('Access denied');
      }

      const groupModel = new Group();
      const result = await groupModel.delete(groupId);
      logger.info('Group deleted successfully', { groupId });
      return result;
    } catch (error) {
      logger.error('Error deleting group:', error);
      throw error;
    }
  }

  /**
   * Add member to group
   */
  async addMember(groupId, userId, role = 'MEMBER', adminId) {
    try {
      // Check if admin has permission
      const groupMemberModel = new GroupMember();
      const adminMembership = await groupMemberModel.findByUserAndGroup(adminId, groupId);
      if (!adminMembership || adminMembership.role !== 'ADMIN') {
        throw new Error('Access denied');
      }

      const membership = await groupMemberModel.addMember(groupId, userId, role);
      logger.info('Member added to group', { groupId, userId, role });
      return membership;
    } catch (error) {
      logger.error('Error adding member to group:', error);
      throw error;
    }
  }

  /**
   * Remove member from group
   */
  async removeMember(groupId, userId, adminId) {
    try {
      // Check if admin has permission
      const groupMemberModel = new GroupMember();
      const adminMembership = await groupMemberModel.findByUserAndGroup(adminId, groupId);
      if (!adminMembership || adminMembership.role !== 'ADMIN') {
        throw new Error('Access denied');
      }

      const membership = await groupMemberModel.findByUserAndGroup(userId, groupId);
      if (!membership) {
        throw new Error('Member not found');
      }

      await groupMemberModel.delete(membership.id);
      logger.info('Member removed from group', { groupId, userId });
      return true;
    } catch (error) {
      logger.error('Error removing member from group:', error);
      throw error;
    }
  }

  /**
   * Get group members
   */
  async getGroupMembers(groupId, query = {}) {
    try {
      const groupMemberModel = new GroupMember();
      const members = await groupMemberModel.findAll({ groupId });
      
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
      logger.error('Error getting group members:', error);
      throw error;
    }
  }

  /**
   * Add member to group (alias for addMember)
   */
  async addGroupMember(groupId, memberData, adminId) {
    return this.addMember(groupId, memberData.userId, memberData.role, adminId);
  }

  /**
   * Update member role
   */
  async updateMemberRole(groupId, memberId, role, adminId) {
    try {
      // Check if admin has permission
      const groupMemberModel = new GroupMember();
      const adminMembership = await groupMemberModel.findByUserAndGroup(adminId, groupId);
      if (!adminMembership || adminMembership.role !== 'ADMIN') {
        throw new Error('Access denied');
      }

      const membership = await groupMemberModel.findById(memberId);
      if (!membership || membership.groupId !== groupId) {
        throw new Error('Member not found');
      }

      const updatedMembership = await groupMemberModel.update(memberId, { role });
      logger.info('Member role updated', { groupId, memberId, role });
      return updatedMembership;
    } catch (error) {
      logger.error('Error updating member role:', error);
      throw error;
    }
  }

  /**
   * Remove member from group (alias for removeMember)
   */
  async removeGroupMember(groupId, memberId, adminId) {
    try {
      // Check if admin has permission
      const groupMemberModel = new GroupMember();
      const adminMembership = await groupMemberModel.findByUserAndGroup(adminId, groupId);
      if (!adminMembership || adminMembership.role !== 'ADMIN') {
        throw new Error('Access denied');
      }

      const membership = await groupMemberModel.findById(memberId);
      if (!membership || membership.groupId !== groupId) {
        throw new Error('Member not found');
      }

      await groupMemberModel.delete(memberId);
      logger.info('Member removed from group', { groupId, memberId });
      return true;
    } catch (error) {
      logger.error('Error removing group member:', error);
      throw error;
    }
  }
}

module.exports = new GroupService();
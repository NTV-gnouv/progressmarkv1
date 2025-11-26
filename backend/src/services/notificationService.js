const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class NotificationService {
  async createNotification(data) {
    const { userId, type, title, message, extraData } = data;

    const notification = await prisma.notification.create({
      data: {
        userId: BigInt(userId),
        type,
        title,
        message,
        data: extraData || null,
      },
    });

    return this.formatNotification(notification);
  }

  async getUserNotifications(userId, options = {}) {
    const { unreadOnly = false, limit = 50, offset = 0 } = options;

    const where = {
      userId: BigInt(userId),
    };

    if (unreadOnly) {
      where.isRead = false;
    }

    const [notifications, totalCount, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.notification.count({ where }),
      prisma.notification.count({
        where: {
          userId: BigInt(userId),
          isRead: false,
        },
      }),
    ]);

    return {
      notifications: notifications.map(n => this.formatNotification(n)),
      totalCount,
      unreadCount,
      hasMore: offset + limit < totalCount,
    };
  }

  async markAsRead(userId, notificationId) {
    const notification = await prisma.notification.findFirst({
      where: {
        id: BigInt(notificationId),
        userId: BigInt(userId),
      },
    });

    if (!notification) {
      throw new Error('Notification not found');
    }

    const updated = await prisma.notification.update({
      where: { id: BigInt(notificationId) },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    return this.formatNotification(updated);
  }

  async markAllAsRead(userId) {
    await prisma.notification.updateMany({
      where: {
        userId: BigInt(userId),
        isRead: false,
      },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    return { message: 'All notifications marked as read' };
  }

  async deleteNotification(userId, notificationId) {
    const notification = await prisma.notification.findFirst({
      where: {
        id: BigInt(notificationId),
        userId: BigInt(userId),
      },
    });

    if (!notification) {
      throw new Error('Notification not found');
    }

    await prisma.notification.delete({
      where: { id: BigInt(notificationId) },
    });

    return { message: 'Notification deleted' };
  }

  async getUnreadCount(userId) {
    const count = await prisma.notification.count({
      where: {
        userId: BigInt(userId),
        isRead: false,
      },
    });

    return { unreadCount: count };
  }

  // Helper method to create team invitation notification
  async createTeamInvitationNotification(userId, teamId, teamName, invitedBy, invitationId = null) {
    return this.createNotification({
      userId,
      type: 'team_invitation',
      title: 'Team Invitation',
      message: `${invitedBy} invited you to join "${teamName}"`,
      extraData: {
        teamId,
        teamName,
        invitedBy,
        ...(invitationId && { invitationId }),
      },
    });
  }

  // Helper method to create task assigned notification
  async createTaskAssignedNotification(userId, taskId, taskName, assignedBy) {
    return this.createNotification({
      userId,
      type: 'task_assigned',
      title: 'New Task Assigned',
      message: `${assignedBy} assigned you to "${taskName}"`,
      extraData: {
        taskId,
        taskName,
        assignedBy,
      },
    });
  }

  formatNotification(notification) {
    return {
      id: Number(notification.id),
      userId: Number(notification.userId),
      type: notification.type,
      title: notification.title,
      message: notification.message,
      data: notification.data,
      isRead: notification.isRead,
      createdAt: notification.createdAt,
      readAt: notification.readAt,
    };
  }
}

module.exports = new NotificationService();

const prisma = require('../config/database');
const aiService = require('./aiService');
const { aiScoringQueue } = require('../config/queue');

class TaskService {
  async getAllTasks(userId, filters = {}) {
    const { status, priority, projectId, teamId, assignee, q, page = 1, limit = 50, sort = 'createdAt:desc' } = filters;
    
    // Build where clause
    const where = {};
    
    // Filter by projects/teams user has access to
    const userTeams = await prisma.teamMember.findMany({
      where: {
        userId: BigInt(userId),
        status: 'active',
      },
      select: {
        teamId: true,
      },
    });
    
    const teamIds = userTeams.map(tm => tm.teamId);
    
    if (teamIds.length > 0) {
      where.teamId = { in: teamIds };
    } else {
      // User not in any team, return empty
      return {
        tasks: [],
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: 0,
          totalPages: 0,
        },
      };
    }
    
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (projectId) where.projectId = BigInt(projectId);
    if (teamId) where.teamId = BigInt(teamId);
    if (assignee) {
      where.assignees = {
        some: { userId: BigInt(assignee) },
      };
    }
    if (q) {
      where.OR = [
        { title: { contains: q } },
        { description: { contains: q } },
      ];
    }

    // Parse sort
    const [sortField, sortOrder] = sort.split(':');
    const orderBy = { [sortField]: sortOrder || 'desc' };

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    // Get tasks
    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        include: {
          project: {
            select: {
              id: true,
              name: true,
            },
          },
          team: {
            select: {
              id: true,
              name: true,
            },
          },
          assignees: {
            include: {
              user: {
                select: {
                  id: true,
                  fullName: true,
                  email: true,
                },
              },
            },
          },
        },
        orderBy,
        skip,
        take,
      }),
      prisma.task.count({ where }),
    ]);

    return {
      tasks: tasks.map(task => this.formatTask(task)),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    };
  }

  async createTask(userId, teamId, data) {
    const team = await prisma.team.findUnique({
      where: { id: BigInt(teamId) },
      include: { project: true },
    });

    if (!team) {
      throw new Error('Team not found');
    }

    // Check if user is a team member
    const member = await prisma.teamMember.findFirst({
      where: {
        teamId: BigInt(teamId),
        userId: BigInt(userId),
        status: 'active',
      },
    });

    if (!member) {
      throw new Error('You are not a member of this team');
    }

    // Create task
    const task = await prisma.task.create({
      data: {
        projectId: team.projectId,
        teamId: BigInt(teamId),
        title: data.title,
        description: data.description,
        priority: data.priority || 'medium',
        dueAt: data.dueAt ? new Date(data.dueAt) : null,
        createdBy: BigInt(userId),
        updatedBy: BigInt(userId),
        assignees: data.assignees ? {
          create: data.assignees.map(assigneeId => ({
            userId: BigInt(assigneeId),
          })),
        } : undefined,
      },
      include: {
        assignees: {
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                email: true,
              },
            },
          },
        },
      },
    });

    // Log activity
    await this.logActivity(task.id, userId, 'created', null, null, null);

    return this.formatTask(task);
  }

  async getTasks(userId, teamId, filters = {}) {
    const { status, priority, assignee, q, page = 1, limit = 50, sort = 'createdAt:desc' } = filters;
    
    // Verify team access
    const member = await prisma.teamMember.findFirst({
      where: {
        teamId: BigInt(teamId),
        userId: BigInt(userId),
        status: 'active',
      },
    });

    if (!member) {
      throw new Error('You are not a member of this team');
    }

    const where = {
      teamId: BigInt(teamId),
    };

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (assignee) {
      where.assignees = {
        some: {
          userId: BigInt(assignee),
        },
      };
    }
    if (q) {
      where.OR = [
        { title: { contains: q } },
        { description: { contains: q } },
      ];
    }

    const [sortField, sortOrder] = sort.split(':');
    const offset = (page - 1) * limit;

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        skip: offset,
        take: limit,
        include: {
          assignees: {
            include: {
              user: {
                select: {
                  id: true,
                  fullName: true,
                  email: true,
                },
              },
            },
          },
        },
        orderBy: { [sortField]: sortOrder },
      }),
      prisma.task.count({ where }),
    ]);

    return {
      tasks: tasks.map(t => this.formatTask(t)),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getTaskById(userId, taskId) {
    const task = await prisma.task.findUnique({
      where: { id: BigInt(taskId) },
      include: {
        team: {
          include: {
            project: true,
          },
        },
        assignees: {
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                email: true,
              },
            },
          },
        },
        creator: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        updater: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    });

    if (!task) {
      throw new Error('Task not found');
    }

    // Check access
    const member = await prisma.teamMember.findFirst({
      where: {
        teamId: task.teamId,
        userId: BigInt(userId),
        status: 'active',
      },
    });

    if (!member) {
      throw new Error('Access denied');
    }

    return this.formatTask(task);
  }

  async updateTask(userId, taskId, data) {
    const task = await prisma.task.findUnique({
      where: { id: BigInt(taskId) },
      include: { team: true, assignees: true },
    });

    if (!task) {
      throw new Error('Task not found');
    }

    // Determine user's role and access
    // Check if user has ANY role in ANY team of this project
    const projectMembership = await prisma.teamMember.findFirst({
      where: {
        userId: BigInt(userId),
        status: 'active',
        team: { projectId: task.projectId },
      },
    });

    if (!projectMembership) {
      throw new Error('Access denied: You are not a member of this project');
    }

    // Role-based permissions
    const isAdmin = projectMembership.role === 'admin';
    const isReviewer = projectMembership.role === 'reviewer';
    const isMember = projectMembership.role === 'member';
    const isAssigned = task.assignees?.some(a => a.userId === BigInt(userId));

    const updateData = {
      updatedBy: BigInt(userId),
    };

    // Track changes for activity log
    const changes = [];

    /**
     * Permission Matrix:
     * 
     * ADMIN (admin role):
     *   - Can update: title, description, status, priority, dueAt, assignees
     *   - Can update: resultText, leaderScore, leaderFeedback (all fields)
     * 
     * REVIEWER (reviewer role):
     *   - Can update: status, leaderScore, leaderFeedback (leader review fields only)
     *   - Cannot update: title, description, priority, dueAt, resultText, assignees
     * 
     * MEMBER (member role + assigned to task):
     *   - Can update: resultText only
     *   - Cannot update: any other fields
     * 
     * MEMBER (member role + NOT assigned):
     *   - Cannot update anything
     */

    // Admin can update title, description, priority, dueAt
    if (isAdmin && data.title !== undefined && data.title !== task.title) {
      updateData.title = data.title;
      changes.push({ field: 'title', oldValue: task.title, newValue: data.title });
    }

    if (isAdmin && data.description !== undefined && data.description !== task.description) {
      updateData.description = data.description;
      changes.push({ field: 'description', oldValue: task.description, newValue: data.description });
    }

    if (isAdmin && data.priority !== undefined && data.priority !== task.priority) {
      updateData.priority = data.priority;
      changes.push({ field: 'priority', oldValue: task.priority, newValue: data.priority });
    }

    if (isAdmin && data.dueAt !== undefined) {
      const newDueAt = data.dueAt ? new Date(data.dueAt) : null;
      updateData.dueAt = newDueAt;
      changes.push({ field: 'dueAt', oldValue: task.dueAt?.toISOString(), newValue: newDueAt?.toISOString() });
    }

    // Status: reviewer or admin can update
    if (data.status !== undefined && data.status !== task.status && (isAdmin || isReviewer)) {
      updateData.status = data.status;
      changes.push({ field: 'status', oldValue: task.status, newValue: data.status });
    }

    // Result text: only assigned members or admin
    if (data.resultText !== undefined && data.resultText !== task.resultText) {
      if (isAdmin || (isMember && isAssigned)) {
        updateData.resultText = data.resultText;
        changes.push({ field: 'resultText', oldValue: task.resultText, newValue: data.resultText });
      }
    }

    // Leader review (leaderScore, leaderFeedback): reviewer or admin
    if (data.leaderScore !== undefined && (isAdmin || isReviewer)) {
      updateData.leaderScore = data.leaderScore;
      changes.push({ field: 'leaderScore', oldValue: task.leaderScore, newValue: data.leaderScore });
    }

    if (data.leaderFeedback !== undefined && data.leaderFeedback !== task.leaderFeedback && (isAdmin || isReviewer)) {
      updateData.leaderFeedback = data.leaderFeedback;
      changes.push({ field: 'leaderFeedback', oldValue: task.leaderFeedback, newValue: data.leaderFeedback });
    }

    // Update task
    const updatedTask = await prisma.task.update({
      where: { id: BigInt(taskId) },
      data: updateData,
      include: {
        assignees: {
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                email: true,
              },
            },
          },
        },
      },
    });

    // Log changes
    for (const change of changes) {
      await this.logActivity(taskId, userId, 'updated', change.field, change.oldValue, change.newValue);
    }

    // Trigger AI scoring if status changed to review/done or result updated
    if (data.status && ['review', 'done'].includes(data.status) || data.resultText !== undefined) {
      await this.triggerAIScoring(taskId);
    }

    return this.formatTask(updatedTask);
  }

  async deleteTask(userId, taskId) {
    const task = await prisma.task.findUnique({
      where: { id: BigInt(taskId) },
    });

    if (!task) {
      throw new Error('Task not found');
    }

    // Check permissions - only admin or task creator
    const member = await prisma.teamMember.findFirst({
      where: {
        userId: BigInt(userId),
        status: 'active',
        team: { projectId: task.projectId },
      },
    });

    if (!member || (member.role !== 'admin' && task.createdBy !== BigInt(userId))) {
      throw new Error('Insufficient permissions: Only admin or task creator can delete tasks');
    }

    await prisma.task.delete({
      where: { id: BigInt(taskId) },
    });

    return { message: 'Task deleted successfully' };
  }

  async addAssignee(userId, taskId, assigneeUserId) {
    const task = await prisma.task.findUnique({
      where: { id: BigInt(taskId) },
    });

    if (!task) {
      throw new Error('Task not found');
    }

    // Check if assignee is a team member
    const assigneeMember = await prisma.teamMember.findFirst({
      where: {
        teamId: task.teamId,
        userId: BigInt(assigneeUserId),
        status: 'active',
      },
    });

    if (!assigneeMember) {
      throw new Error('User is not a member of this team');
    }

    // Check if already assigned
    const existing = await prisma.taskAssignee.findUnique({
      where: {
        taskId_userId: {
          taskId: BigInt(taskId),
          userId: BigInt(assigneeUserId),
        },
      },
    });

    if (existing) {
      throw new Error('User is already assigned to this task');
    }

    await prisma.taskAssignee.create({
      data: {
        taskId: BigInt(taskId),
        userId: BigInt(assigneeUserId),
      },
    });

    await this.logActivity(taskId, userId, 'assigned', 'assignee', null, assigneeUserId.toString());

    return { message: 'Assignee added successfully' };
  }

  async removeAssignee(userId, taskId, assigneeUserId) {
    const task = await prisma.task.findUnique({
      where: { id: BigInt(taskId) },
    });

    if (!task) {
      throw new Error('Task not found');
    }

    await prisma.taskAssignee.deleteMany({
      where: {
        taskId: BigInt(taskId),
        userId: BigInt(assigneeUserId),
      },
    });

    await this.logActivity(taskId, userId, 'unassigned', 'assignee', assigneeUserId.toString(), null);

    return { message: 'Assignee removed successfully' };
  }

  async addLeaderReview(userId, taskId, { leaderScore, leaderFeedback }) {
    const task = await prisma.task.findUnique({
      where: { id: BigInt(taskId) },
    });

    if (!task) {
      throw new Error('Task not found');
    }

    // Check if user is manager or reviewer
    const member = await prisma.teamMember.findFirst({
      where: {
        teamId: task.teamId,
        userId: BigInt(userId),
        status: 'active',
      },
    });

    if (!member || !['admin', 'reviewer'].includes(member.role)) {
      throw new Error('Only admin and reviewers can add leader reviews');
    }

    const updatedTask = await prisma.task.update({
      where: { id: BigInt(taskId) },
      data: {
        leaderScore,
        leaderFeedback,
        updatedBy: BigInt(userId),
      },
      include: {
        assignees: {
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                email: true,
              },
            },
          },
        },
      },
    });

    await this.logActivity(taskId, userId, 'reviewed', 'leaderScore', task.leaderScore?.toString(), leaderScore.toString());

    return this.formatTask(updatedTask);
  }

  async addReviewerReview(userId, taskId, { mentorScore, mentorFeedback }) {
    const task = await prisma.task.findUnique({
      where: { id: BigInt(taskId) },
    });

    if (!task) {
      throw new Error('Task not found');
    }

    // Check permissions: reviewer in any team of the same project OR manager of this task's team
    const managerMember = await prisma.teamMember.findFirst({
      where: {
        teamId: task.teamId,
        userId: BigInt(userId),
        status: 'active',
        role: 'admin',
      },
    });

    const projectReviewer = await prisma.teamMember.findFirst({
      where: {
        userId: BigInt(userId),
        status: 'active',
        role: 'reviewer',
        team: { projectId: task.projectId },
      },
    });

    if (!managerMember && !projectReviewer) {
      throw new Error('Only reviewers or managers can add review');
    }

    const updatedTask = await prisma.task.update({
      where: { id: BigInt(taskId) },
      data: {
        mentorScore: mentorScore ?? undefined,
        mentorFeedback: mentorFeedback ?? undefined,
        updatedBy: BigInt(userId),
      },
      include: {
        assignees: {
          include: {
            user: {
              select: { id: true, fullName: true, email: true },
            },
          },
        },
      },
    });

    await this.logActivity(taskId, userId, 'reviewed', 'mentorFeedback', null, mentorFeedback ?? '');

    return this.formatTask(updatedTask);
  }

  async triggerAIScoring(taskId) {
    try {
      await aiScoringQueue.add('score-task', { taskId: taskId.toString() });
    } catch (error) {
      console.error('Failed to queue AI scoring:', error);
    }
  }

  async computeAIScore(taskId) {
    const task = await prisma.task.findUnique({
      where: { id: BigInt(taskId) },
      include: {
        team: {
          include: {
            project: true,
          },
        },
      },
    });

    if (!task) {
      throw new Error('Task not found');
    }

    try {
      const aiResult = await aiService.scoreTask(task, {
        projectName: task.team.project.name,
        teamName: task.team.name,
      });

      await prisma.task.update({
        where: { id: BigInt(taskId) },
        data: {
          aiScore: aiResult.score,
          aiReason: aiResult.reason,
        },
      });

      return aiResult;
    } catch (error) {
      console.error('AI scoring error:', error);
      throw error;
    }
  }

  async getTaskActivity(taskId) {
    const activities = await prisma.taskActivity.findMany({
      where: { taskId: BigInt(taskId) },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return activities.map(activity => ({
      id: Number(activity.id),
      action: activity.action,
      field: activity.field,
      oldValue: activity.oldValue,
      newValue: activity.newValue,
      user: {
        ...activity.user,
        id: Number(activity.user.id),
      },
      createdAt: activity.createdAt,
    }));
  }

  async logActivity(taskId, userId, action, field, oldValue, newValue) {
    await prisma.taskActivity.create({
      data: {
        taskId: BigInt(taskId),
        userId: BigInt(userId),
        action,
        field,
        oldValue,
        newValue,
      },
    });
  }

  formatTask(task) {
    return {
      id: Number(task.id),
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      dueAt: task.dueAt,
      resultText: task.resultText,
      leaderScore: task.leaderScore,
      leaderFeedback: task.leaderFeedback,
      mentorScore: task.mentorScore ?? null,
      mentorFeedback: task.mentorFeedback ?? null,
      aiScore: task.aiScore ? Number(task.aiScore) : null,
      aiReason: task.aiReason,
      assignees: task.assignees ? task.assignees.map(a => ({
        id: Number(a.user.id),
        fullName: a.user.fullName,
        email: a.user.email,
      })) : undefined,
      team: task.team ? {
        id: Number(task.team.id),
        name: task.team.name,
      } : undefined,
      creator: task.creator ? {
        id: Number(task.creator.id),
        fullName: task.creator.fullName,
        email: task.creator.email,
      } : undefined,
      updater: task.updater ? {
        id: Number(task.updater.id),
        fullName: task.updater.fullName,
        email: task.updater.email,
      } : undefined,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
    };
  }
}

module.exports = new TaskService();

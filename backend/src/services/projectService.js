const prisma = require('../config/database');

class ProjectService {
  async createProject(userId, { name, description, startDate, endDate, teamId, documents }) {
    const project = await prisma.project.create({
      data: {
        ownerId: BigInt(userId),
        name,
        description,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        documents: documents ? {
          create: documents.map(doc => ({
            title: doc.title,
            url: doc.url,
          })),
        } : undefined,
      },
      include: {
        owner: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        documents: true,
        _count: {
          select: {
            teams: true,
            tasks: true,
          },
        },
      },
    });

    // If teamId is provided, link the team to this project
    if (teamId) {
      await prisma.team.update({
        where: { id: BigInt(teamId) },
        data: { projectId: project.id },
      });
    }

    return this.formatProject(project);
  }

  async getProjects(userId, { scope = 'mine', search, page = 1, limit = 20 }) {
    const offset = (page - 1) * limit;
    const where = {};

    if (scope === 'mine') {
      where.ownerId = BigInt(userId);
    } else if (scope === 'member') {
      where.teams = {
        some: {
          members: {
            some: {
              userId: BigInt(userId),
              status: 'active',
            },
          },
        },
      };
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
      ];
    }

    const [projects, total] = await Promise.all([
      prisma.project.findMany({
        where,
        skip: offset,
        take: limit,
        include: {
          owner: {
            select: {
              id: true,
              fullName: true,
              email: true,
            },
          },
          _count: {
            select: {
              teams: true,
              tasks: true,
              documents: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.project.count({ where }),
    ]);

    return {
      projects: projects.map(p => this.formatProject(p)),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getProjectById(userId, projectId) {
    const project = await prisma.project.findUnique({
      where: { id: BigInt(projectId) },
      include: {
        owner: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        documents: {
          orderBy: { createdAt: 'desc' },
        },
        teams: {
          include: {
            manager: {
              select: {
                id: true,
                fullName: true,
                email: true,
              },
            },
            _count: {
              select: {
                members: true,
                tasks: true,
              },
            },
          },
        },
        _count: {
          select: {
            tasks: true,
          },
        },
      },
    });

    if (!project) {
      throw new Error('Project not found');
    }

    // Check if user has access
    const isOwner = project.ownerId === BigInt(userId);
    const isMember = project.teams.some(team => 
      team.members?.some(m => m.userId === BigInt(userId) && m.status === 'active')
    );

    // For now, allow anyone to view (you can restrict this based on requirements)
    // if (!isOwner && !isMember) {
    //   throw new Error('Access denied');
    // }

    return this.formatProject(project);
  }

  async updateProject(userId, projectId, data) {
    const project = await prisma.project.findUnique({
      where: { id: BigInt(projectId) },
    });

    if (!project) {
      throw new Error('Project not found');
    }

    if (project.ownerId !== BigInt(userId)) {
      throw new Error('Only project owner can update project');
    }

    const updateData = {};
    if (data.name) updateData.name = data.name;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.startDate !== undefined) updateData.startDate = data.startDate ? new Date(data.startDate) : null;
    if (data.endDate !== undefined) updateData.endDate = data.endDate ? new Date(data.endDate) : null;

    const updatedProject = await prisma.project.update({
      where: { id: BigInt(projectId) },
      data: updateData,
      include: {
        owner: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        documents: true,
        _count: {
          select: {
            teams: true,
            tasks: true,
          },
        },
      },
    });

    return this.formatProject(updatedProject);
  }

  async deleteProject(userId, projectId) {
    const project = await prisma.project.findUnique({
      where: { id: BigInt(projectId) },
    });

    if (!project) {
      throw new Error('Project not found');
    }

    if (project.ownerId !== BigInt(userId)) {
      throw new Error('Only project owner can delete project');
    }

    await prisma.project.delete({
      where: { id: BigInt(projectId) },
    });

    return { message: 'Project deleted successfully' };
  }

  async addDocument(userId, projectId, { title, url }) {
    const project = await prisma.project.findUnique({
      where: { id: BigInt(projectId) },
    });

    if (!project) {
      throw new Error('Project not found');
    }

    if (project.ownerId !== BigInt(userId)) {
      // Check if user is a team manager
      const isManager = await prisma.teamMember.findFirst({
        where: {
          team: {
            projectId: BigInt(projectId),
          },
          userId: BigInt(userId),
          role: 'admin',
          status: 'active',
        },
      });

      if (!isManager) {
        throw new Error('Insufficient permissions');
      }
    }

    const document = await prisma.projectDocument.create({
      data: {
        projectId: BigInt(projectId),
        title,
        url,
      },
    });

    return {
      id: Number(document.id),
      title: document.title,
      url: document.url,
      createdAt: document.createdAt,
    };
  }

  async deleteDocument(userId, projectId, documentId) {
    const project = await prisma.project.findUnique({
      where: { id: BigInt(projectId) },
    });

    if (!project) {
      throw new Error('Project not found');
    }

    if (project.ownerId !== BigInt(userId)) {
      const isManager = await prisma.teamMember.findFirst({
        where: {
          team: {
            projectId: BigInt(projectId),
          },
          userId: BigInt(userId),
          role: 'admin',
          status: 'active',
        },
      });

      if (!isManager) {
        throw new Error('Insufficient permissions');
      }
    }

    await prisma.projectDocument.delete({
      where: { id: BigInt(documentId) },
    });

    return { message: 'Document deleted successfully' };
  }

  async getProjectMembers(userId, projectId) {
    const project = await prisma.project.findUnique({
      where: { id: BigInt(projectId) },
      include: {
        teams: {
          include: {
            members: {
              where: {
                status: 'active',
              },
              include: {
                user: {
                  select: {
                    id: true,
                    fullName: true,
                    email: true,
                    phone: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!project) {
      throw new Error('Project not found');
    }

    // Collect unique members from all teams
    const memberMap = new Map();
    
    project.teams.forEach(team => {
      team.members.forEach(member => {
        const userId = Number(member.user.id);
        if (!memberMap.has(userId)) {
          memberMap.set(userId, {
            id: userId,
            fullName: member.user.fullName,
            email: member.user.email,
            phone: member.user.phone,
            teams: [],
          });
        }
        memberMap.get(userId).teams.push({
          id: Number(team.id),
          name: team.name,
          role: member.role, // Include role for each team
        });
      });
    });

    // Get task statistics for each member
    const members = Array.from(memberMap.values());
    
    for (const member of members) {
      const taskStats = await prisma.taskAssignee.findMany({
        where: {
          userId: BigInt(member.id),
          task: {
            projectId: BigInt(projectId),
          },
        },
        include: {
          task: {
            select: {
              status: true,
            },
          },
        },
      });

      member.tasksTotal = taskStats.length;
      member.tasksInProgress = taskStats.filter(a => a.task.status === 'in_progress').length;
      member.tasksCompleted = taskStats.filter(a => a.task.status === 'done').length;
    }

    return {
      members,
      total: members.length,
    };
  }

  formatProject(project) {
    return {
      id: Number(project.id),
      name: project.name,
      description: project.description,
      startDate: project.startDate,
      endDate: project.endDate,
      owner: project.owner ? {
        id: Number(project.owner.id),
        fullName: project.owner.fullName,
        email: project.owner.email,
      } : null,
      documents: project.documents ? project.documents.map(doc => ({
        id: Number(doc.id),
        title: doc.title,
        url: doc.url,
        createdAt: doc.createdAt,
      })) : undefined,
      teams: project.teams ? project.teams.map(team => ({
        id: Number(team.id),
        name: team.name,
        description: team.description,
        manager: team.manager ? {
          id: Number(team.manager.id),
          fullName: team.manager.fullName,
          email: team.manager.email,
        } : null,
        memberCount: team._count?.members,
        taskCount: team._count?.tasks,
      })) : undefined,
      teamCount: project._count?.teams,
      taskCount: project._count?.tasks,
      documentCount: project._count?.documents,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
    };
  }
}

module.exports = new ProjectService();

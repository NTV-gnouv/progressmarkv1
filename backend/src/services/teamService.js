const { v4: uuidv4 } = require('uuid');
const prisma = require('../config/database');
const { sendEmail } = require('../config/email');
const notificationService = require('./notificationService');

class TeamService {
  async createTeam(userId, { projectId, name, description, managerUserId }) {
    // If projectId is provided, verify project exists and user has access
    if (projectId) {
      const project = await prisma.project.findUnique({
        where: { id: BigInt(projectId) },
      });

      if (!project) {
        throw new Error('Project not found');
      }

      // Only project owner can create teams
      if (project.ownerId !== BigInt(userId)) {
        throw new Error('Only project owner can create teams');
      }
    }

    // Create team
    const includeOptions = {
      manager: {
        select: {
          id: true,
          fullName: true,
          email: true,
        },
      },
    };

    // Only include project if projectId is provided
    if (projectId) {
      includeOptions.project = {
        select: {
          id: true,
          name: true,
        },
      };
    }

    const team = await prisma.team.create({
      data: {
        projectId: projectId ? BigInt(projectId) : null,
        name,
        description,
        managerUserId: managerUserId ? BigInt(managerUserId) : BigInt(userId),
      },
      include: includeOptions,
    });

    // Add manager as team member with admin role
    await prisma.teamMember.create({
      data: {
        teamId: team.id,
        userId: managerUserId ? BigInt(managerUserId) : BigInt(userId),
        role: 'admin',
        status: 'active',
      },
    });

    return this.formatTeam(team, false);
  }

  async getTeams(userId, { projectId, scope = 'all', page = 1, limit = 20 }) {
    const offset = (page - 1) * limit;
    const where = {};

    if (projectId) {
      where.projectId = BigInt(projectId);
    }

    // Always filter by user membership (only show teams where user is an active member)
    if (scope === 'managing') {
      where.members = {
        some: {
          userId: BigInt(userId),
          role: 'admin',
          status: 'active',
        },
      };
    } else if (scope === 'member') {
      where.members = {
        some: {
          userId: BigInt(userId),
          role: { not: 'admin' },
          status: 'active',
        },
      };
    } else {
      // scope = 'all': show all teams where user is active member
      where.members = {
        some: {
          userId: BigInt(userId),
          status: 'active',
        },
      };
    }

    const [teams, total] = await Promise.all([
      prisma.team.findMany({
        where,
        skip: offset,
        take: limit,
        include: {
          project: {
            select: {
              id: true,
              name: true,
            },
          },
          manager: {
            select: {
              id: true,
              fullName: true,
              email: true,
            },
          },
          members: {
            where: {
              status: 'active',
            },
            select: {
              role: true,
              userId: true,
            },
          },
          _count: {
            select: {
              members: true,
              tasks: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.team.count({ where }),
    ]);

    return {
      teams: teams.map(team => {
        // Don't include full members data for list view
        const formatted = this.formatTeam(team, false);
        
        // Find current user's membership
        const currentMember = team.members?.find(m => m.userId === BigInt(userId));
        const isCreator = team.managerUserId ? BigInt(userId) === team.managerUserId : false;
        
        return {
          ...formatted,
          currentUserRole: currentMember?.role || null,
          isCurrentUserCreator: isCreator,
        };
      }),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getTeamById(userId, teamId) {
    const team = await prisma.team.findUnique({
      where: { id: BigInt(teamId) },
      include: {
        project: {
          select: {
            id: true,
            name: true,
            ownerId: true,
          },
        },
        manager: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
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
          orderBy: { createdAt: 'asc' },
        },
        _count: {
          select: {
            tasks: true,
          },
        },
      },
    });

    if (!team) {
      throw new Error('Team not found');
    }

    // Check if user has access
    const isMember = team.members.some(m => m.userId === BigInt(userId));
    const isProjectOwner = team.project ? team.project.ownerId === BigInt(userId) : false;

    if (!isMember && !isProjectOwner) {
      throw new Error('Access denied');
    }

    return this.formatTeam(team);
  }

  async updateTeam(userId, teamId, data) {
    const team = await prisma.team.findUnique({
      where: { id: BigInt(teamId) },
      include: {
        project: true,
      },
    });

    if (!team) {
      throw new Error('Team not found');
    }

    // Check permissions: manager, creator, or project owner
    const member = await prisma.teamMember.findFirst({
      where: {
        teamId: BigInt(teamId),
        userId: BigInt(userId),
        role: 'admin',
        status: 'active',
      },
    });

    const isCreator = team.managerUserId ? BigInt(userId) === team.managerUserId : false;
    const isProjectOwner = team.project ? team.project.ownerId === BigInt(userId) : false;

    if (!member && !isCreator && !isProjectOwner) {
      throw new Error('Only team manager, creator, or project owner can update team');
    }

    const updateData = {};
    if (data.name) updateData.name = data.name;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.managerUserId) updateData.managerUserId = BigInt(data.managerUserId);

    const updatedTeam = await prisma.team.update({
      where: { id: BigInt(teamId) },
      data: updateData,
      include: {
        project: {
          select: {
            id: true,
            name: true,
          },
        },
        manager: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    });

    return this.formatTeam(updatedTeam, false);
  }

  async deleteTeam(userId, teamId) {
    const team = await prisma.team.findUnique({
      where: { id: BigInt(teamId) },
      include: {
        project: true,
        manager: true,
        members: {
          where: {
            status: 'active',
          },
        },
      },
    });

    if (!team) {
      throw new Error('Team not found');
    }

    // Check if user is a manager of the team
    const userMember = team.members.find(m => m.userId === BigInt(userId));
    const isTeamManager = userMember && userMember.role === 'admin';
    const isProjectOwner = team.project ? team.project.ownerId === BigInt(userId) : false;

    console.log('Delete team check:', {
      userId,
      teamId,
      userMember: userMember ? { userId: userMember.userId.toString(), role: userMember.role } : null,
      isTeamManager,
      isProjectOwner,
      hasProject: !!team.project,
    });

    // If team has a project, only project owner can delete
    // If team is standalone, any manager can delete
    if (team.project) {
      if (!isProjectOwner) {
        throw new Error('Only project owner can delete teams with projects');
      }
    } else {
      if (!isTeamManager) {
        throw new Error('Only team manager can delete this team');
      }
    }

    await prisma.team.delete({
      where: { id: BigInt(teamId) },
    });

    return { message: 'Team deleted successfully' };
  }

  async getTeamMembers(teamId) {
    const members = await prisma.teamMember.findMany({
      where: {
        teamId: BigInt(teamId),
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
      orderBy: { createdAt: 'asc' },
    });

    return members.map(member => ({
      id: Number(member.id),
      role: member.role,
      status: member.status,
      joinedAt: member.createdAt,
      user: {
        ...member.user,
        id: Number(member.user.id),
      },
    }));
  }

  async inviteMember(userId, teamId, { email, role }) {
    const team = await prisma.team.findUnique({
      where: { id: BigInt(teamId) },
      include: {
        project: true,
      },
    });

    if (!team) {
      throw new Error('Team not found');
    }

    // Check if user can invite
    const member = await prisma.teamMember.findFirst({
      where: {
        teamId: BigInt(teamId),
        userId: BigInt(userId),
        status: 'active',
      },
    });

    const isProjectOwner = team.project ? team.project.ownerId === BigInt(userId) : false;
    const canInvite = (member && member.role === 'admin') || isProjectOwner;

    if (!canInvite) {
      throw new Error('Insufficient permissions to invite members');
    }

    // Normalize email
    const normalizedEmail = email.toLowerCase().trim();

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    // If user exists, check if already an active member
    if (existingUser) {
      const existingMember = await prisma.teamMember.findFirst({
        where: {
          teamId: BigInt(teamId),
          userId: existingUser.id,
        },
      });

      if (existingMember && existingMember.status === 'active') {
        throw new Error('User is already a team member');
      }
      
      // If member was removed, allow re-inviting
      // The accept invitation logic will reactivate them
    }

    // Check for existing pending invitation
    const existingInvitation = await prisma.invitation.findFirst({
      where: {
        teamId: BigInt(teamId),
        email: normalizedEmail,
        status: 'pending',
        expiresAt: {
          gte: new Date(),
        },
      },
    });

    if (existingInvitation) {
      throw new Error('Invitation already sent to this email');
    }

    // Create invitation (works for both existing and non-existing users)
    const token = uuidv4();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days expiry

    const invitation = await prisma.invitation.create({
      data: {
        projectId: team.projectId,
        teamId: BigInt(teamId),
        email: normalizedEmail,
        role,
        token,
        expiresAt,
        status: 'pending',
        invitedByUserId: BigInt(userId),
      },
      include: {
        team: {
          select: {
            id: true,
            name: true,
          },
        },
        project: {
          select: {
            id: true,
            name: true,
          },
        },
        invitedBy: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    });

    // Send invitation email
    const inviteUrl = `${process.env.FRONTEND_URL}/dashboard/inbox`;
    
    await sendEmail({
      to: normalizedEmail,
      subject: `Invitation to join ${team.name}`,
      html: `
        <h1>Team Invitation</h1>
        <p>You have been invited to join <strong>${team.name}</strong>${team.project ? ` in project <strong>${team.project.name}</strong>` : ''}.</p>
        <p>Role: <strong>${role}</strong></p>
        <p>Invited by: ${invitation.invitedBy.fullName}</p>
        ${existingUser ? 
          `<p><a href="${inviteUrl}">Click here to view and accept the invitation in your inbox</a></p>` :
          `<p>Please <a href="${process.env.FRONTEND_URL}/register">register an account with this email</a> first, then check your inbox to accept the invitation.</p>`
        }
        <p><strong>This invitation will expire in 7 days.</strong></p>
      `,
      text: `You have been invited to join ${team.name}. Visit your inbox at: ${inviteUrl}. This invitation expires in 7 days.`,
    }).catch(err => console.error('Email send error:', err));

    // Don't create separate notification - invitation itself will be shown in inbox

    return this.formatInvitation(invitation);
  }

  async getInvitations(userId) {
    const user = await prisma.user.findUnique({
      where: { id: BigInt(userId) },
      select: { email: true },
    });

    const invitations = await prisma.invitation.findMany({
      where: {
        email: user.email,
        status: 'pending',
        expiresAt: {
          gte: new Date(),
        },
      },
      include: {
        team: {
          select: {
            id: true,
            name: true,
            description: true,
          },
        },
        project: {
          select: {
            id: true,
            name: true,
            description: true,
          },
        },
        invitedBy: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return invitations.map(inv => this.formatInvitation(inv));
  }

  async acceptInvitation(userId, invitationId) {
    const invitation = await prisma.invitation.findUnique({
      where: { id: BigInt(invitationId) },
      include: {
        team: true,
      },
    });

    if (!invitation) {
      throw new Error('Invitation not found');
    }

    if (invitation.status !== 'pending') {
      throw new Error('Invitation is no longer valid');
    }

    if (invitation.expiresAt < new Date()) {
      await prisma.invitation.update({
        where: { id: BigInt(invitationId) },
        data: { status: 'expired' },
      });
      throw new Error('Invitation has expired');
    }

    const user = await prisma.user.findUnique({
      where: { id: BigInt(userId) },
      select: { email: true },
    });

    if (invitation.email !== user.email) {
      throw new Error('This invitation is not for you');
    }

    // Check if already a member
    const existingMember = await prisma.teamMember.findFirst({
      where: {
        teamId: invitation.teamId,
        userId: BigInt(userId),
      },
    });

    if (existingMember && existingMember.status === 'active') {
      // Update invitation status
      await prisma.invitation.update({
        where: { id: BigInt(invitationId) },
        data: { 
          status: 'accepted',
          acceptedByUserId: BigInt(userId),
        },
      });
      throw new Error('You are already a member of this team');
    }

    // Add to team
    await prisma.teamMember.upsert({
      where: {
        teamId_userId: {
          teamId: invitation.teamId,
          userId: BigInt(userId),
        },
      },
      create: {
        teamId: invitation.teamId,
        userId: BigInt(userId),
        role: invitation.role,
        status: 'active',
      },
      update: {
        role: invitation.role,
        status: 'active',
      },
    });

    // Update invitation
    await prisma.invitation.update({
      where: { id: BigInt(invitationId) },
      data: { 
        status: 'accepted',
        acceptedByUserId: BigInt(userId),
      },
    });

    return { 
      message: 'Invitation accepted successfully',
      team: {
        id: Number(invitation.team.id),
        name: invitation.team.name,
      },
    };
  }

  async declineInvitation(userId, invitationId) {
    const invitation = await prisma.invitation.findUnique({
      where: { id: BigInt(invitationId) },
    });

    if (!invitation) {
      throw new Error('Invitation not found');
    }

    const user = await prisma.user.findUnique({
      where: { id: BigInt(userId) },
      select: { email: true },
    });

    if (invitation.email !== user.email) {
      throw new Error('This invitation is not for you');
    }

    await prisma.invitation.update({
      where: { id: BigInt(invitationId) },
      data: { status: 'cancelled' },
    });

    return { message: 'Invitation declined' };
  }

  async updateMember(userId, teamId, memberId, data) {
    const team = await prisma.team.findUnique({
      where: { id: BigInt(teamId) },
      include: { project: true },
    });

    if (!team) {
      throw new Error('Team not found');
    }

    // Check permissions
    const requesterMember = await prisma.teamMember.findFirst({
      where: {
        teamId: BigInt(teamId),
        userId: BigInt(userId),
        status: 'active',
      },
    });

    const isProjectOwner = team.project ? team.project.ownerId === BigInt(userId) : false;
    const canManage = (requesterMember && requesterMember.role === 'admin') || isProjectOwner;

    if (!canManage) {
      throw new Error('Insufficient permissions');
    }

    const member = await prisma.teamMember.findFirst({
      where: {
        teamId: BigInt(teamId),
        userId: BigInt(memberId),
      },
    });

    if (!member) {
      throw new Error('Member not found');
    }

    // Prevent changing the role of the team creator (original manager)
    if (team.managerUserId && BigInt(memberId) === team.managerUserId) {
      throw new Error('Cannot change the role of the team creator');
    }

    const updateData = {};
    if (data.role) updateData.role = data.role;
    if (data.status) updateData.status = data.status;

    const updatedMember = await prisma.teamMember.update({
      where: { id: member.id },
      data: updateData,
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    });

    return {
      id: Number(updatedMember.id),
      role: updatedMember.role,
      status: updatedMember.status,
      user: {
        ...updatedMember.user,
        id: Number(updatedMember.user.id),
      },
    };
  }

  async removeMember(userId, teamId, memberId) {
    const team = await prisma.team.findUnique({
      where: { id: BigInt(teamId) },
      include: { project: true },
    });

    if (!team) {
      throw new Error('Team not found');
    }

    // Prevent removing the team creator (original manager)
    if (team.managerUserId && BigInt(memberId) === team.managerUserId) {
      throw new Error('Cannot remove the team creator');
    }

    // Cannot remove yourself - use leaveTeam instead
    if (BigInt(userId) === BigInt(memberId)) {
      throw new Error('Cannot remove yourself. Use leave team instead');
    }

    // Check permissions - only manager or project owner can remove members
    const requesterMember = await prisma.teamMember.findFirst({
      where: {
        teamId: BigInt(teamId),
        userId: BigInt(userId),
        status: 'active',
      },
    });

    const isProjectOwner = team.project ? team.project.ownerId === BigInt(userId) : false;
    const canRemove = (requesterMember && requesterMember.role === 'admin') || isProjectOwner;

    if (!canRemove) {
      throw new Error('Insufficient permissions');
    }

    await prisma.teamMember.updateMany({
      where: {
        teamId: BigInt(teamId),
        userId: BigInt(memberId),
      },
      data: {
        status: 'removed',
      },
    });

    return { message: 'Member removed successfully' };
  }

  async leaveTeam(userId, teamId) {
    const team = await prisma.team.findUnique({
      where: { id: BigInt(teamId) },
      include: {
        members: {
          where: {
            status: 'active',
          },
          select: {
            userId: true,
            role: true,
          },
        },
      },
    });

    if (!team) {
      throw new Error('Team not found');
    }

    // Team creator cannot leave team
    if (team.managerUserId && BigInt(userId) === team.managerUserId) {
      throw new Error('Team creator cannot leave team');
    }

    // Check if user is member of this team
    const membership = team.members.find(m => m.userId === BigInt(userId));

    if (!membership) {
      throw new Error('You are not a member of this team');
    }

    // If user is a manager, check if there are other managers
    if (membership.role === 'admin') {
      const managerCount = team.members.filter(m => m.role === 'admin').length;
      
      if (managerCount <= 1) {
        throw new Error('You must transfer manager role to another member before leaving the team');
      }
    }

    // Remove user from team
    await prisma.teamMember.updateMany({
      where: {
        teamId: BigInt(teamId),
        userId: BigInt(userId),
      },
      data: {
        status: 'removed',
      },
    });

    return { message: 'You have left the team successfully' };
  }

  formatTeam(team, includeMembers = true) {
    const formatted = {
      id: Number(team.id),
      name: team.name,
      description: team.description,
      project: team.project ? {
        id: Number(team.project.id),
        name: team.project.name,
      } : null,
      manager: team.manager ? {
        id: Number(team.manager.id),
        fullName: team.manager.fullName,
        email: team.manager.email,
      } : null,
      memberCount: team._count?.members,
      taskCount: team._count?.tasks,
      createdAt: team.createdAt,
      updatedAt: team.updatedAt,
    };

    // Only include members if requested and data is complete
    if (includeMembers && team.members && team.members.length > 0 && team.members[0].user) {
      formatted.members = team.members.map(m => ({
        id: Number(m.id),
        role: m.role,
        status: m.status,
        joinedAt: m.createdAt,
        isCreator: team.managerUserId ? m.userId === team.managerUserId : false,
        user: {
          ...m.user,
          id: Number(m.user.id),
        },
      }));
    }

    return formatted;
  }

  formatInvitation(invitation) {
    return {
      id: Number(invitation.id),
      email: invitation.email,
      role: invitation.role,
      status: invitation.status,
      expiresAt: invitation.expiresAt,
      team: invitation.team ? {
        id: Number(invitation.team.id),
        name: invitation.team.name,
        description: invitation.team.description,
      } : null,
      project: invitation.project ? {
        id: Number(invitation.project.id),
        name: invitation.project.name,
        description: invitation.project.description,
      } : null,
      invitedBy: invitation.invitedBy ? {
        id: Number(invitation.invitedBy.id),
        fullName: invitation.invitedBy.fullName,
        email: invitation.invitedBy.email,
      } : null,
      createdAt: invitation.createdAt,
    };
  }

  async getTeamInvitations(userId, teamId) {
    const team = await prisma.team.findUnique({
      where: { id: BigInt(teamId) },
    });

    if (!team) {
      throw new Error('Team not found');
    }

    // Get invitations for this team
    const invitations = await prisma.invitation.findMany({
      where: {
        teamId: BigInt(teamId),
        status: {
          in: ['pending', 'expired'],
        },
      },
      include: {
        invitedBy: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return invitations.map(inv => ({
      id: Number(inv.id),
      email: inv.email,
      role: inv.role,
      status: inv.status,
      expiresAt: inv.expiresAt,
      createdAt: inv.createdAt,
      invitedBy: {
        id: Number(inv.invitedBy.id),
        fullName: inv.invitedBy.fullName,
        email: inv.invitedBy.email,
      },
    }));
  }

  async resendInvitation(userId, invitationId) {
    const invitation = await prisma.invitation.findUnique({
      where: { id: BigInt(invitationId) },
      include: {
        team: {
          include: {
            project: true,
          },
        },
      },
    });

    if (!invitation) {
      throw new Error('Invitation not found');
    }

    // Update invitation with new expiry date and token
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const updatedInvitation = await prisma.invitation.update({
      where: { id: BigInt(invitationId) },
      data: {
        token: uuidv4(),
        expiresAt,
        status: 'pending',
      },
      include: {
        team: true,
        invitedBy: {
          select: {
            fullName: true,
          },
        },
      },
    });

    // Resend email
    const inviteUrl = `${process.env.FRONTEND_URL}/dashboard/inbox`;
    
    await sendEmail({
      to: updatedInvitation.email,
      subject: `Reminder: Invitation to join ${updatedInvitation.team.name}`,
      html: `
        <h1>Team Invitation Reminder</h1>
        <p>You have been invited to join <strong>${updatedInvitation.team.name}</strong>.</p>
        <p>Role: <strong>${updatedInvitation.role}</strong></p>
        <p>Invited by: ${updatedInvitation.invitedBy.fullName}</p>
        <p><a href="${inviteUrl}">Click here to view and accept the invitation in your inbox</a></p>
        <p><strong>This invitation will expire in 7 days.</strong></p>
      `,
      text: `You have been invited to join ${updatedInvitation.team.name}. Visit your inbox at: ${inviteUrl}. This invitation expires in 7 days.`,
    }).catch(err => console.error('Email send error:', err));

    return {
      id: Number(updatedInvitation.id),
      status: 'resent',
    };
  }

  async cancelInvitation(userId, invitationId) {
    const invitation = await prisma.invitation.findUnique({
      where: { id: BigInt(invitationId) },
    });

    if (!invitation) {
      throw new Error('Invitation not found');
    }

    // Delete the invitation
    await prisma.invitation.delete({
      where: { id: BigInt(invitationId) },
    });

    return {
      success: true,
      message: 'Invitation cancelled',
    };
  }
}

module.exports = new TeamService();

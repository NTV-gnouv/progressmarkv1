const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { v4: uuidv4 } = require('uuid');

class InvitationService {
  /**
   * Get pending invitations by email
   */
  async getPendingInvitationsByEmail(email) {
    const invitations = await prisma.invitation.findMany({
      where: {
        email: email.toLowerCase(),
        status: 'pending',
        expiresAt: {
          gt: new Date(), // Not expired yet
        },
      },
      include: {
        team: {
          include: {
            project: true,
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
      team: {
        id: Number(inv.team.id),
        name: inv.team.name,
        description: inv.team.description,
      },
      project: inv.team.project ? {
        id: Number(inv.team.project.id),
        name: inv.team.project.name,
      } : null,
      invitedBy: {
        id: Number(inv.invitedBy.id),
        fullName: inv.invitedBy.fullName,
        email: inv.invitedBy.email,
      },
    }));
  }

  /**
   * Accept an invitation
   */
  async acceptInvitation(invitationId, userId) {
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
      throw new Error('Invitation is not pending');
    }

    if (invitation.expiresAt < new Date()) {
      // Mark as expired
      await prisma.invitation.update({
        where: { id: BigInt(invitationId) },
        data: { status: 'expired' },
      });
      throw new Error('Invitation has expired');
    }

    // Get user email to verify
    const user = await prisma.user.findUnique({
      where: { id: BigInt(userId) },
    });

    if (!user) {
      throw new Error('User not found');
    }

    if (user.email.toLowerCase() !== invitation.email.toLowerCase()) {
      throw new Error('This invitation is not for your email address');
    }

    // Check if already an active member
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

    // Transaction: Add member + update invitation
    const result = await prisma.$transaction(async (tx) => {
      // If member was removed before, reactivate them
      if (existingMember && existingMember.status === 'removed') {
        const member = await tx.teamMember.update({
          where: { id: existingMember.id },
          data: {
            role: invitation.role,
            status: 'active',
          },
        });

        // Update invitation
        await tx.invitation.update({
          where: { id: BigInt(invitationId) },
          data: {
            status: 'accepted',
            acceptedByUserId: BigInt(userId),
          },
        });

        return { member, invitation };
      }

      // Add new team member
      const member = await tx.teamMember.create({
        data: {
          teamId: invitation.teamId,
          userId: BigInt(userId),
          role: invitation.role,
          status: 'active',
        },
      });

      // Update invitation
      const updatedInvitation = await tx.invitation.update({
        where: { id: BigInt(invitationId) },
        data: {
          status: 'accepted',
          acceptedByUserId: BigInt(userId),
        },
      });

      return { member, invitation: updatedInvitation };
    });

    return {
      success: true,
      teamId: Number(invitation.teamId),
      role: invitation.role,
    };
  }

  /**
   * Decline an invitation
   */
  async declineInvitation(invitationId, userId) {
    const invitation = await prisma.invitation.findUnique({
      where: { id: BigInt(invitationId) },
    });

    if (!invitation) {
      throw new Error('Invitation not found');
    }

    if (invitation.status !== 'pending') {
      throw new Error('Invitation is not pending');
    }

    // Get user email to verify
    const user = await prisma.user.findUnique({
      where: { id: BigInt(userId) },
    });

    if (!user) {
      throw new Error('User not found');
    }

    if (user.email.toLowerCase() !== invitation.email.toLowerCase()) {
      throw new Error('This invitation is not for your email address');
    }

    // Update status to cancelled
    await prisma.invitation.update({
      where: { id: BigInt(invitationId) },
      data: {
        status: 'cancelled',
      },
    });

    return { success: true };
  }

  /**
   * Create invitation (for any email, even if user doesn't exist yet)
   */
  async createInvitation({ teamId, email, role, invitedByUserId, projectId = null }) {
    // Check if there's already a pending invitation
    const existingInvitation = await prisma.invitation.findFirst({
      where: {
        teamId: BigInt(teamId),
        email: email.toLowerCase(),
        status: 'pending',
        expiresAt: {
          gt: new Date(),
        },
      },
    });

    if (existingInvitation) {
      throw new Error('A pending invitation already exists for this email');
    }

    // Create invitation with 7 days expiry
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const invitation = await prisma.invitation.create({
      data: {
        teamId: BigInt(teamId),
        email: email.toLowerCase(),
        role,
        token: uuidv4(),
        expiresAt,
        status: 'pending',
        invitedByUserId: BigInt(invitedByUserId),
        projectId: projectId ? BigInt(projectId) : null,
      },
      include: {
        team: {
          include: {
            project: true,
          },
        },
        invitedBy: {
          select: {
            fullName: true,
            email: true,
          },
        },
      },
    });

    return {
      id: Number(invitation.id),
      email: invitation.email,
      role: invitation.role,
      token: invitation.token,
      expiresAt: invitation.expiresAt,
      team: {
        id: Number(invitation.team.id),
        name: invitation.team.name,
      },
      project: invitation.team.project ? {
        id: Number(invitation.team.project.id),
        name: invitation.team.project.name,
      } : null,
      invitedBy: invitation.invitedBy,
    };
  }

  /**
   * Expire old invitations (for cron job)
   */
  async expireOldInvitations() {
    const result = await prisma.invitation.updateMany({
      where: {
        status: 'pending',
        expiresAt: {
          lt: new Date(),
        },
      },
      data: {
        status: 'expired',
      },
    });

    return { expiredCount: result.count };
  }
}

module.exports = new InvitationService();

const prisma = require('../config/database');

// Check if user is project owner
const isProjectOwner = async (req, res, next) => {
  try {
    const projectId = BigInt(req.params.projectId || req.body.projectId);
    const userId = BigInt(req.user.id);

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { ownerId: true },
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        error: 'Project not found',
      });
    }

    if (project.ownerId !== userId) {
      return res.status(403).json({
        success: false,
        error: 'Only project owner can perform this action',
      });
    }

    next();
  } catch (error) {
    console.error('isProjectOwner error:', error);
    res.status(500).json({
      success: false,
      error: 'Authorization check failed',
    });
  }
};

// Check if user is team manager
const isTeamManager = async (req, res, next) => {
  try {
    const teamId = BigInt(req.params.teamId || req.body.teamId);
    const userId = BigInt(req.user.id);

    const member = await prisma.teamMember.findFirst({
      where: {
        teamId,
        userId,
        status: 'active',
      },
      select: { role: true },
    });

    if (!member || member.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Only team manager can perform this action',
      });
    }

    next();
  } catch (error) {
    console.error('isTeamManager error:', error);
    res.status(500).json({
      success: false,
      error: 'Authorization check failed',
    });
  }
};

// Check if user is team member (any role)
const isTeamMember = async (req, res, next) => {
  try {
    const teamId = BigInt(req.params.teamId || req.body.teamId);
    const userId = BigInt(req.user.id);

    const member = await prisma.teamMember.findFirst({
      where: {
        teamId,
        userId,
        status: 'active',
      },
    });

    if (!member) {
      return res.status(403).json({
        success: false,
        error: 'You are not a member of this team',
      });
    }

    req.teamMember = member;
    next();
  } catch (error) {
    console.error('isTeamMember error:', error);
    res.status(500).json({
      success: false,
      error: 'Authorization check failed',
    });
  }
};

// Check if user can manage team (admin only)
const canManageTeam = async (req, res, next) => {
  try {
    const teamId = BigInt(req.params.teamId || req.body.teamId);
    const userId = BigInt(req.user.id);

    const member = await prisma.teamMember.findFirst({
      where: {
        teamId,
        userId,
        status: 'active',
      },
      select: { role: true },
    });

    if (!member || member.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Insufficient permissions to invite members',
      });
    }

    req.teamMember = member;
    next();
  } catch (error) {
    console.error('canManageTeam error:', error);
    res.status(500).json({
      success: false,
      error: 'Authorization check failed',
    });
  }
};

module.exports = {
  isProjectOwner,
  isTeamManager,
  isTeamMember,
  canManageTeam,
};

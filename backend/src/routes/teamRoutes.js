const express = require('express');
const router = express.Router();
const teamController = require('../controllers/teamController');
const authenticate = require('../middleware/auth');
const validate = require('../middleware/validate');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const {
  createTeamSchema,
  updateTeamSchema,
  addMemberSchema,
  updateMemberSchema,
} = require('../validators/teamValidator');

// TEMPORARY: Join all teams endpoint (for development only)
router.post('/join-all', authenticate, async (req, res) => {
  try {
    const userId = req.user.userId;
    
    // First, remove user from all teams
    await prisma.teamMember.deleteMany({
      where: {
        userId: BigInt(userId),
      },
    });
    
    // Get all teams
    const teams = await prisma.team.findMany();

    // Add user to each team as MANAGER for testing
    const promises = teams.map(team =>
      prisma.teamMember.create({
        data: {
          teamId: team.id,
          userId: BigInt(userId),
          role: 'admin',
          status: 'active',
        },
      })
    );

    await Promise.all(promises);

    res.json({
      success: true,
      message: `Added to ${teams.length} teams as manager`,
      teams: teams.map(t => ({ id: Number(t.id), name: t.name })),
    });
  } catch (error) {
    console.error('Join all teams error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Invitation routes (MUST be before /:teamId routes to avoid conflict)
router.get('/invitations/me', authenticate, teamController.getInvitations);
router.post('/invitations/:inviteId/accept', authenticate, teamController.acceptInvitation);
router.post('/invitations/:inviteId/decline', authenticate, teamController.declineInvitation);

// Team routes
router.post('/', authenticate, validate(createTeamSchema), teamController.createTeam);
router.get('/', authenticate, teamController.getTeams);
router.get('/:teamId', authenticate, teamController.getTeamById);
router.patch('/:teamId', authenticate, validate(updateTeamSchema), teamController.updateTeam);
router.delete('/:teamId', authenticate, teamController.deleteTeam);

// Member routes
router.get('/:teamId/members', authenticate, teamController.getTeamMembers);
router.post('/:teamId/members', authenticate, validate(addMemberSchema), teamController.inviteMember);
router.patch('/:teamId/members/:userId', authenticate, validate(updateMemberSchema), teamController.updateMember);
router.delete('/:teamId/members/:userId', authenticate, teamController.removeMember);
router.post('/:teamId/leave', authenticate, teamController.leaveTeam);

// Team invitations routes
router.get('/:teamId/invitations', authenticate, teamController.getTeamInvitations);
router.post('/:teamId/invitations/:invitationId/resend', authenticate, teamController.resendInvitation);
router.delete('/:teamId/invitations/:invitationId', authenticate, teamController.cancelInvitation);

module.exports = router;

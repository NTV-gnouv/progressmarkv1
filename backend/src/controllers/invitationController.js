const invitationService = require('../services/invitationService');

const getPendingInvitations = async (req, res) => {
  try {
    const userEmail = req.user.email;
    const invitations = await invitationService.getPendingInvitationsByEmail(userEmail);
    
    res.json({
      success: true,
      data: invitations,
    });
  } catch (error) {
    console.error('Get pending invitations error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

const acceptInvitation = async (req, res) => {
  try {
    const userId = req.user.id;
    const { invitationId } = req.params;

    const result = await invitationService.acceptInvitation(invitationId, userId);

    res.json({
      success: true,
      data: result,
      message: 'Invitation accepted successfully',
    });
  } catch (error) {
    console.error('Accept invitation error:', error);
    const statusCode = error.message.includes('not found') ? 404 : 400;
    res.status(statusCode).json({
      success: false,
      error: error.message,
    });
  }
};

const declineInvitation = async (req, res) => {
  try {
    const userId = req.user.id;
    const { invitationId } = req.params;

    const result = await invitationService.declineInvitation(invitationId, userId);

    res.json({
      success: true,
      data: result,
      message: 'Invitation declined',
    });
  } catch (error) {
    console.error('Decline invitation error:', error);
    const statusCode = error.message.includes('not found') ? 404 : 400;
    res.status(statusCode).json({
      success: false,
      error: error.message,
    });
  }
};

module.exports = {
  getPendingInvitations,
  acceptInvitation,
  declineInvitation,
};

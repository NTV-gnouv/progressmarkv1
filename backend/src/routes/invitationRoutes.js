const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const invitationController = require('../controllers/invitationController');

// All routes require authentication
router.use(authenticate);

// Get pending invitations for current user
router.get('/pending', invitationController.getPendingInvitations);

// Accept invitation
router.post('/:invitationId/accept', invitationController.acceptInvitation);

// Decline invitation
router.post('/:invitationId/decline', invitationController.declineInvitation);

module.exports = router;

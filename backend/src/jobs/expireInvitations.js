const cron = require('node-cron');
const invitationService = require('../services/invitationService');

/**
 * Cron job to expire old invitations
 * Runs every hour at minute 0
 */
const expireInvitationsJob = cron.schedule('0 * * * *', async () => {
  try {
    console.log('Running expire invitations job...');
    const result = await invitationService.expireOldInvitations();
    console.log(`Expired ${result.expiredCount} invitations`);
  } catch (error) {
    console.error('Expire invitations job error:', error);
  }
});

console.log('✅ Expire invitations cron job scheduled (runs hourly)');

module.exports = expireInvitationsJob;

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function clearDatabase() {
  console.log('🗑️  Starting database cleanup...\n');

  try {
    // Delete in correct order to avoid foreign key constraints
    
    console.log('Deleting TaskActivities...');
    const taskActivities = await prisma.taskActivity.deleteMany({});
    console.log(`✅ Deleted ${taskActivities.count} task activities`);

    console.log('Deleting TaskAssignees...');
    const taskAssignees = await prisma.taskAssignee.deleteMany({});
    console.log(`✅ Deleted ${taskAssignees.count} task assignees`);

    console.log('Deleting Tasks...');
    const tasks = await prisma.task.deleteMany({});
    console.log(`✅ Deleted ${tasks.count} tasks`);

    console.log('Deleting Invitations...');
    const invitations = await prisma.invitation.deleteMany({});
    console.log(`✅ Deleted ${invitations.count} invitations`);

    console.log('Deleting TeamMembers...');
    const teamMembers = await prisma.teamMember.deleteMany({});
    console.log(`✅ Deleted ${teamMembers.count} team members`);

    console.log('Deleting Teams...');
    const teams = await prisma.team.deleteMany({});
    console.log(`✅ Deleted ${teams.count} teams`);

    console.log('Deleting Projects...');
    const projects = await prisma.project.deleteMany({});
    console.log(`✅ Deleted ${projects.count} projects`);

    console.log('Deleting RefreshTokens...');
    const refreshTokens = await prisma.refreshToken.deleteMany({});
    console.log(`✅ Deleted ${refreshTokens.count} refresh tokens`);

    console.log('Deleting Users...');
    const users = await prisma.user.deleteMany({});
    console.log(`✅ Deleted ${users.count} users`);

    console.log('\n🎉 Database cleared successfully!');
    console.log('\n📝 Next steps:');
    console.log('1. Register a new account on the frontend');
    console.log('2. Or run: npm run seed (to create test data again)');
    
  } catch (error) {
    console.error('❌ Error clearing database:', error);
    throw error;
  }
}

clearDatabase()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

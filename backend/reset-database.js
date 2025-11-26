const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

(async () => {
  try {
    console.log('🗑️  Bắt đầu xóa dữ liệu...\n');

    // Xóa theo thứ tự để tránh foreign key constraint
    console.log('Đang xóa Notifications...');
    await prisma.notification.deleteMany({});
    
    console.log('Đang xóa Task Activities...');
    await prisma.taskActivity.deleteMany({});
    
    console.log('Đang xóa Task Assignees...');
    await prisma.taskAssignee.deleteMany({});
    
    console.log('Đang xóa Tasks...');
    await prisma.task.deleteMany({});
    
    console.log('Đang xóa Project Documents...');
    await prisma.projectDocument.deleteMany({});
    
    console.log('Đang xóa Invitations...');
    await prisma.invitation.deleteMany({});
    
    console.log('Đang xóa Team Members...');
    await prisma.teamMember.deleteMany({});
    
    console.log('Đang xóa Teams...');
    await prisma.team.deleteMany({});
    
    console.log('Đang xóa Projects...');
    await prisma.project.deleteMany({});
    
    console.log('Đang xóa Refresh Tokens...');
    await prisma.refreshToken.deleteMany({});
    
    console.log('Đang xóa Users...');
    await prisma.user.deleteMany({});
    
    console.log('\n✅ Đã xóa sạch toàn bộ dữ liệu!');
    console.log('\n📊 Kiểm tra lại database:');
    
    const counts = {
      users: await prisma.user.count(),
      refreshTokens: await prisma.refreshToken.count(),
      teams: await prisma.team.count(),
      teamMembers: await prisma.teamMember.count(),
      projects: await prisma.project.count(),
      projectDocuments: await prisma.projectDocument.count(),
      invitations: await prisma.invitation.count(),
      tasks: await prisma.task.count(),
      taskAssignees: await prisma.taskAssignee.count(),
      taskActivities: await prisma.taskActivity.count(),
      notifications: await prisma.notification.count(),
    };
    
    console.log('Users:', counts.users);
    console.log('Refresh Tokens:', counts.refreshTokens);
    console.log('Teams:', counts.teams);
    console.log('Team Members:', counts.teamMembers);
    console.log('Projects:', counts.projects);
    console.log('Project Documents:', counts.projectDocuments);
    console.log('Invitations:', counts.invitations);
    console.log('Tasks:', counts.tasks);
    console.log('Task Assignees:', counts.taskAssignees);
    console.log('Task Activities:', counts.taskActivities);
    console.log('Notifications:', counts.notifications);
    
    await prisma.$disconnect();
  } catch (error) {
    console.error('❌ Lỗi:', error.message);
    await prisma.$disconnect();
    process.exit(1);
  }
})();

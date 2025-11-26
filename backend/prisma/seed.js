const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Create test users
  const password = await bcrypt.hash('123456', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@test.com' },
    update: {},
    create: {
      email: 'admin@test.com',
      passwordHash: password,
      fullName: 'Nguyễn Văn Admin',
      phone: '0901234567',
      status: 'active',
    },
  });

  const member1 = await prisma.user.upsert({
    where: { email: 'member1@test.com' },
    update: {},
    create: {
      email: 'member1@test.com',
      passwordHash: password,
      fullName: 'Trần Thị Thành Viên 1',
      phone: '0901234568',
      status: 'active',
    },
  });

  const member2 = await prisma.user.upsert({
    where: { email: 'member2@test.com' },
    update: {},
    create: {
      email: 'member2@test.com',
      passwordHash: password,
      fullName: 'Lê Văn Thành Viên 2',
      phone: '0901234569',
      status: 'active',
    },
  });

  const reviewer = await prisma.user.upsert({
    where: { email: 'reviewer@test.com' },
    update: {},
    create: {
      email: 'reviewer@test.com',
      passwordHash: password,
      fullName: 'Phạm Thị Đánh Giá',
      phone: '0901234570',
      status: 'active',
    },
  });

  console.log('✅ Created users:', {
    admin: admin.email,
    member1: member1.email,
    member2: member2.email,
    reviewer: reviewer.email,
  });

  // Create teams with new role structure
  const team1 = await prisma.team.create({
    data: {
      name: 'Development Team',
      description: 'Main development team for core features',
      managerUserId: admin.id,
      members: {
        create: [
          {
            userId: admin.id,
            role: 'admin',
            status: 'active',
          },
          {
            userId: member1.id,
            role: 'member',
            status: 'active',
          },
          {
            userId: member2.id,
            role: 'member',
            status: 'active',
          },
          {
            userId: reviewer.id,
            role: 'reviewer',
            status: 'active',
          },
        ],
      },
    },
  });

  // Create a sample project
  const project1 = await prisma.project.create({
    data: {
      name: 'Sample Project',
      description: 'Test project for role-based permissions',
      ownerId: admin.id,
      teams: {
        connect: { id: team1.id }
      }
    },
  });

  console.log('✅ Created team:', team1.name);
  console.log('✅ Created project:', project1.name);

  console.log('\n🎉 Seed completed successfully!');
  console.log('\n📝 Test credentials (password: 123456):');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🔴 Admin:    admin@test.com');
  console.log('   → Full permissions: create tasks, edit everything');
  console.log('\n🟠 Reviewer: reviewer@test.com');
  console.log('   → Can edit Status & Leader Review of ANY task');
  console.log('\n🟢 Member 1: member1@test.com');
  console.log('   → Can edit Result of assigned tasks only');
  console.log('\n🟢 Member 2: member2@test.com');
  console.log('   → Can edit Result of assigned tasks only');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

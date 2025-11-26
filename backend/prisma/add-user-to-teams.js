const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // Get user email from command line argument
  const userEmail = process.argv[2];
  
  if (!userEmail) {
    console.log('❌ Please provide user email');
    console.log('Usage: node add-user-to-teams.js <email>');
    process.exit(1);
  }

  console.log(`🔍 Looking for user: ${userEmail}`);

  const user = await prisma.user.findUnique({
    where: { email: userEmail },
  });

  if (!user) {
    console.log(`❌ User not found: ${userEmail}`);
    process.exit(1);
  }

  console.log(`✅ Found user: ${user.fullName} (ID: ${user.id})`);

  // Get all teams
  const teams = await prisma.team.findMany({
    select: {
      id: true,
      name: true,
      members: {
        where: { userId: user.id },
      },
    },
  });

  console.log(`\n📋 Found ${teams.length} teams\n`);

  for (const team of teams) {
    if (team.members.length > 0) {
      console.log(`⏭️  Skipping "${team.name}" - user already a member`);
      continue;
    }

    // Add user as member to this team
    await prisma.teamMember.create({
      data: {
        teamId: team.id,
        userId: user.id,
        role: 'member',
        status: 'active',
      },
    });

    console.log(`✅ Added to "${team.name}" as member`);
  }

  console.log('\n🎉 Done!');
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

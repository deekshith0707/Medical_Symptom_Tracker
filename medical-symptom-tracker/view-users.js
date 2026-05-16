require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function viewUsers() {
  try {
    console.log('📋 All Registered Users:\n');
    
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    if (users.length === 0) {
      console.log('No users found in the system.');
      return;
    }

    console.log('ID\t\t\tEmail\t\t\tName\t\tRole\t\tCreated');
    console.log('─'.repeat(80));

    users.forEach((user) => {
      const date = new Date(user.createdAt).toLocaleDateString();
      console.log(`${user.id.slice(0, 8)}...\t${user.email.padEnd(20)}\t${user.name.padEnd(15)}\t${user.role.padEnd(8)}\t${date}`);
    });

    console.log(`\n📊 Total Users: ${users.length}`);
    console.log(`👥 Patients: ${users.filter(u => u.role === 'PATIENT').length}`);
    console.log(`👨‍⚕️ Doctors: ${users.filter(u => u.role === 'DOCTOR').length}`);

  } catch (error) {
    console.error('❌ Error fetching users:', error);
  } finally {
    await prisma.$disconnect();
  }
}

viewUsers();

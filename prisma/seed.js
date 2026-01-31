import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('Starting database seed...');

    // Check if admin user exists, if not create it
    const existingAdmin = await prisma.user.findUnique({
      where: { email: 'admin@example.com' },
    });

    let admin;
    if (!existingAdmin) {
      const adminPassword = await bcrypt.hash('admin123', 10);
      admin = await prisma.user.create({
        data: {
          name: 'Admin User',
          email: 'admin@example.com',
          password: adminPassword,
          role: 'ADMIN',
        },
      });
      console.log('✅ Admin user created');
    } else {
      admin = existingAdmin;
      console.log('ℹ️  Admin user already exists, skipping...');
    }

    // Check if regular user exists, if not create it
    const existingUser = await prisma.user.findUnique({
      where: { email: 'user@example.com' },
    });

    let user;
    if (!existingUser) {
      const userPassword = await bcrypt.hash('user123', 10);
      user = await prisma.user.create({
        data: {
          name: 'Regular User',
          email: 'user@example.com',
          password: userPassword,
          role: 'USER',
        },
      });
      console.log('✅ Regular user created');
    } else {
      user = existingUser;
      console.log('ℹ️  Regular user already exists, skipping...');
    }

    // Check if rooms exist, if not create them
    const existingRoom1 = await prisma.room.findUnique({
      where: { name: 'Meeting Room A' },
    });

    if (!existingRoom1) {
      await prisma.room.create({
        data: {
          name: 'Meeting Room A',
          capacity: 10,
          location: 'Floor 1',
        },
      });
      console.log('✅ Meeting Room A created');
    } else {
      console.log('ℹ️  Meeting Room A already exists, skipping...');
    }

    const existingRoom2 = await prisma.room.findUnique({
      where: { name: 'Meeting Room B' },
    });

    if (!existingRoom2) {
      await prisma.room.create({
        data: {
          name: 'Meeting Room B',
          capacity: 20,
          location: 'Floor 2',
        },
      });
      console.log('✅ Meeting Room B created');
    } else {
      console.log('ℹ️  Meeting Room B already exists, skipping...');
    }

    const existingRoom3 = await prisma.room.findUnique({
      where: { name: 'Conference Hall' },
    });

    if (!existingRoom3) {
      await prisma.room.create({
        data: {
          name: 'Conference Hall',
          capacity: 50,
          location: 'Floor 3',
        },
      });
      console.log('✅ Conference Hall created');
    } else {
      console.log('ℹ️  Conference Hall already exists, skipping...');
    }

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📋 Default Credentials:');
    console.log('   Admin: admin@example.com / admin123');
    console.log('   User:  user@example.com / user123');
  } catch (error) {
    console.error('\n❌ Error during database seed:');
    console.error(error);
    throw error;
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('\n❌ Fatal error during seed:');
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

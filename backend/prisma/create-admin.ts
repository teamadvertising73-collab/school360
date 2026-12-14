import 'dotenv/config';
import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { createInterface } from 'readline/promises';

const prisma = new PrismaClient();

async function main() {
  const rl = createInterface({ input: process.stdin, output: process.stdout });

  try {
    const name = (await rl.question('Super Admin name: ')).trim();
    const email = (await rl.question('Super Admin email: ')).trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!name || !email.includes('@') || !password || password.length < 12) {
      throw new Error('Name/email invalid or password is shorter than 12 characters.');
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new Error('This email already exists. No account was changed.');
    }

    const admin = await prisma.user.create({
      data: {
        name,
        email,
        password: await bcrypt.hash(password, 12),
        role: UserRole.SUPER_ADMIN,
      },
    });

    console.log('Super Admin created successfully:', admin.email);
  } finally {
    rl.close();
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error('Admin creation failed:', error.message);
  process.exit(1);
});

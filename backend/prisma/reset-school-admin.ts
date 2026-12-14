import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const email = 'khahliksav@gmail.com';
  const schoolId = 'SCH-785BD926';
  const newPassword = process.env.RESET_ADMIN_PASSWORD;

  if (!newPassword || newPassword.length < 12) {
    throw new Error('Password must be at least 12 characters.');
  }

  const user = await prisma.user.findUnique({
    where: { email },
    include: { school: true },
  });

  if (!user) throw new Error('School Admin account not found.');
  if (user.role !== 'SCHOOL_ADMIN') {
    throw new Error('This account is not a School Admin.');
  }
  if (user.school?.schoolId !== schoolId) {
    throw new Error('School ID does not match this account.');
  }

  await prisma.user.update({
    where: { email },
    data: { password: await bcrypt.hash(newPassword, 12) },
  });

  console.log('SUCCESS: School Admin account verified and password reset.');
  console.log('Name:', user.name);
  console.log('Email:', user.email);
  console.log('Role:', user.role);
  console.log('School ID:', user.school.schoolId);
}

main()
  .catch(error => {
    console.error('RESET FAILED:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';
import * as bcrypt from 'bcrypt';

async function main() {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  const prisma = new PrismaClient({ adapter });
  try {
    const malaysia = await prisma.destination.upsert({
      where: { slug: 'malaysia' },
      update: {},
      create: { slug: 'malaysia', name: 'Malaysia', summary: 'Primary StudyMate destination.', isPublished: true, isSample: true },
    });
    await prisma.university.upsert({
      where: { slug: 'studymate-sample-university' },
      update: {},
      create: { destinationId: malaysia.id, slug: 'studymate-sample-university', name: 'StudyMate Sample University', shortDescription: 'Development-only sample catalog record.', isPublished: false, isSample: true },
    });
    const adminEmail = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim().toLowerCase();
    const adminPassword = process.env.ADMIN_BOOTSTRAP_PASSWORD;
    if (adminEmail && adminPassword) {
      if (adminPassword.length < 12) throw new Error('ADMIN_BOOTSTRAP_PASSWORD must be at least 12 characters');
      const passwordHash = await bcrypt.hash(adminPassword, 12);
      await prisma.user.upsert({ where: { email: adminEmail }, update: {}, create: { email: adminEmail, passwordHash, role: 'ADMIN', profile: { create: {} } } });
      console.info('Administrative bootstrap account is present.');
    }
    console.info('Idempotent development seed completed. Sample records are marked isSample=true.');
  } finally {
    await prisma.$disconnect();
  }
}
main().catch((error) => { console.error(error); process.exitCode = 1; });

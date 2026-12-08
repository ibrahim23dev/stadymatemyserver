import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

async function main() {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  const prisma = new PrismaClient({ adapter });
  try {
    // Deliberately empty: frontend source data was not present when this API was scaffolded.
    // Add imported catalog records with isSample=true until verified production content is loaded.
    console.info('StudyMate seed is ready. No placeholder catalog records were inserted.');
  } finally {
    await prisma.$disconnect();
  }
}
main().catch((error) => { console.error(error); process.exitCode = 1; });

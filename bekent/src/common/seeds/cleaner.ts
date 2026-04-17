import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../app.module';
import { PrismaService } from '../../prisma/prisma.service';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const prisma = app.get(PrismaService);

  console.log('--------------------------------------------------');
  console.log('🧹 DATABASE CLEANING PROCESS STARTED');
  console.log('--------------------------------------------------');

  try {
    // Jadvallar ro'yxati (order muhim emas, chunki CASCADE ishlatamiz)
    const tables = [
      'notifications',
      'payments',
      'bookings',
      'reviews',
      'services',
      'room_images',
      'rooms',
      'hotels',
      'users',
    ];

    console.log('🗑️  Truncating all tables...');

    for (const table of tables) {
      await prisma.$executeRawUnsafe(
        `TRUNCATE TABLE "${table}" RESTART IDENTITY CASCADE;`,
      );
      console.log(`✅ Table "${table}" cleared.`);
    }

    console.log('--------------------------------------------------');
    console.log('✨ DATABASE IS NOW COMPLETELY EMPTY!');
    console.log('--------------------------------------------------');
  } catch (error) {
    console.error('❌ Database-ni tozalashda xatolik:', error);
  } finally {
    await app.close();
    process.exit(0);
  }
}

bootstrap();

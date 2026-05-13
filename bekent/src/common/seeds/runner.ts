import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../app.module';
import { PrismaService } from '../../prisma/prisma.service';
import { UserSeeder } from '../../database/seeders/user.seeder';
import { HotelSeeder } from '../../database/seeders/hotel.seeder';
import { RoomSeeder } from '../../database/seeders/room.seeder';
import { ServiceSeeder } from '../../database/seeders/service.seeder';
import { BookingSeeder } from '../../database/seeders/booking.seeder';
import { ReviewSeeder } from '../../database/seeders/review.seeder';
import { FoodSeeder } from '../../database/seeders/food.seeder';
import { FoodOrderSeeder } from '../../database/seeders/food-order.seeder';
import { ServiceRequestSeeder } from '../../database/seeders/service-request.seeder';
import { ISeeder } from './base/seeder.base';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const prisma = app.get(PrismaService);

  // Seederlar ketma-ketligi muhim (Relational data uchun)
  const seeders: ISeeder[] = [
    new UserSeeder(prisma),
    new HotelSeeder(prisma),
    new RoomSeeder(prisma),
    new ServiceSeeder(prisma),
    new FoodSeeder(prisma),
    new BookingSeeder(prisma),
    new ReviewSeeder(prisma),
    new FoodOrderSeeder(prisma),
    new ServiceRequestSeeder(prisma),
  ];

  const args = process.argv.slice(2);
  const command = args[0] || 'all';

  console.log('--------------------------------------------------');
  console.log(`🚀 MASSIVE SEEDER ENGINE STARTED`);
  console.log('--------------------------------------------------');

  try {
    if (command === 'all') {
      for (const seeder of seeders) {
        await seeder.run();
      }
    } else {
      const seeder = seeders.find(s => s.name === command);
      if (seeder) {
        await seeder.run();
      } else {
        console.error(`❌ Seeder topilmadi: ${command}`);
      }
    }
    console.log('--------------------------------------------------');
    console.log('🏁 ALL SEEDING TASKS COMPLETED SUCCESSFULLY!');
    console.log('--------------------------------------------------');
  } catch (error) {
    console.error('❌ Seeding jarayonida xatolik:', error);
  } finally {
    await app.close();
    process.exit(0);
  }
}

bootstrap();

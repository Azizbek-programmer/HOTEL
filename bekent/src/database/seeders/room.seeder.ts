import { BaseSeeder } from '../../common/seeds/base/seeder.base';
import { faker } from '@faker-js/faker';

export class RoomSeeder extends BaseSeeder {
  readonly name = 'room';

  async run(): Promise<void> {
    const hotels = await (this.prisma as any).hotel.findMany();
    
    this.logger.log(`🛏️ Seeding Rooms for ${hotels.length} hotels...`);

    for (const hotel of hotels) {
      const roomCount = faker.number.int({ min: 10, max: 15 });
      
      for (let i = 0; i < roomCount; i++) {
        await (this.prisma as any).room.create({
          data: {
            hotelId: hotel.id,
            roomNumber: `${faker.number.int({ min: 1, max: 9 })}${faker.number.int({ min: 10, max: 99 })}`,
            // SXEMADA KICHIK HARFLARDA: single, double, suite, deluxe
            type: faker.helpers.arrayElement(['single', 'double', 'suite', 'deluxe']),
            pricePerNight: faker.number.int({ min: 50, max: 500 }),
            capacity: faker.number.int({ min: 1, max: 4 }),
            description: faker.lorem.sentence(),
            status: 'available', // kichik harfda
          },
        });
      }
    }
    console.log(`✅ Rooms seeded for all hotels`);
  }
}

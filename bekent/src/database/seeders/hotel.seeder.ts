import { BaseSeeder } from '../../common/seeds/base/seeder.base';
import { faker } from '@faker-js/faker';

export class HotelSeeder extends BaseSeeder {
  readonly name = 'hotel';

  async run(): Promise<void> {
    const hotelCount = 15;

    this.logger.log(`🏨 Seeding ${hotelCount} Hotels with nested Services...`);

    for (let i = 0; i < hotelCount; i++) {
      const hotelName = faker.company.name() + ' Hotel';
      
      const exists = await (this.prisma as any).hotel.findFirst({ where: { name: hotelName } });
      if (exists) continue;

      await (this.prisma as any).hotel.create({
        data: {
          name: hotelName,
          country: 'Uzbekistan',
          city: faker.location.city(),
          address: faker.location.streetAddress(),
          starLevel: faker.number.int({ min: 3, max: 5 }),
          checkInTime: new Date('1970-01-01T14:00:00Z'),
          checkOutTime: new Date('1970-01-01T12:00:00Z'),
          services: {
            create: [
              { name: 'Wi-fi', price: 0 },
              { name: 'Swimming Pool', price: faker.number.int({ min: 10, max: 50 }) },
              { name: 'Breakfast', price: faker.number.int({ min: 5, max: 20 }) },
              { name: 'Spa', price: faker.number.int({ min: 30, max: 100 }) },
            ],
          },
        },
      });
    }
    console.log('✅ 15 Hotels and their Services seeded');
  }
}

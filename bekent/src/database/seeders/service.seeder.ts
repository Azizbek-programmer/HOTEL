import { PrismaService } from '../../prisma/prisma.service';
import { ISeeder } from '../../common/seeds/base/seeder.base';

export class ServiceSeeder implements ISeeder {
  readonly name = 'service';

  constructor(private readonly prisma: PrismaService) {}

  async run() {
    console.log('🛠 Seeding services...');

    const hotels = await this.prisma.hotel.findMany();

    for (const hotel of hotels) {
      const services = [
        { name: 'Xonani tozalash', price: 0, description: 'Xonani tozalash va tartibga keltirish xizmati.' },
        { name: 'Texnik xizmat', price: 0, description: 'Elektr yoki santexnika muammolarini bartaraf etish.' },
        { name: 'Yangi sochiqlar', price: 0, description: 'Toza sochiqlar yetkazib berish.' },
        { name: 'Uyg\'otish xizmati', price: 0, description: 'Ertalab belgilangan vaqtda uyg\'otish.' }
      ];

      for (const s of services) {
        await this.prisma.service.create({
          data: {
            hotelId: hotel.id,
            ...s,
            rating: parseFloat((Math.random() * (5 - 4.5) + 4.5).toFixed(1)),
            reviewCount: Math.floor(Math.random() * 10) + 2
          }
        });
      }
    }

    console.log('✅ Services seeded successfully!');
  }
}

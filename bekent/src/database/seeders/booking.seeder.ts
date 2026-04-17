import { BaseSeeder } from '../../common/seeds/base/seeder.base';
import { faker } from '@faker-js/faker';

export class BookingSeeder extends BaseSeeder {
  readonly name = 'booking';

  async run(): Promise<void> {
    const users = await (this.prisma as any).user.findMany({ where: { role: 'GUEST' } });
    const rooms = await (this.prisma as any).room.findMany();

    if (users.length === 0 || rooms.length === 0) {
      this.logger.warn('Foydalanuvchilar yoki xonalar topilmadi. Booking seed qilib bo\'lmaydi.');
      return;
    }

    const bookingCount = 100;
    this.logger.log(`📅 Seeding ${bookingCount} bookings and payments...`);

    for (let i = 0; i < bookingCount; i++) {
      const user = faker.helpers.arrayElement(users) as any;
      const room = faker.helpers.arrayElement(rooms) as any;
      
      const checkIn = faker.date.future();
      const checkOut = new Date(checkIn);
      const stayDays = faker.number.int({ min: 1, max: 7 });
      checkOut.setDate(checkOut.getDate() + stayDays);

      const totalPrice = room.pricePerNight * stayDays;

      // 1. Bronni yaratish (Fikrni ichida emas, alohida yaratamiz)
      const booking = await (this.prisma as any).booking.create({
        data: {
          userId: user.id,
          roomId: room.id,
          checkInDate: checkIn,
          checkOutDate: checkOut,
          totalPrice,
          status: faker.helpers.arrayElement(['pending', 'confirmed', 'cancelled']),
          payments: {
            create: {
              amount: totalPrice,
              method: faker.helpers.arrayElement(['card', 'cash', 'paypal']),
              status: faker.helpers.arrayElement(['success', 'failed', 'pending']),
              transactionId: faker.string.alphanumeric(10).toUpperCase(),
            },
          },
        },
      });

      // 2. Agar tasodifiy ravishda fikr qoldirilishi kerak bo'lsa - alohida Review yaratamiz
      if (faker.datatype.boolean()) {
        await (this.prisma as any).review.create({
          data: {
            userId: user.id,
            hotelId: room.hotelId,
            rating: faker.number.int({ min: 1, max: 5 }),
            comment: faker.lorem.paragraph(),
          }
        });
      }
    }
    console.log(`✅ 100 Bookings, Payments and Reviews seeded!`);
  }
}

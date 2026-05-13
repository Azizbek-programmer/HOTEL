import { PrismaService } from '../../prisma/prisma.service';
import { ISeeder } from '../../common/seeds/base/seeder.base';
import { BookingStatus, PaymentStatus, PaymentMethod, TransactionStatus } from '@prisma/client';
import { faker } from '@faker-js/faker';

export class BookingSeeder implements ISeeder {
  readonly name = 'booking';

  constructor(private readonly prisma: PrismaService) {}

  async run() {
    console.log('📅 Seeding realistic bookings & payments...');

    const users = await this.prisma.user.findMany({ where: { role: 'GUEST' } });
    const rooms = await this.prisma.room.findMany();

    if (users.length === 0 || rooms.length === 0) {
      console.log('⚠️ No users or rooms found to create bookings.');
      return;
    }

    const bookingCount = 300; 
    const statuses = [
      { status: BookingStatus.confirmed, weight: 70 },
      { status: BookingStatus.pending, weight: 15 },
      { status: BookingStatus.cancelled, weight: 15 },
    ];

    const paymentMethods = Object.values(PaymentMethod);
    const paymentStatuses = [
      { status: PaymentStatus.paid, weight: 80 },
      { status: PaymentStatus.unpaid, weight: 15 },
      { status: PaymentStatus.refunded, weight: 5 },
    ];

    // Define absolute bounds to prevent "from > to" errors
    const pastBound = new Date();
    pastBound.setDate(pastBound.getDate() - 150);
    
    const futureBound = new Date();
    futureBound.setDate(futureBound.getDate() + 30);

    for (let i = 0; i < bookingCount; i++) {
      const user = faker.helpers.arrayElement(users);
      const room = faker.helpers.arrayElement(rooms);
      
      // Random check-in between -60 days and +10 days
      const checkInFrom = new Date();
      checkInFrom.setDate(checkInFrom.getDate() - 60);
      
      const futureLimit = new Date();
      futureLimit.setDate(futureLimit.getDate() + 10);

      const checkIn = faker.date.between({ 
        from: checkInFrom, 
        to: futureLimit 
      });

      const duration = faker.number.int({ min: 1, max: 7 });
      const checkOut = new Date(checkIn);
      checkOut.setDate(checkOut.getDate() + duration);

      const totalPrice = room.pricePerNight * duration;
      
      const pickedStatus = this.weightedRandom(statuses);
      const pickedPaymentStatus = this.weightedRandom(paymentStatuses);

      // createdAt must be before checkIn. 
      // We'll set it between (checkIn - 30 days) and checkIn.
      const createdFrom = new Date(checkIn);
      createdFrom.setDate(createdFrom.getDate() - 30);

      const booking = await this.prisma.booking.create({
        data: {
          userId: user.id,
          roomId: room.id,
          checkInDate: checkIn,
          checkOutDate: checkOut,
          totalPrice: totalPrice,
          status: pickedStatus,
          paymentStatus: pickedPaymentStatus,
          guestName: user.full_name,
          passportNumber: `${faker.string.alpha({ length: 2, casing: 'upper' })}${faker.string.numeric(7)}`,
          createdAt: faker.date.between({ 
            from: createdFrom, 
            to: new Date(checkIn.getTime() - 1000) // Ensure it's strictly before checkIn
          }),
        },
      });

      // --- NEW: Update Room Status if booking is active today ---
      const now = new Date();
      if (pickedStatus === BookingStatus.confirmed && checkIn <= now && checkOut >= now) {
        await this.prisma.room.update({
          where: { id: room.id },
          data: { status: 'occupied' }
        });
      }

      // Create payments for paid/refunded bookings
      if (pickedPaymentStatus !== PaymentStatus.unpaid) {
        const method = faker.helpers.arrayElement(paymentMethods);
        
        // Ensure some payments are "Today" for the dashboard
        let paidAt = pickedPaymentStatus === PaymentStatus.paid ? checkIn : null;
        if (i % 10 === 0 && pickedPaymentStatus === PaymentStatus.paid) {
           paidAt = now; // Force some today
        }

        await this.prisma.payment.create({
          data: {
            bookingId: booking.id,
            amount: totalPrice,
            method: method,
            status: pickedPaymentStatus === PaymentStatus.paid ? TransactionStatus.success : TransactionStatus.failed,
            transactionId: `TXN-${faker.string.alphanumeric(10).toUpperCase()}`,
            paidAt: paidAt,
            createdAt: paidAt || booking.createdAt,
          }
        });
      }

      // Update room booking count
      await this.prisma.room.update({
        where: { id: room.id },
        data: { bookingCount: { increment: 1 } }
      });
    }

    console.log(`✅ Successfully seeded ${bookingCount} realistic bookings!`);
  }

  private weightedRandom<T>(items: { status: T, weight: number }[]): T {
    const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
    let random = Math.random() * totalWeight;
    for (const item of items) {
      if (random < item.weight) return item.status;
      random -= item.weight;
    }
    return items[0].status;
  }
}

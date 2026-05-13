import { PrismaService } from '../../prisma/prisma.service';
import { ISeeder } from '../../common/seeds/base/seeder.base';
import { ReviewType } from '@prisma/client';
import { faker } from '@faker-js/faker';

export class ReviewSeeder implements ISeeder {
  readonly name = 'review';

  constructor(private readonly prisma: PrismaService) {}

  private readonly roomComments = [
    "The room was absolutely stunning! Very clean and comfortable.",
    "Breathtaking views from the window. Highly recommended!",
    "Great stay, but the AC was a bit loud.",
    "Perfect for a family trip. Kids loved the beds.",
    "Exceptional service and very neat room.",
    "A bit pricey but worth every penny.",
    "The interior design is world-class.",
    "Had a minor issue with the shower, but it was fixed quickly.",
    "Best sleep I've had in a long time. The mattress is amazing.",
    "Very spacious and well-lit. Perfect for work too."
  ];

  private readonly serviceComments = [
    "Amazing service! The staff was very helpful and professional.",
    "The spa treatment was out of this world.",
    "Dinner was delicious, Michelin star quality indeed.",
    "Airport transfer was smooth and punctual.",
    "The cleaning staff is very thorough.",
    "Had to wait a bit long for the room service, but the food was good.",
    "Very friendly atmosphere. Felt like home.",
    "Professional and polite staff. 10/10.",
    "The gym facilities are top-notch.",
    "Quick and efficient check-in process."
  ];

  async run() {
    console.log('⭐ Seeding dynamic reviews & refreshing ratings...');

    const now = new Date();
    const bookings = await this.prisma.booking.findMany({
      where: { 
        status: 'confirmed',
        checkOutDate: { lt: now } // Only review past bookings
      },
      include: { room: true },
    });

    for (const booking of bookings) {
      // Not every booking gets a review (approx 60% chance)
      if (Math.random() > 0.4) {
        // 1. Room Review
        await this.prisma.review.create({
          data: {
            userId: booking.userId,
            hotelId: booking.room.hotelId,
            roomId: booking.roomId,
            bookingId: booking.id,
            type: ReviewType.ROOM,
            rating: faker.number.int({ min: 3, max: 5 }), 
            comment: faker.helpers.arrayElement(this.roomComments),
            createdAt: faker.date.between({ 
              from: booking.checkOutDate, 
              to: new Date(now.getTime() + 1000) 
            }),
          }
        });

        // 2. Service Review
        if (Math.random() > 0.5) {
          const service = await this.prisma.service.findFirst({
            where: { hotelId: booking.room.hotelId },
            skip: Math.floor(Math.random() * 3)
          });

          if (service) {
            await this.prisma.review.create({
              data: {
                userId: booking.userId,
                hotelId: booking.room.hotelId,
                serviceId: service.id,
                bookingId: booking.id,
                type: ReviewType.SERVICE,
                rating: faker.number.int({ min: 4, max: 5 }),
                comment: faker.helpers.arrayElement(this.serviceComments),
                createdAt: faker.date.between({ from: booking.checkOutDate, to: now }),
              }
            });
          }
        }
      }
    }

    // Refresh all statistical fields
    await this.refreshAllRatings();

    console.log('✅ Dynamic reviews seeded and stats refreshed!');
  }

  private async refreshAllRatings() {
    // Rooms
    const rooms = await this.prisma.room.findMany();
    for (const room of rooms) {
      const agg = await this.prisma.review.aggregate({
        where: { roomId: room.id },
        _avg: { rating: true },
        _count: { rating: true }
      });
      await this.prisma.room.update({
        where: { id: room.id },
        data: { 
          rating: parseFloat((agg._avg.rating || 0).toFixed(1)), 
          reviewCount: agg._count.rating || 0 
        }
      });
    }

    // Services
    const services = await this.prisma.service.findMany();
    for (const service of services) {
      const agg = await this.prisma.review.aggregate({
        where: { serviceId: service.id },
        _avg: { rating: true },
        _count: { rating: true }
      });
      await this.prisma.service.update({
        where: { id: service.id },
        data: { 
          rating: parseFloat((agg._avg.rating || 0).toFixed(1)), 
          reviewCount: agg._count.rating || 0 
        }
      });
    }

    // Hotels
    const hotels = await this.prisma.hotel.findMany();
    for (const hotel of hotels) {
      const agg = await this.prisma.review.aggregate({
        where: { hotelId: hotel.id },
        _avg: { rating: true }
      });
      await this.prisma.hotel.update({
        where: { id: hotel.id },
        data: { rating: parseFloat((agg._avg.rating || 0).toFixed(1)) }
      });
    }
  }
}

import { PrismaService } from '../../prisma/prisma.service';
import { ISeeder } from '../../common/seeds/base/seeder.base';
import { faker } from '@faker-js/faker';

export class ServiceRequestSeeder implements ISeeder {
  readonly name = 'service_request';

  constructor(private readonly prisma: PrismaService) {}

  async run() {
    console.log('🛠 Seeding service requests & staff tasks...');

    const bookings = await this.prisma.booking.findMany({
      where: { status: 'confirmed' },
      include: { user: true, room: { include: { hotel: { include: { services: true } } } } }
    });

    const staff = await this.prisma.user.findMany({ where: { role: 'STAFF' } });

    if (bookings.length === 0 || staff.length === 0) {
      console.log('⚠️ No confirmed bookings or staff found to create service requests.');
      return;
    }

    const requestCount = 100;
    const statuses = ['pending', 'processing', 'completed', 'cancelled'];

    for (let i = 0; i < requestCount; i++) {
      const booking = faker.helpers.arrayElement(bookings);
      const services = booking.room.hotel.services;

      if (services.length === 0) continue;

      const service = faker.helpers.arrayElement(services);
      const status = faker.helpers.arrayElement(statuses);
      const assignedStaff = status !== 'pending' ? faker.helpers.arrayElement(staff) : null;

      const toDate = booking.checkOutDate > new Date() ? new Date() : booking.checkOutDate;
      const fromDate = booking.checkInDate < toDate ? booking.checkInDate : new Date(toDate.getTime() - 1000);

      const createdAt = faker.date.between({ 
        from: fromDate, 
        to: toDate 
      });

      const request = await this.prisma.serviceRequest.create({
        data: {
          bookingId: booking.id,
          serviceId: service.id,
          userId: booking.userId,
          status: status,
          staffId: assignedStaff?.id || null,
          createdAt: createdAt,
        }
      });

      // Also seed a notification for this request to feed the analytics
      await this.prisma.notification.create({
        data: {
          userId: booking.userId,
          title: `Service Request: ${service.name}`,
          message: `Your request for ${service.name} is now ${status}.`,
          isRead: status === 'completed',
          createdAt: createdAt
        }
      });
      
      // If completed, maybe add a review for the service
      if (status === 'completed' && Math.random() > 0.6) {
         await this.prisma.review.create({
           data: {
             userId: booking.userId,
             serviceId: service.id,
             bookingId: booking.id,
             type: 'SERVICE',
             rating: faker.number.int({ min: 3, max: 5 }),
             comment: faker.helpers.arrayElement([
               'Great service!',
               'Very professional.',
               'Prompt and polite.',
               'Exceeded expectations.',
               'Good value for money.'
             ]),
             createdAt: new Date(createdAt.getTime() + 3600000)
           }
         });
      }
    }

    console.log(`✅ Successfully seeded ${requestCount} service requests & notifications!`);
  }
}

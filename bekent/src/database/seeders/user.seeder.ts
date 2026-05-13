import { PrismaService } from '../../prisma/prisma.service';
import { ISeeder } from '../../common/seeds/base/seeder.base';
import { Role, Status } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { faker } from '@faker-js/faker';

export class UserSeeder implements ISeeder {
  readonly name = 'user';

  constructor(private readonly prisma: PrismaService) {}

  async run() {
    console.log('👥 Seeding diverse user base...');
    const passwordHash = await bcrypt.hash('password123', 10);

    let currentId = 1000;

    // 1. Super Admin (Always fixed for dev)
    await this.prisma.user.upsert({
      where: { email: 'admin@hotel.uz' },
      update: {},
      create: {
        full_name: 'Super Administrator',
        email: 'admin@hotel.uz',
        phone: '+998901234567',
        password_hash: passwordHash,
        role: Role.SUPERADMIN,
        status: Status.ACTIVE,
        is_verified: true,
        guestId: (currentId++).toString(),
      },
    });

    // 2. Regular Admins
    const adminCount = 3;
    for (let i = 1; i <= adminCount; i++) {
      const email = `admin${i}@hotel.com`;
      await this.prisma.user.upsert({
        where: { email },
        update: {},
        create: {
          full_name: faker.person.fullName(),
          email,
          phone: faker.phone.number(),
          password_hash: passwordHash,
          role: Role.ADMIN,
          status: Status.ACTIVE,
          is_verified: true,
          guestId: (currentId++).toString(),
        },
      });
    }

    // 3. Staff members (More varied)
    const staffCount = 10;
    for (let i = 1; i <= staffCount; i++) {
      const email = `staff${i}@hotel.com`;
      await this.prisma.user.upsert({
        where: { email },
        update: {},
        create: {
          full_name: faker.person.fullName(),
          email,
          phone: faker.phone.number(),
          password_hash: passwordHash,
          role: Role.STAFF,
          status: Status.ACTIVE,
          is_verified: true,
          guestId: (currentId++).toString(),
        },
      });
    }

    // 4. Guests (Increase to 50 for better analytics)
    const guestCount = 50;
    for (let i = 1; i <= guestCount; i++) {
      const email = faker.internet.email().toLowerCase();
      // Takrorlanmas bo'lishi uchun 6 xonali tasodifiy raqam beramiz
      const gId = faker.string.numeric(6); 
      
      await this.prisma.user.upsert({
        where: { email },
        update: {},
        create: {
          full_name: faker.person.fullName(),
          email,
          phone: faker.phone.number(),
          password_hash: passwordHash,
          role: Role.GUEST,
          status: faker.helpers.arrayElement([Status.ACTIVE, Status.ACTIVE, Status.ACTIVE, Status.BLOCKED]),
          is_verified: true,
          created_at: faker.date.past({ years: 1 }),
          guestId: gId,
        },
      });
    }

    console.log(`✅ Successfully seeded ${1 + adminCount + staffCount + guestCount} diverse users!`);
  }
}

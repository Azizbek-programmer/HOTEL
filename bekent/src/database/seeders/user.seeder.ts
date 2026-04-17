import { BaseSeeder } from '../../common/seeds/base/seeder.base';
import * as bcrypt from 'bcrypt';
import { Role } from '@prisma/client';
import { faker } from '@faker-js/faker';

export class UserSeeder extends BaseSeeder {
  readonly name = 'user';

  async run(): Promise<void> {
    const userCount = 50; // Jami 50 ta foydalanuvchi
    const password_hash = await bcrypt.hash('secret123', 10);

    this.logger.log(`👥 Seeding ${userCount} users...`);

    for (let i = 0; i < userCount; i++) {
      const email = faker.internet.email().toLowerCase();
      
      // Idempotency check
      const exists = await (this.prisma as any).user.findUnique({ where: { email } });
      if (exists) continue;

      await (this.prisma as any).user.create({
        data: {
          email,
          full_name: faker.person.fullName(),
          phone: faker.phone.number(),
          password_hash,
          role: faker.helpers.arrayElement([Role.GUEST, Role.STAFF]),
          is_verified: true,
        },
      });
    }
    console.log('✅ 50 Users seeded successfully');
  }
}

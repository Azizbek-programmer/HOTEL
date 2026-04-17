import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { Role } from '@prisma/client';

@Injectable()
export class DatabaseBootstrapService implements OnModuleInit {
  private readonly logger = new Logger(DatabaseBootstrapService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async onModuleInit() {
    await this.seedSuperAdmin();
  }

  private async seedSuperAdmin() {
    const email = this.config.get<string>('SUPER_ADMIN_EMAIL');
    const password = this.config.get<string>('SUPER_ADMIN_PASSWORD');
    const name = this.config.get<string>('SUPER_ADMIN_NAME') || 'Super Admin';

    if (!email || !password) {
      this.logger.error('CRITICAL: .env faylida Super Admin ma\'lumotlari yetishmayapti!');
      return;
    }

    const userModel = (this.prisma as any).user;

    // 1. Foydalanuvchi mavjudligini tekshirish
    const existingUser = await userModel.findUnique({
      where: { email },
    });

    const hashedPassword = await bcrypt.hash(password, 10);

    // 2. Agar foydalanuvchi bo'lsa, lekin roli SUPERADMIN bo'lmasa - yangilaymiz
    if (existingUser) {
      if (existingUser.role !== 'SUPERADMIN') {
        await userModel.update({
          where: { email },
          data: { role: 'SUPERADMIN' as any },
        });
        this.logger.log(`🔄 Mavjud foydalanuvchi roli SUPERADMIN ga yangilandi: ${email}`);
      } else {
        this.logger.log(`✅ Super Admin (${email}) allaqachon to'g'ri sozlangan.`);
      }
      return;
    }

    // 3. Agar foydalanuvchi umuman bo'lmasa - yangi SUPERADMIN yaratamiz
    try {
      await userModel.create({
        data: {
          full_name: name,
          email,
          password_hash: hashedPassword,
          role: 'SUPERADMIN' as any, // Majburiy string cast
          is_verified: true,
        },
      });
      this.logger.log(`🚀 YANGI SUPER ADMIN yaratildi: ${email}`);
    } catch (error) {
      this.logger.error('Super Admin yaratishda xato:', error.message);
    }
  }
}

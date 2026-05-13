import {
  Injectable,
  Logger,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(private readonly prisma: PrismaService) {}

  // Parolni response'dan olib tashlash uchun select
  private readonly userSelect: Prisma.UserSelect = {
    id: true,
    full_name: true,
    email: true,
    phone: true,
    role: true,
    status: true,
    is_verified: true,
    guestId: true,
    created_at: true,
    updated_at: true,
    bookings: {
      select: { passportNumber: true }
    }
  };

  // CREATE
  async create(dto: CreateUserDto) {
    // Email mavjudligini tekshirish
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException(`Bu email allaqachon ro'yxatdan o'tgan: ${dto.email}`);
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        full_name: dto.full_name,
        email: dto.email,
        phone: dto.phone,
        password_hash: hashedPassword,
        role: dto.role,
        status: dto.status,
        is_verified: true,
      },
      select: this.userSelect,
    });

    this.logger.log(`User yaratildi: ${user.email}`);
    return user;
  }

  // GET ALL
  async findAll(search?: string) {
    const where: Prisma.UserWhereInput = {};
    
    if (search) {
      where.OR = [
        { full_name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    return this.prisma.user.findMany({
      where,
      select: this.userSelect,
      orderBy: { created_at: 'desc' },
    });
  }

  // GET ONE
  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: this.userSelect,
    });

    if (!user) {
      throw new NotFoundException(`User topilmadi: ${id}`);
    }

    return user;
  }

  // GET SUPPORT (Admins & Staff for chat)
  async getSupportContacts() {
    return this.prisma.user.findMany({
      where: {
        role: {
          in: ['ADMIN', 'STAFF', 'SUPERADMIN'],
        },
      },
      select: this.userSelect,
      orderBy: { role: 'asc' },
    });
  }

  // UPDATE
  async update(id: string, dto: UpdateUserDto) {
    // User mavjudligini tekshirish
    await this.findOne(id);

    // Agar email o'zgartirilayotgan bo'lsa, boshqa userda borligini tekshirish
    if (dto.email) {
      const existingUser = await this.prisma.user.findFirst({
        where: {
          email: dto.email,
          NOT: { id },
        },
      });

      if (existingUser) {
        throw new ConflictException(`Bu email allaqachon band: ${dto.email}`);
      }
    }

    // Update uchun data tayyorlash
    const data: Prisma.UserUpdateInput = {};
    
    if (dto.full_name !== undefined) data.full_name = dto.full_name;
    if (dto.email !== undefined) data.email = dto.email;
    if (dto.phone !== undefined) data.phone = dto.phone;
    if (dto.role !== undefined) data.role = dto.role;
    if (dto.status !== undefined) data.status = dto.status;
    if (dto.password) {
      data.password_hash = await bcrypt.hash(dto.password, 10);
    }

    const user = await this.prisma.user.update({
      where: { id },
      data,
      select: this.userSelect,
    });

    this.logger.log(`User yangilandi: ${user.email}`);
    return user;
  }

  // DELETE
  async remove(id: string) {
    // User mavjudligini tekshirish
    await this.findOne(id);

    await this.prisma.user.delete({
      where: { id },
    });

    this.logger.log(`User o'chirildi: ${id}`);
    return { message: `User muvaffaqiyatli o'chirildi` };
  }

  // GET STAFF WORK DETAILS
  async getStaffWorkDetails(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        full_name: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        created_at: true,
        handledTasks: {
          orderBy: { createdAt: 'desc' },
          include: {
            service: true,
            booking: {
              include: {
                room: true
              }
            }
          }
        }
      }
    });

    if (!user) throw new NotFoundException('Xodim topilmadi');

    // Statistika hisoblash
    const totalTasks = user.handledTasks.length;
    const completedTasks = user.handledTasks.filter(t => t.status === 'completed').length;
    const pendingTasks = user.handledTasks.filter(t => t.status === 'pending' || t.status === 'processing').length;

    // Sanalar bo'yicha guruhlash (Work Log)
    const workLog: Record<string, { tasks: any[], summary: string }> = {};
    
    user.handledTasks.forEach(task => {
      // Mahalliy vaqt bo'yicha sanani olish (YYYY-MM-DD)
      const date = new Date(task.createdAt).toLocaleDateString('en-CA'); 
      
      if (!workLog[date]) {
        workLog[date] = { tasks: [], summary: '' };
      }
      workLog[date].tasks.push(task);
    });

    // Har bir kun uchun qisqacha summary yasash (masalan: "3 tasks")
    Object.keys(workLog).forEach(date => {
      const dayTasks = workLog[date].tasks;
      const cleanCount = dayTasks.filter(t => t.service?.name.toLowerCase().includes('clean')).length;
      const foodCount = dayTasks.filter(t => t.service?.name.toLowerCase().includes('food')).length;
      const otherCount = dayTasks.length - (cleanCount + foodCount);
      
      let summary = `${dayTasks.length} ta topshiriq`;
      const details: string[] = [];
      if (cleanCount > 0) details.push(`${cleanCount} tozalash`);
      if (foodCount > 0) details.push(`${foodCount} taom`);
      if (otherCount > 0) details.push(`${otherCount} boshqa`);
      
      if (details.length > 0) summary += ` (${details.join(', ')})`;
      workLog[date].summary = summary;
    });

    return {
      profile: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
        joinedAt: user.created_at
      },
      stats: {
        totalTasks,
        completedTasks,
        pendingTasks,
        successRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
      },
      workLog
    };
  }
}
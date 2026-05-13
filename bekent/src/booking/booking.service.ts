import { Injectable, NotFoundException, BadRequestException, Logger, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { UpdateBookingStatusDto } from './dto/update-booking-status.dto';
import { UpdatePaymentStatusDto } from './dto/update-payment-status.dto';
import { BookingStatus, PaymentStatus } from '@prisma/client';

@Injectable()
export class BookingService {
  private readonly logger = new Logger(BookingService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateBookingDto) {
    const checkIn = new Date(dto.checkInDate);
    const checkOut = new Date(dto.checkOutDate);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (checkIn >= checkOut) throw new BadRequestException('Check-out date must be after check-in date');
    if (checkIn < today) throw new BadRequestException('Check-in date cannot be in the past');

    return this.prisma.$transaction(async (tx) => {
      // 1. Check room
      const room = await tx.room.findUnique({ where: { id: dto.roomId } });
      if (!room) throw new NotFoundException(`Room with ID ${dto.roomId} not found`);
      if (room.status === 'maintenance') throw new BadRequestException('Room is currently under maintenance');

      // 2. Overlap check
      const overlapping = await tx.booking.findFirst({
        where: {
          roomId: dto.roomId,
          status: { not: 'cancelled' },
          AND: [
            { checkInDate: { lt: checkOut } },
            { checkOutDate: { gt: checkIn } },
          ],
        },
      });
      if (overlapping) throw new BadRequestException('Room is already booked for these dates');

      // Hisoblash: Necha kunligiga qarab haqiqiy summani chiqarish
      const msPerNight = 1000 * 60 * 60 * 24;
      const nights = Math.max(1, Math.ceil((checkOut.getTime() - checkIn.getTime()) / msPerNight));
      const calculatedTotalPrice = nights * room.pricePerNight;

      // 3. Create booking
      const booking = await tx.booking.create({
        data: {
          userId,
          roomId: dto.roomId,
          checkInDate: checkIn,
          checkOutDate: checkOut,
          totalPrice: calculatedTotalPrice,
          guestName: dto.guestName,
          passportNumber: dto.passportNumber,
          status: 'pending',
          paymentStatus: 'unpaid',
        },
        include: { room: { include: { hotel: true } } },
      });

      // 4. Create notification
      await tx.notification.create({
        data: {
          userId,
          title: 'Booking yaratildi',
          message: `${booking.room?.hotel?.name || 'Hotel'}da xona band qilindi. Status: pending`,
        },
      });

      this.logger.log(`Booking created: ${booking.id}`);
      return booking;
    });
  }

  async findAll(userId?: string) {
    return this.prisma.booking.findMany({
      where: userId ? { userId } : {},
      include: {
        room: { include: { hotel: { select: { name: true } }, images: true } },
        user: { select: { full_name: true, email: true } },
        payments: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, userId?: string, role?: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: { 
        room: { include: { hotel: true } }, 
        user: true, 
        payments: true 
      },
    });

    if (!booking) throw new NotFoundException(`Booking ID ${id} not found`);
    
    if (userId && role !== 'ADMIN' && role !== 'STAFF' && booking.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return booking;
  }

  async update(id: string, dto: UpdateBookingDto) {
    await this.findOne(id);
    
    const data: any = { ...dto };
    if (dto.checkInDate) data.checkInDate = new Date(dto.checkInDate);
    if (dto.checkOutDate) data.checkOutDate = new Date(dto.checkOutDate);

    return this.prisma.booking.update({ where: { id }, data });
  }

  async updateStatus(id: string, dto: UpdateBookingStatusDto) {
    const booking = await this.findOne(id);

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.booking.update({
        where: { id },
        data: { status: dto.status },
      });

      // Status o'zgarganda xabarnoma yuborish
      await tx.notification.create({
        data: {
          userId: booking.userId,
          title: 'Booking status o\'zgardi',
          message: `Sizning broningiz holati: ${dto.status} ga o'zgardi.`,
        },
      });

      // Agar confirmed bo'lsa, xonani 'occupied' qilish va bookingCount'ni oshirish
      if (dto.status === 'confirmed') {
        await tx.room.update({
          where: { id: booking.roomId },
          data: { 
            status: 'occupied',
            bookingCount: { increment: 1 } 
          }
        });
      } else if (dto.status === 'cancelled') {
        await tx.room.update({
          where: { id: booking.roomId },
          data: { status: 'available' }
        });
      }

      return updated;
    });
  }

  async updatePaymentStatus(id: string, dto: UpdatePaymentStatusDto) {
    await this.findOne(id);
    return this.prisma.booking.update({
      where: { id },
      data: { paymentStatus: dto.paymentStatus },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.booking.delete({ where: { id } });
    return { message: 'Booking deleted' };
  }
}

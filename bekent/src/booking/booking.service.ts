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

    if (checkIn >= checkOut) throw new BadRequestException('Check-out date must be after check-in date');
    if (checkIn < new Date()) throw new BadRequestException('Check-in date cannot be in the past');

    return (this.prisma as any).$transaction(async (tx: any) => {
      // 1. Check room
      const room = await tx.room.findUnique({ where: { id: dto.roomId } });
      if (!room) throw new NotFoundException(`Room with ID ${dto.roomId} not found`);
      if (room.status !== 'available') throw new BadRequestException('Room is not available');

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

      // 3. Create booking
      const booking = await tx.booking.create({
        data: {
          userId,
          roomId: dto.roomId,
          checkInDate: checkIn,
          checkOutDate: checkOut,
          totalPrice: dto.totalPrice,
          status: 'pending' as BookingStatus,
          paymentStatus: 'unpaid' as PaymentStatus,
        },
        include: { room: { include: { hotel: true } } },
      });

      // 4. Create notification
      if (tx.notification) {
        await tx.notification.create({
          data: {
            userId,
            title: 'Booking yaratildi',
            message: `${(booking as any).room?.hotel?.name || 'Hotel'}da xona band qilindi. Status: pending`,
          },
        });
      }

      this.logger.log(`Booking created: ${booking.id}`);
      return booking;
    });
  }

  async findAll(userId?: string) {
    return (this.prisma as any).booking.findMany({
      where: userId ? { userId } : {},
      include: {
        room: { include: { hotel: { select: { name: true } } } },
        user: { select: { full_name: true, email: true } },
        payments: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, userId?: string, role?: string) {
    const booking = await (this.prisma as any).booking.findUnique({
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

    return (this.prisma as any).booking.update({ where: { id }, data });
  }

  async updateStatus(id: string, dto: UpdateBookingStatusDto) {
    const booking = await this.findOne(id);

    return (this.prisma as any).$transaction(async (tx: any) => {
      const updated = await tx.booking.update({
        where: { id },
        data: { status: dto.status },
      });

      if (tx.notification) {
        await tx.notification.create({
          data: {
            userId: booking.userId,
            title: 'Status o\'zgardi',
            message: `Booking holati: ${dto.status}`,
          },
        });
      }

      const roomStatus = dto.status === 'confirmed' ? 'occupied' : dto.status === 'cancelled' ? 'available' : undefined;
      if (roomStatus) {
        await tx.room.update({ where: { id: (booking as any).roomId }, data: { status: roomStatus } });
      }

      return updated;
    });
  }

  async updatePaymentStatus(id: string, dto: UpdatePaymentStatusDto) {
    await this.findOne(id);
    return (this.prisma as any).booking.update({
      where: { id },
      data: { paymentStatus: dto.paymentStatus },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    await (this.prisma as any).booking.delete({ where: { id } });
    return { message: 'Booking deleted' };
  }
}

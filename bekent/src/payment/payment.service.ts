import { Injectable, NotFoundException, Logger, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { UpdateTransactionStatusDto } from './dto/update-transaction-status.dto';

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(user: any, dto: CreatePaymentDto) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: dto.bookingId },
    });
    if (!booking) throw new NotFoundException('Booking not found');

    if (user.role === 'GUEST' && booking.userId !== user.sub) {
      throw new ForbiddenException('Siz faqat o\'zingizning bronlaringiz uchun to\'lov qila olasiz');
    }

    if (booking.paymentStatus === 'paid') {
      throw new BadRequestException('Ushbu bron uchun allaqachon to\'lov amalga oshirilgan!');
    }

    if (dto.amount < booking.totalPrice) {
      throw new BadRequestException(`Kiritilgan mablag' yetarli emas! Siz ${dto.amount} kiritdingiz, lekin umumiy narx ${booking.totalPrice} bo'lishi kerak.`);
    }

    return this.prisma.$transaction(async (tx) => {
      const payment = await tx.payment.create({
        data: {
          ...dto,
          status: 'success',
          paidAt: new Date(),
        },
        include: { booking: true },
      });

      const updatedBooking = await tx.booking.update({
        where: { id: booking.id },
        data: { 
          paymentStatus: 'paid',
          status: 'confirmed'
        },
      });

      await tx.room.update({
        where: { id: booking.roomId },
        data: { 
          status: 'occupied',
          bookingCount: { increment: 1 }
        },
      });

      await tx.notification.create({
        data: {
          userId: booking.userId,
          title: 'To\'lov muvaffaqiyatli qabul qilindi',
          message: `Sizning to'lovingiz qabul qilindi va ${booking.id.substring(0,8)} raqamli xona bron qilindi.`,
        },
      });

      return payment;
    });
  }

  async findAll(bookingId?: string) {
    return this.prisma.payment.findMany({
      where: bookingId ? { bookingId } : {},
      include: { booking: { select: { id: true, totalPrice: true, userId: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id },
      include: { booking: true },
    });
    if (!payment) throw new NotFoundException(`Payment ${id} not found`);
    return payment;
  }

  async update(id: string, dto: UpdatePaymentDto) {
    await this.findOne(id);
    return this.prisma.payment.update({
      where: { id },
      data: dto,
    });
  }

  async updateTransactionStatus(id: string, dto: UpdateTransactionStatusDto) {
    const payment = await this.findOne(id);

    return this.prisma.$transaction(async (tx) => {
      const updatedPayment = await tx.payment.update({
        where: { id },
        data: {
          status: dto.status,
          paidAt: dto.status === 'success' ? new Date() : undefined,
        },
      });

      if (dto.status === 'success') {
        const booking = await tx.booking.update({
          where: { id: payment.bookingId },
          data: { 
            paymentStatus: 'paid',
            status: 'confirmed'
          },
        });

        await tx.room.update({
          where: { id: booking.roomId },
          data: { 
            status: 'occupied',
            bookingCount: { increment: 1 }
          },
        });

        if (tx.notification) {
          await tx.notification.create({
            data: {
              userId: booking.userId,
              title: 'To\'lov tasdiqlandi',
              message: `Booking (ID: ${booking.id}) tasdiqlandi.`,
            },
          });
        }
      }

      return updatedPayment;
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.payment.delete({ where: { id } });
    return { message: 'Deleted' };
  }
}

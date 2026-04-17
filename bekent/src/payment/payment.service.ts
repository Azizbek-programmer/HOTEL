import { Injectable, NotFoundException, Logger, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { UpdateTransactionStatusDto } from './dto/update-transaction-status.dto';

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreatePaymentDto) {
    const booking = await (this.prisma as any).booking.findUnique({
      where: { id: dto.bookingId },
    });
    if (!booking) throw new NotFoundException('Booking not found');

    return (this.prisma as any).payment.create({
      data: dto,
      include: { booking: true },
    });
  }

  async findAll(bookingId?: string) {
    return (this.prisma as any).payment.findMany({
      where: bookingId ? { bookingId } : {},
      include: { booking: { select: { id: true, totalPrice: true, userId: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const payment = await (this.prisma as any).payment.findUnique({
      where: { id },
      include: { booking: true },
    });
    if (!payment) throw new NotFoundException(`Payment ${id} not found`);
    return payment;
  }

  async update(id: string, dto: UpdatePaymentDto) {
    await this.findOne(id);
    return (this.prisma as any).payment.update({
      where: { id },
      data: dto,
    });
  }

  async updateTransactionStatus(id: string, dto: UpdateTransactionStatusDto) {
    const payment = await this.findOne(id);

    return (this.prisma as any).$transaction(async (tx: any) => {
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
          data: { status: 'occupied' },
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
    await (this.prisma as any).payment.delete({ where: { id } });
    return { message: 'Deleted' };
  }
}

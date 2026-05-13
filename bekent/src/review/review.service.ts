import { Injectable, NotFoundException, BadRequestException, Logger, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { ReviewType } from '@prisma/client';

@Injectable()
export class ReviewService {
  private readonly logger = new Logger(ReviewService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateReviewDto) {
    // 1. Bookingni tekshirish (Faqat booking qilganlar yozishi mumkin)
    const booking = await this.prisma.booking.findUnique({
      where: { id: dto.bookingId },
      include: { room: true }
    });

    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.userId !== userId) throw new BadRequestException('You can only review your own bookings');
    if (booking.status !== 'confirmed') throw new BadRequestException('You can only review confirmed bookings');

    // 2. Turiga qarab tekshirish
    if (dto.type === ReviewType.ROOM) {
      if (!dto.roomId) throw new BadRequestException('roomId is required for ROOM review');
      const room = await this.prisma.room.findUnique({ where: { id: dto.roomId } });
      if (!room) throw new NotFoundException('Room not found');
    } else if (dto.type === ReviewType.SERVICE) {
      if (!dto.serviceId) throw new BadRequestException('serviceId is required for SERVICE review');
      const service = await this.prisma.service.findUnique({ where: { id: dto.serviceId } });
      if (!service) throw new NotFoundException('Service not found');
    }

    return this.prisma.$transaction(async (tx) => {
      const existingReview = await tx.review.findFirst({
        where: { userId, bookingId: dto.bookingId, type: dto.type },
      });

      if (existingReview) throw new BadRequestException('You already reviewed this booking');

      const review = await tx.review.create({
        data: { ...dto, userId },
        include: { user: { select: { id: true, full_name: true } } },
      });

      // Reytinglarni yangilash
      if (dto.hotelId) await this.updateEntityRating('hotel', dto.hotelId, tx);
      if (dto.roomId) await this.updateEntityRating('room', dto.roomId, tx);
      if (dto.serviceId) await this.updateEntityRating('service', dto.serviceId, tx);

      return review;
    });
  }

  async findAll(hotelId?: string, roomId?: string, serviceId?: string, type?: ReviewType) {
    const where: any = {};
    if (hotelId) where.hotelId = hotelId;
    if (roomId) where.roomId = roomId;
    if (serviceId) where.serviceId = serviceId;
    if (type) where.type = type;

    return this.prisma.review.findMany({
      where,
      include: {
        user: { select: { id: true, full_name: true } },
        room: { select: { id: true, roomNumber: true } },
        service: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const review = await this.prisma.review.findUnique({
      where: { id },
      include: { 
        user: { select: { id: true, full_name: true } }, 
        hotel: true,
        room: true,
        service: true
      },
    });

    if (!review) throw new NotFoundException('Review not found');
    return review;
  }

  async update(id: string, userId: string, dto: UpdateReviewDto) {
    const review = await this.findOne(id);
    if (review.userId !== userId) throw new BadRequestException('No access');

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.review.update({
        where: { id },
        data: dto,
      });

      if (review.hotelId) await this.updateEntityRating('hotel', review.hotelId, tx);
      if (review.roomId) await this.updateEntityRating('room', review.roomId, tx);
      if (review.serviceId) await this.updateEntityRating('service', review.serviceId, tx);

      return updated;
    });
  }

  async remove(id: string, userId: string, userRole: string) {
    const review = await this.prisma.review.findUnique({ where: { id } });
    if (!review) throw new NotFoundException('Review not found');
    if (review.userId !== userId && userRole !== 'ADMIN') throw new BadRequestException('No access');

    return this.prisma.$transaction(async (tx) => {
      await tx.review.delete({ where: { id } });

      if (review.hotelId) await this.updateEntityRating('hotel', review.hotelId, tx);
      if (review.roomId) await this.updateEntityRating('room', review.roomId, tx);
      if (review.serviceId) await this.updateEntityRating('service', review.serviceId, tx);

      return { message: 'Review deleted successfully' };
    });
  }

  private async updateEntityRating(entity: 'hotel' | 'room' | 'service', id: string, tx: any) {
    const where: any = {};
    if (entity === 'hotel') where.hotelId = id;
    if (entity === 'room') where.roomId = id;
    if (entity === 'service') where.serviceId = id;

    const aggregate = await tx.review.aggregate({
      where,
      _avg: { rating: true },
      _count: { rating: true },
    });

    const avg = aggregate._avg.rating || 0;
    const count = aggregate._count.rating || 0;

    const data: any = {
      rating: parseFloat(avg.toFixed(1)),
      reviewCount: count,
    };

    if (entity === 'hotel') await tx.hotel.update({ where: { id }, data: { rating: data.rating } });
    if (entity === 'room') await tx.room.update({ where: { id }, data });
    if (entity === 'service') await tx.service.update({ where: { id }, data });
  }
}

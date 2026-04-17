import { Injectable, NotFoundException, BadRequestException, Logger, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';

@Injectable()
export class ReviewService {
  private readonly logger = new Logger(ReviewService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateReviewDto) {
    const hotel = await this.prisma.hotel.findUnique({ where: { id: dto.hotelId } });
    if (!hotel) throw new NotFoundException('Hotel not found');

    return (this.prisma as any).$transaction(async (tx: any) => {
      const existingReview = await tx.review.findFirst({
        where: { userId, hotelId: dto.hotelId },
      });

      if (existingReview) throw new BadRequestException('Already reviewed');

      const review = await tx.review.create({
        data: { ...dto, userId },
        include: { user: { select: { id: true, full_name: true } } },
      });

      await this.updateHotelRating(dto.hotelId, tx);
      return review;
    });
  }

  async findAll(hotelId?: string) {
    return (this.prisma as any).review.findMany({
      where: hotelId ? { hotelId } : {},
      include: {
        user: { select: { id: true, full_name: true } },
        hotel: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const review = await (this.prisma as any).review.findUnique({
      where: { id },
      include: { user: { select: { id: true, full_name: true } }, hotel: { select: { id: true, name: true } } },
    });

    if (!review) throw new NotFoundException('Review not found');
    return review;
  }

  async update(id: string, userId: string, dto: UpdateReviewDto) {
    const review = await this.findOne(id);
    if (review.userId !== userId) throw new ForbiddenException('No access');

    return (this.prisma as any).$transaction(async (tx: any) => {
      const updated = await tx.review.update({
        where: { id },
        data: dto,
      });
      await this.updateHotelRating(review.hotelId, tx);
      return updated;
    });
  }

  async remove(id: string, userId: string, userRole: string) {
    const review = await this.findOne(id);
    if (review.userId !== userId && userRole !== 'ADMIN') throw new ForbiddenException('No access');

    return (this.prisma as any).$transaction(async (tx: any) => {
      await tx.review.delete({ where: { id } });
      await this.updateHotelRating(review.hotelId, tx);
      return { message: 'Deleted' };
    });
  }

  private async updateHotelRating(hotelId: string, tx: any) {
    const result = await tx.review.aggregate({
      where: { hotelId },
      _avg: { rating: true },
    });
    const avg = result._avg.rating || 0;
    await tx.hotel.update({
      where: { id: hotelId },
      data: { rating: parseFloat(avg.toFixed(1)) },
    });
  }
}

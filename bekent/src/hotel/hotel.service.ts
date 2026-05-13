import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateHotelDto } from './dto/create-hotel.dto';
import { UpdateHotelDto } from './dto/update-hotel.dto';

@Injectable()
export class HotelService {
  private readonly logger = new Logger(HotelService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateHotelDto) {
    const hotel = await this.prisma.hotel.create({
      data: {
        ...dto,
        checkInTime: new Date(dto.checkInTime),
        checkOutTime: new Date(dto.checkOutTime),
      },
    });

    this.logger.log(`Hotel created: ${hotel.name} (${hotel.id})`);
    return hotel;
  }


  async findAll() {
    return this.prisma.hotel.findMany({
      include: {
        rooms: true,
        reviews: { select: { rating: true } },
        services: true,
      },
      orderBy: { rating: 'desc' },
    });
  }

  async findOne(id: string) {
    const hotel = await this.prisma.hotel.findUnique({
      where: { id },
      include: {
        rooms: {
          include: { images: true },
        },
        reviews: {
          include: {
            user: { select: { id: true, full_name: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
        services: true,
      },
    });

    if (!hotel) {
      throw new NotFoundException(`Hotel not found: ${id}`);
    }

    return hotel;
  }

  async update(id: string, dto: UpdateHotelDto) {
    await this.findOne(id);

    const data: any = { ...dto };
    if (dto.checkInTime) data.checkInTime = new Date(dto.checkInTime);
    if (dto.checkOutTime) data.checkOutTime = new Date(dto.checkOutTime);

    const hotel = await this.prisma.hotel.update({
      where: { id },
      data,
    });

    this.logger.log(`Hotel updated: ${hotel.name} (${hotel.id})`);
    return hotel;
  }

  async remove(id: string) {
    await this.findOne(id);

    await this.prisma.hotel.delete({
      where: { id },
    });

    this.logger.log(`Hotel deleted: ${id}`);
    return { message: 'Hotel successfully deleted' };
  }
}

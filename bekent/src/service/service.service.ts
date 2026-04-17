import { Injectable, NotFoundException, Logger, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';

@Injectable()
export class ServiceService {
  private readonly logger = new Logger(ServiceService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateServiceDto) {
    const hotel = await this.prisma.hotel.findUnique({ where: { id: dto.hotelId } });
    if (!hotel) throw new NotFoundException('Hotel not found');

    return (this.prisma as any).service.create({
      data: dto,
      include: { hotel: { select: { name: true } } },
    });
  }

  async findAll(hotelId?: string) {
    return (this.prisma as any).service.findMany({
      where: hotelId ? { hotelId } : {},
      include: { hotel: { select: { name: true } } },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const service = await (this.prisma as any).service.findUnique({
      where: { id },
      include: { hotel: true },
    });
    if (!service) throw new NotFoundException('Service not found');
    return service;
  }

  async update(id: string, dto: UpdateServiceDto) {
    await this.findOne(id);
    if (dto.hotelId) {
      const hotel = await this.prisma.hotel.findUnique({ where: { id: dto.hotelId } });
      if (!hotel) throw new NotFoundException('Hotel not found');
    }
    return (this.prisma as any).service.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findOne(id);
    return (this.prisma as any).service.delete({ where: { id } });
  }
}

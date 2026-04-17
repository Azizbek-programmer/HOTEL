import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { UpdateRoomStatusDto } from './dto/update-room-status.dto';

@Injectable()
export class RoomService {
  private readonly logger = new Logger(RoomService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateRoomDto) {
    const hotel = await this.prisma.hotel.findUnique({ where: { id: dto.hotelId } });
    if (!hotel) {
      throw new NotFoundException(`Hotel not found: ${dto.hotelId}`);
    }

    const room = await this.prisma.room.create({
      data: dto,
      include: { hotel: { select: { id: true, name: true } } },
    });

    this.logger.log(`Room created: ${room.roomNumber} in hotel ${hotel.name}`);
    return room;
  }

  async findAll(hotelId?: string) {
    const where = hotelId ? { hotelId } : {};

    return this.prisma.room.findMany({
      where,
      include: {
        hotel: { select: { id: true, name: true } },
        images: true,
      },
      orderBy: { roomNumber: 'asc' },
    });
  }

  async findOne(id: string) {
    const room = await this.prisma.room.findUnique({
      where: { id },
      include: {
        hotel: true,
        bookings: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        images: true,
      },
    });

    if (!room) {
      throw new NotFoundException(`Room not found: ${id}`);
    }

    return room;
  }

  async update(id: string, dto: UpdateRoomDto) {
    await this.findOne(id);

    if (dto.hotelId) {
      const hotel = await this.prisma.hotel.findUnique({ where: { id: dto.hotelId } });
      if (!hotel) {
        throw new BadRequestException(`Hotel not found: ${dto.hotelId}`);
      }
    }

    const room = await this.prisma.room.update({
      where: { id },
      data: dto,
    });

    this.logger.log(`Room updated: ${room.roomNumber} (${room.id})`);
    return room;
  }

  async updateStatus(id: string, dto: UpdateRoomStatusDto) {
    await this.findOne(id);

    const room = await this.prisma.room.update({
      where: { id },
      data: { status: dto.status },
    });

    this.logger.log(`Room status updated: ${room.roomNumber} -> ${dto.status}`);
    return room;
  }

  async remove(id: string) {
    await this.findOne(id);

    await this.prisma.room.delete({
      where: { id },
    });

    this.logger.log(`Room deleted: ${id}`);
    return { message: 'Room successfully deleted' };
  }
}

import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { UpdateRoomStatusDto } from './dto/update-room-status.dto';
import { RoomCategory, RoomStatus } from '@prisma/client';

@Injectable()
export class RoomService {
  private readonly logger = new Logger(RoomService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateRoomDto) {
    const { images, ...roomData } = dto;
    const hotel = await this.prisma.hotel.findUnique({ where: { id: roomData.hotelId } });
    if (!hotel) {
      throw new NotFoundException(`Hotel not found: ${roomData.hotelId}`);
    }

    const room = await this.prisma.room.create({
      data: {
        ...roomData,
        ...(images && images.length > 0 ? { images: { create: images } } : {})
      },
      include: { hotel: { select: { id: true, name: true } } },
    });

    this.logger.log(`Room created: ${room.roomNumber} in hotel ${hotel.name}`);
    return room;
  }

  async findAll(hotelId?: string, category?: RoomCategory, status?: RoomStatus) {
    const where: any = {};
    if (hotelId) where.hotelId = hotelId;
    if (category) where.category = category;
    if (status) where.status = status;

    return this.prisma.room.findMany({
      where,
      include: {
        hotel: { select: { id: true, name: true } },
        images: { orderBy: { order: 'asc' } },
        _count: { select: { reviews: true } }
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
          take: 5,
        },
        images: { orderBy: { order: 'asc' } },
        reviews: {
          include: { user: { select: { id: true, full_name: true } } },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        _count: { select: { bookings: true, reviews: true } }
      },
    });

    if (!room) {
      throw new NotFoundException(`Room not found: ${id}`);
    }

    return room;
  }

  async update(id: string, dto: UpdateRoomDto) {
    await this.findOne(id);
    const { images, ...updateData } = dto;

    if (updateData.hotelId) {
      const hotel = await this.prisma.hotel.findUnique({ where: { id: updateData.hotelId } });
      if (!hotel) {
        throw new BadRequestException(`Hotel not found: ${updateData.hotelId}`);
      }
    }

    if (images) {
      await this.prisma.roomImage.deleteMany({ where: { roomId: id } });
      if (images.length > 0) {
        await this.prisma.roomImage.createMany({
          data: images.map(img => ({ ...img, roomId: id }))
        });
      }
    }

    const room = await this.prisma.room.update({
      where: { id },
      data: updateData,
    });

    this.logger.log(`Room updated: ${room.roomNumber} (${room.id})`);
    return room;
  }

  async updateStatus(id: string, dto: UpdateRoomStatusDto) {
    await this.findOne(id);

    const updateData: any = {};
    if (dto.status) updateData.status = dto.status;
    if (dto.serviceStatus) updateData.serviceStatus = dto.serviceStatus;

    if (Object.keys(updateData).length === 0) {
      throw new BadRequestException('No status provided to update');
    }

    const room = await this.prisma.room.update({
      where: { id },
      data: updateData,
    });

    this.logger.log(`Room status updated: ${room.roomNumber} -> Status: ${dto.status || room.status}, Service: ${dto.serviceStatus || room.serviceStatus}`);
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

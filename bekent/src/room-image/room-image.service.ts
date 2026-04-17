import { Injectable, NotFoundException, Logger, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRoomImageDto } from './dto/create-room-image.dto';
import { UpdateRoomImageDto } from './dto/update-room-image.dto';

@Injectable()
export class RoomImageService {
  private readonly logger = new Logger(RoomImageService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateRoomImageDto) {
    const room = await this.prisma.room.findUnique({ where: { id: dto.roomId } });
    if (!room) throw new NotFoundException('Room not found');

    return (this.prisma as any).$transaction(async (tx: any) => {
      if (dto.isMain) {
        await tx.roomImage.updateMany({
          where: { roomId: dto.roomId, isMain: true },
          data: { isMain: false },
        });
      }

      return tx.roomImage.create({
        data: dto,
        include: { room: { select: { roomNumber: true } } },
      });
    });
  }

  async findAll(roomId?: string) {
    return (this.prisma as any).roomImage.findMany({
      where: roomId ? { roomId } : {},
      include: { room: { select: { roomNumber: true } } },
      orderBy: [{ isMain: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async findOne(id: string) {
    const image = await (this.prisma as any).roomImage.findUnique({
      where: { id },
      include: { room: true },
    });
    if (!image) throw new NotFoundException('Image not found');
    return image;
  }

  async update(id: string, dto: UpdateRoomImageDto) {
    const image = await this.findOne(id);
    return (this.prisma as any).$transaction(async (tx: any) => {
      if (dto.isMain) {
        await tx.roomImage.updateMany({
          where: { roomId: image.roomId, isMain: true, NOT: { id } },
          data: { isMain: false },
        });
      }
      return tx.roomImage.update({ where: { id }, data: dto });
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    await (this.prisma as any).roomImage.delete({ where: { id } });
    return { message: 'Deleted' };
  }
}

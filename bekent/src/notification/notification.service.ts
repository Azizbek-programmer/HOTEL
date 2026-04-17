import { Injectable, NotFoundException, Logger, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateNotificationDto } from './dto/create-notification.dto';

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateNotificationDto) {
    const user = await this.prisma.user.findUnique({ where: { id: dto.userId } });
    if (!user) throw new NotFoundException(`User ${dto.userId} not found`);

    return (this.prisma as any).notification.create({
      data: dto,
    });
  }

  async findAll(userId: string) {
    return (this.prisma as any).notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, userId: string) {
    const notification = await (this.prisma as any).notification.findUnique({
      where: { id },
    });

    if (!notification) throw new NotFoundException(`Notification ID ${id} not found`);
    if (notification.userId !== userId) throw new ForbiddenException('No access');

    return notification;
  }

  async markAsRead(id: string, userId: string) {
    await this.findOne(id, userId);
    return (this.prisma as any).notification.update({
      where: { id },
      data: { isRead: true },
    });
  }

  async markAllAsRead(userId: string) {
    return (this.prisma as any).notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId);
    return (this.prisma as any).notification.delete({ where: { id } });
  }
}

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MessageService {
  constructor(
     private prisma: PrismaService,
     private readonly jwtService: JwtService,
     private readonly configService: ConfigService,
  ) {}

  async saveMessage(senderId: string, receiverId: string, content: string) {
    return this.prisma.message.create({
      data: {
        senderId,
        receiverId,
        content,
      },
      include: {
        sender: {
          select: { id: true, full_name: true, role: true }
        },
        receiver: {
          select: { id: true, full_name: true, role: true }
        }
      }
    });
  }

  async handlePublicInquiry(dto: { firstName: string; lastName: string; email: string; content: string }) {
    let user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) {
      const password = await bcrypt.hash(Math.random().toString(36).slice(-8), 10);
      user = await this.prisma.user.create({
        data: {
          email: dto.email,
          full_name: `${dto.firstName} ${dto.lastName}`,
          password_hash: password,
          role: 'GUEST',
          status: 'ACTIVE',
          is_verified: true,
        }
      });
    }

    const admin = await this.prisma.user.findFirst({
      where: { role: 'SUPERADMIN' },
    });

    if (!admin) throw new Error('No admins available');

    // 1. Guest -> Admin
    await this.saveMessage(user.id, admin.id, dto.content);

    // 2. Admin -> Guest (Auto Reply)
    await this.saveMessage(admin.id, user.id, "Assalomu alaykum! Murojaatingiz qabul qilindi. Tez orada siz bilan bog'lanamiz.");

    // Sign Token
    const jwtPayload = { sub: user.id, email: user.email, role: user.role };
    const access_token = await this.jwtService.signAsync(jwtPayload, {
      secret: this.configService.get('AT_SECRET'),
      expiresIn: 60 * 60 * 24 * 7,
    });

    const { password_hash, ...userWithoutPassword } = user;

    return {
      access_token,
      user: userWithoutPassword
    };
  }

  async getChatHistory(userId: string, friendId: string) {
    return this.prisma.message.findMany({
      where: {
        OR: [
          { senderId: userId, receiverId: friendId },
          { senderId: friendId, receiverId: userId },
        ],
      },
      orderBy: { createdAt: 'asc' },
      include: {
        sender: {
          select: { id: true, full_name: true, role: true }
        }
      }
    });
  }

  async getConversations(userId: string) {
    const messages = await this.prisma.message.findMany({
      where: {
        OR: [
          { senderId: userId },
          { receiverId: userId },
        ],
      },
      orderBy: { createdAt: 'desc' },
      include: {
        sender: { select: { id: true, full_name: true, role: true } },
        receiver: { select: { id: true, full_name: true, role: true } }
      }
    });

    const conversationsMap = new Map<string, any>();

    messages.forEach((msg) => {
      const isSender = msg.senderId === userId;
      const contact = isSender ? msg.receiver : msg.sender;

      if (!conversationsMap.has(contact.id)) {
        conversationsMap.set(contact.id, {
          contact,
          lastMessage: msg.content,
          lastMessageTime: msg.createdAt,
          unreadCount: (!isSender && !msg.isRead) ? 1 : 0
        });
      } else {
        if (!isSender && !msg.isRead) {
          const entry = conversationsMap.get(contact.id);
          entry.unreadCount += 1;
        }
      }
    });

    return Array.from(conversationsMap.values());
  }

  async markAsRead(userId: string, friendId: string) {
    await this.prisma.message.updateMany({
      where: {
        senderId: friendId,
        receiverId: userId,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });
  }
}

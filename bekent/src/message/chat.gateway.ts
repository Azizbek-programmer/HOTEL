import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { MessageService } from './message.service';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private connectedUsers = new Map<string, Set<string>>(); // userId -> Set of socketIds

  constructor(
    private readonly messageService: MessageService,
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth?.token || client.handshake.headers?.authorization?.split(' ')[1];
      if (!token) {
        client.disconnect();
        return;
      }
      const secret = this.configService.get<string>('AT_SECRET');
      const decoded = this.jwtService.verify(token, { secret });
      const userId = decoded.sub;

      client.data.userId = userId;
      client.join(userId);

      // Register user
      if (!this.connectedUsers.has(userId)) {
        this.connectedUsers.set(userId, new Set());
      }
      this.connectedUsers.get(userId)!.add(client.id);
      
      // Update online status for others
      this.server.emit('onlineUsers', Array.from(this.connectedUsers.keys()));
    } catch (err) {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const userId = client.data.userId;
    if (userId) {
      const sockets = this.connectedUsers.get(userId);
      if (sockets) {
        sockets.delete(client.id);
        if (sockets.size === 0) {
          this.connectedUsers.delete(userId);
        }
      }
      this.server.emit('onlineUsers', Array.from(this.connectedUsers.keys()));
    }
  }

  @SubscribeMessage('sendMessage')
  async handleMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { receiverId: string; content: string },
  ) {
    // Find senderId
    const senderId = client.data.userId;

    if (!senderId) return { error: 'Unauthorized' };

    try {
      // Save message
      const message = await this.messageService.saveMessage(
        senderId,
        payload.receiverId,
        payload.content,
      );

      // Send to receiver if online via room
      this.server.to(payload.receiverId).emit('newMessage', message);

      // Auto Responder Logic: If Receiver is Admin/Staff and sender is Guest
      const receiverData = await this.prisma.user.findUnique({ where: { id: payload.receiverId } });
      const senderData = await this.prisma.user.findUnique({ where: { id: senderId } });

      if (receiverData && senderData && senderData.role === 'GUEST' && (receiverData.role === 'ADMIN' || receiverData.role === 'SUPERADMIN')) {
        // Check if admin has already replied (or auto-replied) before
        const previousAdminMessagesCount = await this.prisma.message.count({
          where: {
            senderId: receiverData.id,
            receiverId: senderId,
          }
        });

        if (previousAdminMessagesCount === 0) {
          // Send auto-reply back to the Guest exactly 1 second later
          setTimeout(async () => {
            try {
              const autoReplyMsg = await this.messageService.saveMessage(
                receiverData.id, // Admin is sender now
                senderId,        // Guest is receiver
                "Assalomu alaykum! Murojaatingiz qabul qilindi. Tez orada siz bilan bog'lanamiz."
              );
              this.server.to(senderId).emit('newMessage', autoReplyMsg);
            } catch(e) {}
          }, 1000);
        }
      }

      // Acknowledge sender
      return { data: message };
    } catch (err) {
      console.error('Failed to save message:', err);
      return { error: 'Failed to send message' };
    }
  }

  @SubscribeMessage('markRead')
  async handleMarkRead(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { senderId: string },
  ) {
    const receiverId = client.data.userId;
    
    if (receiverId) {
      this.server.to(payload.senderId).emit('messagesRead', { readerId: receiverId });
    }
  }
}

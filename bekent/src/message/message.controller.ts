import { Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { MessageService } from './message.service';
import { AtGuard } from '../auth/guards/at.guard';
import { GetCurrentUser, Public } from '../common/decorators/index';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Body } from '@nestjs/common';
import { PublicInquiryDto } from './dto/public-inquiry.dto';

@ApiTags('messages')
@ApiBearerAuth()
@UseGuards(AtGuard)
@Controller('messages')
export class MessageController {
  constructor(private readonly messageService: MessageService) {}

  @Public()
  @Post('inquiry')
  async submitPublicInquiry(@Body() dto: PublicInquiryDto) {
    return this.messageService.handlePublicInquiry(dto);
  }

  @Get('conversations')
  async getConversations(@GetCurrentUser('sub') userId: string) {
    return this.messageService.getConversations(userId);
  }

  @Get(':friendId')
  async getHistory(
    @GetCurrentUser('sub') userId: string,
    @Param('friendId') friendId: string,
  ) {
    return this.messageService.getChatHistory(userId, friendId);
  }

  @Post(':friendId/read')
  async markRead(
    @GetCurrentUser('sub') userId: string,
    @Param('friendId') friendId: string,
  ) {
    await this.messageService.markAsRead(userId, friendId);
    return { success: true };
  }
}

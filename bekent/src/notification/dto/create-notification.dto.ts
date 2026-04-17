import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateNotificationDto {
  @ApiProperty({ example: 'user-uuid-here' })
  @IsNotEmpty()
  @IsString()
  userId: string;

  @ApiProperty({ example: 'Booking Confirmed' })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({ example: 'Your booking at Hotel Royal has been confirmed.' })
  @IsNotEmpty()
  @IsString()
  message: string;
}

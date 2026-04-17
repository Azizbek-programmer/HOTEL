import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsBoolean, IsOptional } from 'class-validator';

export class CreateRoomImageDto {
  @ApiProperty({ example: 'room-uuid-here' })
  @IsNotEmpty()
  @IsString()
  roomId: string;

  @ApiProperty({ example: 'https://example.com/room1.jpg' })
  @IsNotEmpty()
  @IsString()
  imageUrl: string;

  @ApiPropertyOptional({ example: false, default: false })
  @IsOptional()
  @IsBoolean()
  isMain?: boolean;
}

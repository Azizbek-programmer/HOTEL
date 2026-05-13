import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsBoolean, IsOptional, IsInt, Min } from 'class-validator';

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

  @ApiPropertyOptional({ example: 0, default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  order?: number;
}

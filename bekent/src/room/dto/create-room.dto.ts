import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsNumber, IsOptional, IsInt, Min, IsEnum } from 'class-validator';
import { RoomType } from '@prisma/client';

export class CreateRoomDto {
  @ApiProperty({ example: 'hotel-uuid-here' })
  @IsNotEmpty()
  @IsString()
  hotelId: string;

  @ApiProperty({ example: '101' })
  @IsNotEmpty()
  @IsString()
  roomNumber: string;

  @ApiProperty({ enum: RoomType, example: 'double' })
  @IsEnum(RoomType)
  type: RoomType;

  @ApiProperty({ example: 150.0 })
  @IsNumber()
  @Min(0)
  pricePerNight: number;

  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(1)
  capacity: number;

  @ApiPropertyOptional({ example: 'Ocean view room' })
  @IsOptional()
  @IsString()
  description?: string;
}

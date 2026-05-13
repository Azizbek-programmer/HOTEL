import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsNumber, IsOptional, IsInt, Min, IsEnum } from 'class-validator';
import { RoomType, RoomCategory, RoomServiceStatus } from '@prisma/client';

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

  @ApiProperty({ enum: RoomCategory, example: 'luxury' })
  @IsEnum(RoomCategory)
  category: RoomCategory;

  @ApiProperty({ example: 150.0 })
  @IsNumber()
  @Min(0)
  pricePerNight: number;

  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(1)
  capacity: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  beds: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(0)
  tvs: number;

  @ApiPropertyOptional({ example: 'Ocean view room' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ enum: RoomServiceStatus, example: 'clean' })
  @IsOptional()
  @IsEnum(RoomServiceStatus)
  serviceStatus?: RoomServiceStatus;

  @ApiPropertyOptional({ example: [{ imageUrl: 'url1', isMain: true }, { imageUrl: 'url2', isMain: false }] })
  @IsOptional()
  images?: { imageUrl: string; isMain?: boolean; order?: number }[];
}

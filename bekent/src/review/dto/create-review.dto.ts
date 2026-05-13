import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsNumber, Min, Max, IsOptional, IsEnum } from 'class-validator';
import { ReviewType } from '@prisma/client';

export class CreateReviewDto {
  @ApiPropertyOptional({ example: 'hotel-uuid-here' })
  @IsOptional()
  @IsString()
  hotelId?: string;

  @ApiPropertyOptional({ example: 'room-uuid-here' })
  @IsOptional()
  @IsString()
  roomId?: string;

  @ApiPropertyOptional({ example: 'service-uuid-here' })
  @IsOptional()
  @IsString()
  serviceId?: string;

  @ApiProperty({ example: 'booking-uuid-here' })
  @IsNotEmpty()
  @IsString()
  bookingId: string;

  @ApiProperty({ enum: ReviewType, example: 'ROOM' })
  @IsEnum(ReviewType)
  type: ReviewType;

  @ApiProperty({ example: 5 })
  @IsNumber()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiPropertyOptional({ example: 'Great stay!' })
  @IsOptional()
  @IsString()
  comment?: string;
}

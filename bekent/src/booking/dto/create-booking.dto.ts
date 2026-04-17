import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsNumber, Min, IsDateString } from 'class-validator';

export class CreateBookingDto {
  @ApiProperty({ example: 'room-uuid-here' })
  @IsNotEmpty()
  @IsString()
  roomId: string;

  @ApiProperty({ example: '2026-05-01T14:00:00Z' })
  @IsNotEmpty()
  @IsDateString()
  checkInDate: string;

  @ApiProperty({ example: '2026-05-05T12:00:00Z' })
  @IsNotEmpty()
  @IsDateString()
  checkOutDate: string;

  @ApiProperty({ example: 600.0 })
  @IsNumber()
  @Min(0)
  totalPrice: number;
}

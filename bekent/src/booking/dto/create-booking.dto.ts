import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsNumber, Min, IsDateString, IsOptional, Matches } from 'class-validator';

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

  @ApiProperty({ example: 600.0, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  totalPrice?: number;

  @ApiProperty({ example: 'John Doe' })
  @IsNotEmpty()
  @IsString()
  guestName: string;

  @ApiProperty({ example: 'AA1234567' })
  @IsNotEmpty()
  @IsString()
  @Matches(/^[A-Z]{2}\d{7}$/, { message: 'Passport number must be exactly 2 uppercase letters followed by 7 digits (e.g., AA1234567)' })
  passportNumber: string;
}

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsNumber, IsOptional, IsInt, Min, Max, IsDateString } from 'class-validator';

export class CreateHotelDto {
  @ApiProperty({ example: 'Grand Hyatt' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiPropertyOptional({ example: 'A luxury 5-star hotel in the heart of the city' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 'Uzbekistan' })
  @IsNotEmpty()
  @IsString()
  country: string;

  @ApiProperty({ example: 'Tashkent' })
  @IsNotEmpty()
  @IsString()
  city: string;

  @ApiProperty({ example: 'Navoi street, 12' })
  @IsNotEmpty()
  @IsString()
  address: string;

  @ApiProperty({ example: 5, description: 'Star rating (1-5)' })
  @IsInt()
  @Min(1)
  @Max(5)
  starLevel: number;

  @ApiPropertyOptional({ example: 'Best Luxury Hotel 2025, Eco-Friendly Certified' })
  @IsOptional()
  @IsString()
  achievements?: string;

  @ApiPropertyOptional({ example: ['https://image1.jpg', 'https://image2.jpg'] })
  @IsOptional()
  @IsString({ each: true })
  images?: string[];

  @ApiProperty({ example: '2026-04-15T14:00:00Z' })
  @IsDateString()
  checkInTime: string;

  @ApiProperty({ example: '2026-04-16T12:00:00Z' })
  @IsDateString()
  checkOutTime: string;
}

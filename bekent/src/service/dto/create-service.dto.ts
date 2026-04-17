import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsNumber, Min, IsOptional } from 'class-validator';

export class CreateServiceDto {
  @ApiProperty({ example: 'hotel-uuid-here' })
  @IsNotEmpty()
  @IsString()
  hotelId: string;

  @ApiProperty({ example: 'Spa' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ example: 50.0 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ example: 'Relaxing spa service', required: false })
  @IsOptional()
  @IsString()
  description?: string;
}

import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsNumber, Min, Max, IsOptional } from 'class-validator';

export class CreateReviewDto {
  @ApiProperty({ example: 'hotel-uuid-here' })
  @IsNotEmpty()
  @IsString()
  hotelId: string;

  @ApiProperty({ example: 5 })
  @IsNumber()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiProperty({ example: 'Great stay!', required: false })
  @IsOptional()
  @IsString()
  comment?: string;
}

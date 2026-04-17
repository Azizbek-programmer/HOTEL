import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty } from 'class-validator';

export class ForgotPasswordDto {
  @ApiProperty({ example: 'user@hotel.uz', description: 'User email' })
  @IsEmail()
  @IsNotEmpty()
  email: string;
}

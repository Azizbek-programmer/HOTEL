import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { Role, Status } from '@prisma/client';

export class CreateUserDto {
  @ApiProperty({ example: 'Aziz Botirov', description: 'Foydalanuvchi to\'liq ismi' })
  @IsString()
  @IsNotEmpty()
  full_name!: string;

  @ApiProperty({ example: 'aziz@example.com', description: 'Elektron pochta manzili' })
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @ApiPropertyOptional({ example: '+998901234567', description: 'Telefon raqami' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ example: 'strongPass123', description: 'Parol (kamida 6 ta belgi)', minLength: 6 })
  @IsString()
  @MinLength(6)
  password!: string;

  @ApiPropertyOptional({ enum: Role, default: Role.GUEST, description: 'Foydalanuvchi roli' })
  @IsOptional()
  @IsEnum(Role)
  role?: Role;

  @ApiPropertyOptional({ enum: Status, default: Status.ACTIVE, description: 'Foydalanuvchi holati' })
  @IsOptional()
  @IsEnum(Status)
  status?: Status;
}
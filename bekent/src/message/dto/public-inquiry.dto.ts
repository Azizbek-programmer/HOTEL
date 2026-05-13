import { IsString, IsEmail, IsNotEmpty } from 'class-validator';

export class PublicInquiryDto {
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsNotEmpty()
  lastName: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  content: string;
}

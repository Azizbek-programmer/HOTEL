import { ForbiddenException, Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto, LoginDto, VerifyOtpDto, ForgotPasswordDto, ResetPasswordDto } from './dto/index';
import * as bcrypt from 'bcrypt';
import { Tokens, JwtPayload } from './types/index';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { MailService } from '../mail/mail.service';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private config: ConfigService,
    private mailService: MailService,
  ) {}

  async register(dto: RegisterDto): Promise<{ message: string }> {
    const userExists = await this.prisma.user.findFirst({
      where: {
        email: {
          equals: dto.email.trim(),
          mode: 'insensitive',
        },
      },
    });

    if (userExists) throw new BadRequestException('User already exists');

    const password_hash = await bcrypt.hash(dto.password, 10);
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    const normalizedEmail = dto.email.toLowerCase().trim();

    let guestId = '';
    let isUnique = false;
    while (!isUnique) {
      guestId = Math.floor(1000 + Math.random() * 9000).toString();
      const existing = await this.prisma.user.findUnique({ where: { guestId } });
      if (!existing) isUnique = true;
    }

    await this.prisma.user.create({
      data: {
        full_name: dto.full_name,
        email: normalizedEmail,
        password_hash,
        phone: dto.phone,
        otp,
        otpExpires,
        guestId,
      },
    });

    await this.mailService.sendOtp(normalizedEmail, otp);

    return { message: 'OTP sent to your email' };
  }

  async login(dto: LoginDto): Promise<Tokens> {
    const normalizedEmail = dto.email.toLowerCase().trim();
    const user = await this.prisma.user.findFirst({
      where: {
        email: normalizedEmail,
      },
    });

    if (!user) throw new ForbiddenException('Access Denied');

    if (!user.is_verified) {
      throw new ForbiddenException('Please verify your email first');
    }

    if (user.status === 'BLOCKED') {
      throw new ForbiddenException('Your account has been blocked');
    }

    const passwordMatches = await bcrypt.compare(dto.password, user.password_hash);
    if (!passwordMatches) throw new ForbiddenException('Access Denied');

    const tokens = await this.getTokens(user.id, user.email, user.role);
    
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        hashedRefreshToken: await bcrypt.hash(tokens.refresh_token, 10),
        status: 'ACTIVE'
      }
    });

    return tokens;
  }

  async logout(userId: string) {
    await this.prisma.user.updateMany({
      where: {
        id: userId,
        hashedRefreshToken: { not: null },
      },
      data: {
        hashedRefreshToken: null,
        status: 'INACTIVE'
      },
    });

    return { message: 'Logged out successfully' };
  }

  async refreshTokens(userId: string): Promise<Tokens> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.hashedRefreshToken) {
      throw new ForbiddenException('Access Denied: No active session');
    }

    if (user.status === 'BLOCKED') {
      throw new ForbiddenException('Your account is blocked');
    }

    const tokens = await this.getTokens(user.id, user.email, user.role);
    await this.updateRtHash(user.id, tokens.refresh_token);

    return tokens;
  }

  async verifyOtp(dto: VerifyOtpDto) {
    const normalizedEmail = dto.email.toLowerCase().trim();
    const user = await this.prisma.user.findFirst({
      where: {
        email: normalizedEmail,
      },
    });

    if (!user) throw new BadRequestException('User not found');
    if (user.otp !== dto.otp) throw new BadRequestException('Invalid OTP');
    if (!user.otpExpires || user.otpExpires < new Date()) throw new BadRequestException('OTP expired');

    // Muvaffaqiyatli Verify
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        is_verified: true,
        otp: null,
        otpExpires: null,
      },
    });

    // To'g'ridan-to'g'ri tizimga kiritish uchun token generatsiya qilamiz
    const tokens = await this.getTokens(user.id, user.email, user.role);
    await this.updateRtHash(user.id, tokens.refresh_token);

    return { 
      message: 'Verified successfully',
      ...tokens
    };
  }

  async forgotPassword(dto: ForgotPasswordDto): Promise<{ message: string }> {
    const normalizedEmail = dto.email.toLowerCase().trim();
    const user = await this.prisma.user.findFirst({
      where: {
        email: normalizedEmail,
      },
    });

    if (!user) {
      throw new BadRequestException('User with this email does not exist');
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await this.prisma.user.update({
      where: { id: user.id },
      data: { otp, otpExpires },
    });

    await this.mailService.sendOtp(user.email, otp);

    return { message: 'OTP sent to your email' };
  }

  async resetPassword(dto: ResetPasswordDto): Promise<{ message: string }> {
    if (dto.password !== dto.confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    const normalizedEmail = dto.email.toLowerCase().trim();
    const user = await this.prisma.user.findFirst({
      where: {
        email: normalizedEmail,
      },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    if (user.otp !== dto.otp) {
      throw new BadRequestException('Invalid OTP');
    }

    if (!user.otpExpires || user.otpExpires < new Date()) {
      throw new BadRequestException('OTP expired');
    }

    const password_hash = await bcrypt.hash(dto.password, 10);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        password_hash,
        hashedRefreshToken: null, // Barcha qurilmalardan chiqarib yuborish
        otp: null,
        otpExpires: null,
      },
    });

    return { message: 'Password updated successfully' };
  }

  async updateRtHash(userId: string, rt: string) {
    const hash = await bcrypt.hash(rt, 10);
    await this.prisma.user.update({
      where: { id: userId },
      data: { hashedRefreshToken: hash },
    });
  }

  async getTokens(userId: string, email: string, role: string): Promise<Tokens> {
    const jwtPayload: JwtPayload = {
      sub: userId,
      email: email,
      role: role,
    };

    const [at, rt] = await Promise.all([
      this.jwtService.signAsync(jwtPayload, {
        secret: this.config.get<string>('AT_SECRET') as string,
        expiresIn: '15m',
      }),
      this.jwtService.signAsync(jwtPayload, {
        secret: this.config.get<string>('RT_SECRET') as string,
        expiresIn: '7d',
      }),
    ]);

    return {
      access_token: at,
      refresh_token: rt,
    };
  }
}

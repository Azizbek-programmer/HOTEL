import { Injectable, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { JwtPayload } from '../types';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ResetTokenStrategy extends PassportStrategy(Strategy, 'jwt-reset') {
  constructor(
    config: ConfigService,
    private prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: config.get<string>('RESET_TOKEN_SECRET') || 'default-reset-secret',
    });
  }

  async validate(payload: JwtPayload) {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user || user.status === 'BLOCKED') {
      throw new ForbiddenException('Invalid reset token or user blocked');
    }

    return payload; // request.user ga payloadni yuklaydi
  }
}

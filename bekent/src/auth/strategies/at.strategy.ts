import { UnauthorizedException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { JwtPayload } from '../types';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    config: ConfigService,
    private prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: config.get<string>('AT_SECRET') as string,
    });
  }

  async validate(payload: JwtPayload) {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { status: true, hashedRefreshToken: true },
    });

    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }

    if (user.status === 'BLOCKED') {
      throw new UnauthorizedException('Your account is blocked');
    }

    if (!user.hashedRefreshToken) {
      throw new UnauthorizedException('You are logged out. Please login again.');
    }

    return payload;
  }
}

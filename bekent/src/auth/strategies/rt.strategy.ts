import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Request } from 'express';
import { ForbiddenException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtPayload, JwtPayloadWithRt } from '../types';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class RtStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  constructor(
    config: ConfigService,
    private prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: config.get<string>('RT_SECRET') as string,
      passReqToCallback: true,
    });
  }

  async validate(req: Request, payload: JwtPayload): Promise<JwtPayloadWithRt> {
    const authHeader = req?.get('authorization');
    const refreshToken = authHeader?.replace(/Bearer/i, '').trim();

    if (!refreshToken) {
      throw new ForbiddenException('Refresh token missing or malformed');
    }

    // Sinchkovlik: Refresh token ishlatishdan oldin ham foydalanuvchini tekshiramiz
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { status: true, hashedRefreshToken: true },
    });

    if (!user || user.status === 'BLOCKED' || !user.hashedRefreshToken) {
      throw new ForbiddenException('Access Denied');
    }

    return {
      ...payload,
      refreshToken,
    };
  }
}

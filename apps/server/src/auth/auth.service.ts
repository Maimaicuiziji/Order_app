import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { AdminLoginDto, CustomerLoginDto } from './dto/login.dto';
import { JwtPayload } from './jwt.strategy';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  async customerLogin(dto: CustomerLoginDto) {
    // MVP：手机号即注册即登录（不校验验证码）
    const user = await this.prisma.user.upsert({
      where: { phone: dto.phone },
      update: {},
      create: { phone: dto.phone, role: 'CUSTOMER' },
    });
    return this.sign({ sub: user.id, role: 'CUSTOMER' }, user);
  }

  async adminLogin(dto: AdminLoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { username: dto.username },
    });
    if (!user || user.role !== 'ADMIN' || !user.password) {
      throw new UnauthorizedException('账号或密码错误');
    }
    const ok = await bcrypt.compare(dto.password, user.password);
    if (!ok) throw new UnauthorizedException('账号或密码错误');
    return this.sign({ sub: user.id, role: 'ADMIN' }, user);
  }

  async profile(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException();
    return this.toPublic(user);
  }

  private sign(payload: JwtPayload, user: { id: string }) {
    const token = this.jwt.sign(payload);
    return { token, user: this.toPublic(user as any) };
  }

  private toPublic(user: {
    id: string;
    phone?: string | null;
    username?: string | null;
    nickname?: string | null;
    avatar?: string | null;
    role?: string;
  }) {
    return {
      id: user.id,
      phone: user.phone ?? null,
      username: user.username ?? null,
      nickname: user.nickname ?? null,
      avatar: user.avatar ?? null,
      role: user.role ?? 'CUSTOMER',
    };
  }
}

import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { randomBytes } from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  private async hash(data: string) {
    const saltRounds = 12;
    return bcrypt.hash(data, saltRounds);
  }

  private async verifyHash(data: string, hash: string) {
    return bcrypt.compare(data, hash);
  }

  async register(input: {
    email: string;
    password: string;
    name?: string;
    phone?: string;
    nationalId?: string;
    role?: 'admin' | 'member' | 'treasurer';
  }) {
    const existing = await this.prisma.user.findUnique({
      where: { email: input.email },
    });
    if (existing) throw new BadRequestException('Email already in use');
    const password = await this.hash(input.password);

    const role: 'admin' | 'member' | 'treasurer' =
      input.role && ['admin', 'treasurer', 'member'].includes(input.role)
        ? input.role
        : 'member';

    const user = await this.prisma.user.create({
      data: {
        email: input.email,
        password,
        name: input.name,
        phone: input.phone,
        nationalId: input.nationalId,
        role,
        status: role === 'admin' ? 'active' : 'inactive',
      },
    });

    const tokens = await this.issueTokens(user.id, user.role);
    await this.saveRefreshToken(user.id, tokens.refreshToken);
    return {
      user: {
        id: user.id,
        uid: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        nationalId: user.nationalId,
        profileCompleted: user.profileCompleted,
        role: user.role,
        status: user.status,
      },
      ...tokens,
    };
  }

  async login(input: { email: string; password: string }) {
    const user = await this.prisma.user.findUnique({
      where: { email: input.email },
    });
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const ok = await bcrypt.compare(input.password, user.password);
    if (!ok) throw new UnauthorizedException('Invalid credentials');
    const tokens = await this.issueTokens(user.id, user.role);
    await this.saveRefreshToken(user.id, tokens.refreshToken);
    return {
      user: {
        id: user.id,
        uid: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        nationalId: user.nationalId,
        profileImageUrl: user.profileImageUrl,
        profileCompleted: user.profileCompleted,
        role: user.role,
        status: user.status,
      },
      ...tokens,
    };
  }

  async refresh(input: { refreshToken: string }) {
    try {
      const payload = this.jwt.verify(input.refreshToken, {
        secret: process.env.REFRESH_SECRET || 'dev-refresh',
      });
      const tokenHash = await this.hash(input.refreshToken);
      const tokens = await this.prisma.refreshToken.findMany({
        where: { userId: payload.sub, revokedAt: null },
      });
      const match = await Promise.any(
        tokens.map((t) =>
          this.verifyHash(input.refreshToken, t.tokenHash).then((ok) =>
            ok ? t : null,
          ),
        ),
      ).catch(() => null);
      if (!match) throw new UnauthorizedException('Invalid refresh token');
      await this.prisma.refreshToken.update({
        where: { id: match.id },
        data: { revokedAt: new Date() },
      });
      const user = await this.prisma.user.findUniqueOrThrow({
        where: { id: payload.sub },
      });
      const newTokens = await this.issueTokens(
        user.id,
        user.role as 'admin' | 'member' | 'treasurer',
      );
      await this.saveRefreshToken(user.id, newTokens.refreshToken);
      return newTokens;
    } catch (e) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async requestPasswordReset(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) return { ok: true };
    const raw = base64Url(randomBytes(48));
    const tokenHash = await this.hash(raw);
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60); // 1 hour
    await this.prisma.passwordResetToken.create({
      data: { userId: user.id, tokenHash, expiresAt },
    });
    // TODO: send email/SMS with `raw` token
    return { ok: true };
  }

  async resetPassword(input: { token: string; newPassword: string }) {
    const tokens = await this.prisma.passwordResetToken.findMany({
      where: { usedAt: null, expiresAt: { gt: new Date() } },
    });
    for (const t of tokens) {
      const ok = await this.verifyHash(input.token, t.tokenHash);
      if (ok) {
        const password = await this.hash(input.newPassword);
        await this.prisma.$transaction([
          this.prisma.user.update({
            where: { id: t.userId },
            data: { password },
          }),
          this.prisma.passwordResetToken.update({
            where: { id: t.id },
            data: { usedAt: new Date() },
          }),
        ]);
        return { ok: true };
      }
    }
    throw new UnauthorizedException('Invalid or expired token');
  }

  private async issueTokens(
    userId: string,
    role: 'admin' | 'member' | 'treasurer',
  ) {
    const accessToken = await this.jwt.signAsync({ sub: userId, role });
    const refreshToken = await this.jwt.signAsync(
      { sub: userId },
      { secret: process.env.REFRESH_SECRET || 'dev-refresh', expiresIn: '7d' },
    );
    return { accessToken, refreshToken };
  }

  private async saveRefreshToken(userId: string, refreshToken: string) {
    const tokenHash = await this.hash(refreshToken);
    const payload: any = this.jwt.decode(refreshToken);
    const expiresAt = payload?.exp
      ? new Date(payload.exp * 1000)
      : new Date(Date.now() + 1000 * 60 * 60 * 24 * 7);
    await this.prisma.refreshToken.create({
      data: { userId, tokenHash, expiresAt },
    });
  }
}

function base64Url(buf: Buffer) {
  return buf
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

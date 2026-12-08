import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService, private readonly jwt: JwtService, private readonly config: ConfigService) {}
  private hashToken(token: string) { return createHash('sha256').update(token).digest('hex'); }
  private async issue(user: { id: string; email: string; role: string }) {
    const accessToken = await this.jwt.signAsync({ sub: user.id, email: user.email, role: user.role }, { secret: this.config.getOrThrow('JWT_ACCESS_SECRET'), expiresIn: this.config.get('JWT_ACCESS_TTL', '15m') });
    const refreshToken = randomBytes(48).toString('base64url');
    const days = Number.parseInt(this.config.get('JWT_REFRESH_TTL_DAYS', '30'), 10);
    await this.prisma.refreshToken.create({ data: { userId: user.id, tokenHash: this.hashToken(refreshToken), expiresAt: new Date(Date.now() + days * 86400000) } });
    return { accessToken, refreshToken, tokenType: 'Bearer', expiresIn: this.config.get('JWT_ACCESS_TTL', '15m'), user };
  }
  async register(input: RegisterDto) {
    const email = input.email.toLowerCase().trim();
    if (await this.prisma.user.findUnique({ where: { email } })) throw new ConflictException('Email is already registered');
    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await this.prisma.user.create({ data: { email, passwordHash, profile: { create: { firstName: input.firstName.trim(), lastName: input.lastName.trim() } } }, select: { id: true, email: true, role: true } });
    return this.issue(user);
  }
  async login(input: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: input.email.toLowerCase().trim() } });
    if (!user || !user.isActive || user.deletedAt || !(await bcrypt.compare(input.password, user.passwordHash))) throw new UnauthorizedException('Invalid email or password');
    return this.issue({ id: user.id, email: user.email, role: user.role });
  }
  async refresh(token: string) {
    const tokenHash = this.hashToken(token);
    const record = await this.prisma.refreshToken.findUnique({ where: { tokenHash }, include: { user: true } });
    if (!record || record.revokedAt || record.expiresAt <= new Date() || !record.user.isActive || record.user.deletedAt) throw new UnauthorizedException('Invalid refresh token');
    await this.prisma.refreshToken.update({ where: { id: record.id }, data: { revokedAt: new Date() } });
    return this.issue({ id: record.user.id, email: record.user.email, role: record.user.role });
  }
  async logout(token: string) {
    await this.prisma.refreshToken.updateMany({ where: { tokenHash: this.hashToken(token), revokedAt: null }, data: { revokedAt: new Date() } });
    return { success: true };
  }
}

import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('Health') @Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}
  @Get() live() { return { status: 'ok', timestamp: new Date().toISOString() }; }
  @Get('ready') async ready() { try { await this.prisma.$queryRaw`SELECT 1`; return { status: 'ready' }; } catch { throw new ServiceUnavailableException('Database is unavailable'); } }
}

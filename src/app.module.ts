import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { validateEnvironment } from './config/env.validation';
import { PrismaModule } from './prisma/prisma.module';
import { UniversitiesModule } from './universities/universities.module';
import { AuthModule } from './auth/auth.module';
import { ThrottlerModule } from '@nestjs/throttler';
import { CatalogModule } from './catalog/catalog.module';
import { MeModule } from './me/me.module';
import { HealthModule } from './health/health.module';
import { PublicFormsModule } from './public-forms/public-forms.module';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard } from '@nestjs/throttler';
import { AdminModule } from './admin/admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnvironment }),
    ThrottlerModule.forRootAsync({
      inject: [],
      useFactory: () => [{ ttl: Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60000), limit: Number(process.env.RATE_LIMIT_MAX ?? 100) }],
    }),
    PrismaModule, AuthModule, UniversitiesModule, CatalogModule, MeModule, HealthModule, PublicFormsModule, AdminModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}

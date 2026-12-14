import { plainToInstance } from 'class-transformer';
import { IsBoolean, IsIn, IsInt, IsOptional, IsString, IsUrl, Matches, Max, Min, validateSync } from 'class-validator';

class EnvironmentVariables {
  @IsIn(['development', 'production', 'test']) NODE_ENV: string;
  @IsInt() @Min(1) PORT: number;
  @IsString() DATABASE_URL: string;
  @IsString() JWT_ACCESS_SECRET: string;
  @IsString() @Matches(/^\d+[smhd]$/) JWT_ACCESS_TTL: string;
  @IsInt() @Min(1) @Max(365) JWT_REFRESH_TTL_DAYS: number;
  @IsString() API_PREFIX: string;
  @IsString() CORS_ORIGINS: string;
  @IsUrl({ require_tld: false }) WEB_URL: string;
  @IsBoolean() SWAGGER_ENABLED: boolean;
  @IsInt() @Min(1) @Max(100000) RATE_LIMIT_MAX: number;
  @IsInt() @Min(1000) RATE_LIMIT_WINDOW_MS: number;
  @IsInt() @Min(1024) MAX_UPLOAD_BYTES: number;
  @IsString() FILE_STORAGE_PATH: string;
  @IsOptional() @IsIn(['console', 'smtp']) EMAIL_TRANSPORT?: string;
}

export function validateEnvironment(config: Record<string, unknown>) {
  const legacyRefreshTtl = String(config.JWT_REFRESH_TTL ?? '30d');
  const normalized = {
    ...config,
    API_PREFIX: config.API_PREFIX ?? 'api/v1',
    CORS_ORIGINS: config.CORS_ORIGINS ?? 'http://localhost:3000',
    WEB_URL: config.WEB_URL ?? 'http://localhost:3000',
    JWT_ACCESS_TTL: config.JWT_ACCESS_TTL ?? '15m',
    JWT_REFRESH_TTL_DAYS: config.JWT_REFRESH_TTL_DAYS ?? legacyRefreshTtl.replace(/d$/, ''),
    SWAGGER_ENABLED: config.SWAGGER_ENABLED === undefined ? config.NODE_ENV !== 'production' : String(config.SWAGGER_ENABLED).toLowerCase() === 'true',
    RATE_LIMIT_MAX: config.RATE_LIMIT_MAX ?? 100,
    RATE_LIMIT_WINDOW_MS: config.RATE_LIMIT_WINDOW_MS ?? 60000,
    MAX_UPLOAD_BYTES: config.MAX_UPLOAD_BYTES ?? 10485760,
    FILE_STORAGE_PATH: config.FILE_STORAGE_PATH ?? './private-uploads',
    EMAIL_TRANSPORT: config.EMAIL_TRANSPORT ?? 'console',
  };
  const validated = plainToInstance(EnvironmentVariables, normalized, { enableImplicitConversion: true });
  const errors = validateSync(validated, { skipMissingProperties: false });
  if (errors.length) throw new Error(errors.map(({ property }) => `Invalid environment value: ${property}`).join('; '));
  if (String(validated.JWT_ACCESS_SECRET).length < 32) throw new Error('JWT access secret must be at least 32 characters');
  return validated;
}

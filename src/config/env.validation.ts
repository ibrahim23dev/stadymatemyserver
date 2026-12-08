import { plainToInstance } from 'class-transformer';
import { IsIn, IsInt, IsString, Min, validateSync } from 'class-validator';

class EnvironmentVariables {
  @IsIn(['development', 'production', 'test']) NODE_ENV: string;
  @IsInt() @Min(1) PORT: number;
  @IsString() DATABASE_URL: string;
  @IsString() JWT_ACCESS_SECRET: string;
  @IsString() JWT_REFRESH_SECRET: string;
}

export function validateEnvironment(config: Record<string, unknown>) {
  const validated = plainToInstance(EnvironmentVariables, config, { enableImplicitConversion: true });
  const errors = validateSync(validated, { skipMissingProperties: false });
  if (errors.length) throw new Error(errors.map(({ property }) => `Invalid environment value: ${property}`).join('; '));
  if (String(validated.JWT_ACCESS_SECRET).length < 32 || String(validated.JWT_REFRESH_SECRET).length < 32) {
    throw new Error('JWT secrets must each be at least 32 characters');
  }
  return validated;
}

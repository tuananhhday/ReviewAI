import { ConfigService } from '@nestjs/config';
import { SignOptions } from 'jsonwebtoken';

const LOCAL_DEVELOPMENT_JWT_SECRET = 'ai20k_193_local_development_secret';

export const DEFAULT_JWT_EXPIRES_IN = '7d';

export function getJwtSecret(configService: ConfigService): string {
  const configuredSecret = configService.get<string>('JWT_SECRET')?.trim();
  if (configuredSecret) return configuredSecret;

  const nodeEnv = configService.get<string>('NODE_ENV')?.trim().toLowerCase();
  if (nodeEnv === 'production') {
    throw new Error('JWT_SECRET must be configured when NODE_ENV=production');
  }

  return LOCAL_DEVELOPMENT_JWT_SECRET;
}

export function getJwtExpiresIn(
  configService: ConfigService,
): SignOptions['expiresIn'] {
  return (configService.get<string>('JWT_EXPIRES_IN')?.trim() ||
    DEFAULT_JWT_EXPIRES_IN) as SignOptions['expiresIn'];
}

import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SignOptions } from 'jsonwebtoken';
import { PasswordResetToken } from '../../database/entities/password-reset-token.entity';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './jwt.strategy';
import { MailService } from './mail.service';
import { PasswordResetService } from './password-reset.service';

export const DEFAULT_JWT_SECRET = 'ai20k_193_secret_key';
export const DEFAULT_JWT_EXPIRES_IN = '7d';

@Module({
  imports: [
    UsersModule,
    TypeOrmModule.forFeature([PasswordResetToken]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET') || DEFAULT_JWT_SECRET,
        signOptions: {
          expiresIn: (configService.get<string>('JWT_EXPIRES_IN') ||
            DEFAULT_JWT_EXPIRES_IN) as SignOptions['expiresIn'],
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, PasswordResetService, MailService, JwtStrategy],
  exports: [AuthService],
})
export class AuthModule {}

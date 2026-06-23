import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { MoreThan, Repository } from 'typeorm';
import { PasswordResetToken } from '../../database/entities/password-reset-token.entity';
import { UsersService } from '../users/users.service';
import { MailService } from './mail.service';

const OTP_TTL_MS = 15 * 60 * 1000;
const RESET_TOKEN_TTL = '10m';
const MAX_REQUESTS_PER_HOUR = 3;

@Injectable()
export class PasswordResetService {
  constructor(
    @InjectRepository(PasswordResetToken)
    private readonly tokenRepository: Repository<PasswordResetToken>,
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly mailService: MailService,
  ) {}

  async requestOtp(email: string): Promise<{ message: string }> {
    const normalizedEmail = email.trim().toLowerCase();
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

    const recentCount = await this.tokenRepository.count({
      where: {
        email: normalizedEmail,
        createdAt: MoreThan(oneHourAgo),
      },
    });

    if (recentCount >= MAX_REQUESTS_PER_HOUR) {
      throw new HttpException(
        'Too many password reset requests',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const user = await this.usersService.findByEmailIgnoreCase(normalizedEmail);
    if (!user) {
      return { message: 'OTP sent' };
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const otpHash = await bcrypt.hash(otp, 10);

    await this.tokenRepository.save(
      this.tokenRepository.create({
        email: normalizedEmail,
        otpHash,
        expiresAt: new Date(Date.now() + OTP_TTL_MS),
        usedAt: null,
      }),
    );

    await this.mailService.sendPasswordResetOtp(normalizedEmail, otp);

    return { message: 'OTP sent' };
  }

  async verifyOtp(
    email: string,
    otp: string,
  ): Promise<{ reset_token: string }> {
    const normalizedEmail = email.trim().toLowerCase();
    const token = await this.tokenRepository.findOne({
      where: { email: normalizedEmail },
      order: { createdAt: 'DESC' },
    });

    if (!token || token.usedAt || token.expiresAt.getTime() <= Date.now()) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    const matches = await bcrypt.compare(otp, token.otpHash);
    if (!matches) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    token.usedAt = new Date();
    await this.tokenRepository.save(token);

    const user = await this.usersService.findByEmailIgnoreCase(normalizedEmail);
    if (!user) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    const resetToken = this.jwtService.sign(
      {
        sub: user.id,
        email: user.email,
        purpose: 'password_reset',
      },
      { expiresIn: RESET_TOKEN_TTL },
    );

    return { reset_token: resetToken };
  }

  validatePasswordStrength(password: string): void {
    if (password.length < 8) {
      throw new BadRequestException('Password must be at least 8 characters');
    }
    if (!/[0-9]/.test(password)) {
      throw new BadRequestException(
        'Password must contain at least one number',
      );
    }
    if (!/[A-Z]/.test(password)) {
      throw new BadRequestException(
        'Password must contain at least one uppercase letter',
      );
    }
  }

  async resetPassword(
    resetToken: string,
    newPassword: string,
  ): Promise<{ message: string }> {
    this.validatePasswordStrength(newPassword);

    let payload: { sub?: string; purpose?: string };
    try {
      payload = this.jwtService.verify(resetToken);
    } catch {
      throw new UnauthorizedException('Invalid or expired reset token');
    }

    if (payload.purpose !== 'password_reset' || !payload.sub) {
      throw new UnauthorizedException('Invalid or expired reset token');
    }

    await this.usersService.updatePassword(payload.sub, newPassword);

    return { message: 'Password updated' };
  }
}

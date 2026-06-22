import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import type Transporter from 'nodemailer/lib/mailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: Transporter | null = null;

  constructor(private readonly configService: ConfigService) {
    const host = this.configService.get<string>('SMTP_HOST')?.trim();
    const port = Number(this.configService.get<string>('SMTP_PORT') ?? '587');
    const user = this.configService.get<string>('SMTP_USER')?.trim();
    const pass = this.configService.get<string>('SMTP_PASS')?.trim();

    if (host && user && pass) {
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      });
    }
  }

  async sendPasswordResetOtp(email: string, otp: string): Promise<void> {
    const from =
      this.configService.get<string>('SMTP_FROM')?.trim() ||
      this.configService.get<string>('SMTP_USER')?.trim() ||
      'noreply@reviewai.local';

    const subject = 'Mã OTP đặt lại mật khẩu ReviewAI';
    const text = [
      'Xin chào,',
      '',
      `Mã OTP đặt lại mật khẩu của bạn là: ${otp}`,
      'Mã có hiệu lực trong 15 phút.',
      '',
      'Nếu bạn không yêu cầu đặt lại mật khẩu, hãy bỏ qua email này.',
      '',
      'ReviewAI Trí tuệ du lịch',
    ].join('\n');

    if (!this.transporter) {
      this.logger.warn(`SMTP chưa cấu hình — OTP cho ${email}: ${otp}`);
      return;
    }

    await this.transporter.sendMail({
      from,
      to: email,
      subject,
      text,
    });
  }
}

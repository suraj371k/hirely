import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer from 'nodemailer';

@Injectable()
export class MailService implements OnModuleInit {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter: ReturnType<typeof nodemailer.createTransport>;

  constructor(private readonly config: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: config.getOrThrow<string>('MAIL_USER'),
        pass: config.getOrThrow<string>('MAIL_PASS'),
      },
    });
  }

  // Checks the SMTP login once at startup so a bad password shows up immediately
  async onModuleInit() {
    try {
      await this.transporter.verify();
      this.logger.log('SMTP connection OK, ready to send emails');
    } catch (error) {
      this.logger.error(
        `SMTP connection FAILED: ${this.describeError(error)}`,
      );
    }
  }

  private describeError(error: unknown) {
    if (!(error instanceof Error)) return String(error);

    const e = error as Error & {
      code?: string;
      command?: string;
      responseCode?: number;
      response?: string;
    };

    return [
      e.message,
      e.code && `code=${e.code}`,
      e.command && `command=${e.command}`,
      e.responseCode && `responseCode=${e.responseCode}`,
      e.response && `response=${e.response}`,
    ]
      .filter(Boolean)
      .join(' | ');
  }

  async sendOtp(to: string, otp: string) {
    try {
      const info = await this.transporter.sendMail({
        from:
          this.config.get<string>('MAIL_FROM') ??
          this.config.get<string>('MAIL_USER'),
        to,
        subject: 'Your Hirely verification code',
        text: `Your verification code is ${otp}. It expires in 10 minutes.`,
        html: `<p>Your Hirely verification code is</p>
             <h2 style="letter-spacing:4px">${otp}</h2>
             <p>It expires in 10 minutes. If you didn't request it, ignore this email.</p>`,
      });

      this.logger.log(
        `Email sent to ${to} | accepted=${JSON.stringify(info.accepted)} rejected=${JSON.stringify(info.rejected)}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to send email to ${to}: ${this.describeError(error)}`,
      );
      throw error;
    }
  }
}

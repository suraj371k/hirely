import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer from 'nodemailer';

@Injectable()
export class MailService {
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

  async sendOtp(to: string, otp: string) {
    await this.transporter.sendMail({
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
  }
}

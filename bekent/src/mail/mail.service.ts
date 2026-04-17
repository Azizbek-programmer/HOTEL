import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class MailService {
  constructor(private mailerService: MailerService) { }

  async sendOtp(email: string, otp: string) {
    await this.mailerService.sendMail({
      to: email,
      subject: 'Verification Code',
      context: {
        otp,
      },
      html: `<h1>Verification Code</h1><p>Your OTP code is: <b>${otp}</b></p>`,
    });
  }
}

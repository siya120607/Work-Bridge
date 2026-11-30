import crypto from 'node:crypto';

export interface OtpDispatchResult {
  delivered: boolean;
  mode: 'demo' | 'sms';
  providerName: string;
  notice: string;
  demoCode?: string;
}

/**
 * Provider interface designed so a production SMS gateway (e.g., Twilio, MSG91)
 * can replace DemoSmsProvider without changing auth route contracts.
 */
export interface SmsProvider {
  readonly name: string;
  sendOtp(mobile: string, code: string): Promise<OtpDispatchResult>;
}

export class DemoSmsProvider implements SmsProvider {
  readonly name = 'demo-prototype-provider';

  async sendOtp(_mobile: string, code: string): Promise<OtpDispatchResult> {
    return {
      delivered: true,
      mode: 'demo',
      providerName: this.name,
      notice: 'Prototype Demo Mode: No real SMS was sent. Use the demo verification code shown on screen.',
      demoCode: code,
    };
  }
}

export function generateSixDigitOtp(): string {
  return String(crypto.randomInt(100000, 1000000));
}

export const activeSmsProvider: SmsProvider = new DemoSmsProvider();

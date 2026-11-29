import { ConfigService } from '@nestjs/config';
import { ServiceUnavailableException } from '@nestjs/common';
import { HmacPaymentProvider } from './hmac-payment.provider.js';

describe('HmacPaymentProvider', () => {
  it('fails explicitly when webhook verification is not configured', async () => {
    const provider = new HmacPaymentProvider(new ConfigService({}));

    await expect(
      provider.verifyWebhook(
        Buffer.from('{}'),
        'sha256=unused',
      ),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
  });
});

import { env } from '../../config/env';
import type { PaymentRequest, PaymentResponse } from './types/payment.types';
import { zarinpalPayment } from './gateways/zarinpal';
import { iyzicoPayment } from './gateways/iyzico';
import { stripePayment } from './gateways/stripe';

export async function processPayment(
  request: PaymentRequest
): Promise<PaymentResponse> {
  switch (request.paymentMethod) {
    case 'zarinpal':
      if (request.countryCode !== 'IR') {
        return {
          success: false,
          error: 'Zarinpal is only available for Iran',
        };
      }
      return zarinpalPayment(request);

    case 'iyzico':
      if (request.countryCode !== 'TR') {
        return {
          success: false,
          error: 'iyzico is only available for Turkey',
        };
      }
      return iyzicoPayment(request);

    case 'stripe':
      return stripePayment(request);

    case 'crypto':
      // Direct crypto payment - simplified for MVP
      return {
        success: true,
        transactionId: `crypto_${Date.now()}`,
      };

    default:
      return {
        success: false,
        error: 'Unsupported payment method',
      };
  }
}


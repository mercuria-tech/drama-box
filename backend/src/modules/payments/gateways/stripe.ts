import axios from 'axios';
import { env } from '../../../config/env';
import type { PaymentRequest, PaymentResponse } from '../types/payment.types';

const STRIPE_SECRET_KEY = env.STRIPE_SECRET_KEY || 'YOUR_STRIPE_SECRET_KEY';
const STRIPE_API_URL = 'https://api.stripe.com/v1';

export async function stripePayment(
  request: PaymentRequest
): Promise<PaymentResponse> {
  try {
    // Convert to USD cents (simplified - in production, handle currency conversion)
    const amountInCents = Math.round(request.amount * 0.024); // Approximate conversion

    const response = await axios.post(
      `${STRIPE_API_URL}/checkout/sessions`,
      {
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: request.description,
              },
              unit_amount: amountInCents,
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        success_url: `${env.APP_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${env.APP_URL}/payment/cancel`,
        metadata: {
          userId: request.userId,
          originalAmount: request.amount.toString(),
          originalCurrency: request.currency,
        },
      },
      {
        headers: {
          Authorization: `Bearer ${STRIPE_SECRET_KEY}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    );

    if (response.data.id) {
      return {
        success: true,
        transactionId: response.data.id,
        paymentUrl: response.data.url,
      };
    }

    return {
      success: false,
      error: 'Payment session creation failed',
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.response?.data?.error?.message || error.message || 'Stripe payment error',
    };
  }
}


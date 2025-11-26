import axios from 'axios';
import { env } from '../../../config/env';
import type { PaymentRequest, PaymentResponse } from '../types/payment.types';

const ZARINPAL_MERCHANT_ID = env.ZARINPAL_MERCHANT_ID || 'YOUR_MERCHANT_ID';
const ZARINPAL_API_URL = 'https://api.zarinpal.com/pg/v4/payment';

export async function zarinpalPayment(
  request: PaymentRequest
): Promise<PaymentResponse> {
  try {
    // Create payment request
    const response = await axios.post(
      `${ZARINPAL_API_URL}/request.json`,
      {
        merchant_id: ZARINPAL_MERCHANT_ID,
        amount: request.amount, // in Rials
        callback_url: request.callbackUrl || `${env.APP_URL}/payment/callback/zarinpal`,
        description: request.description,
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (response.data.data.code === 100) {
      return {
        success: true,
        transactionId: response.data.data.authority,
        paymentUrl: `https://www.zarinpal.com/pg/StartPay/${response.data.data.authority}`,
      };
    }

    return {
      success: false,
      error: response.data.data.message || 'Payment request failed',
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Zarinpal payment error',
    };
  }
}

export async function verifyZarinpalPayment(
  authority: string,
  amount: number
): Promise<{ success: boolean; refId?: string; error?: string }> {
  try {
    const response = await axios.post(
      `${ZARINPAL_API_URL}/verify.json`,
      {
        merchant_id: ZARINPAL_MERCHANT_ID,
        amount,
        authority,
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (response.data.data.code === 100) {
      return {
        success: true,
        refId: response.data.data.ref_id.toString(),
      };
    }

    return {
      success: false,
      error: response.data.data.message || 'Payment verification failed',
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Zarinpal verification error',
    };
  }
}


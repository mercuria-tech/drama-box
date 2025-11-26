import axios from 'axios';
import { env } from '../../../config/env';
import type { PaymentRequest, PaymentResponse } from '../types/payment.types';

const IYZICO_API_KEY = env.IYZICO_API_KEY || 'YOUR_API_KEY';
const IYZICO_SECRET_KEY = env.IYZICO_SECRET_KEY || 'YOUR_SECRET_KEY';
const IYZICO_BASE_URL = 'https://api.iyzipay.com';

export async function iyzicoPayment(
  request: PaymentRequest
): Promise<PaymentResponse> {
  try {
    // Convert minor units to major (TRY)
    const price = (request.amount / 100).toFixed(2);

    const response = await axios.post(
      `${IYZICO_BASE_URL}/payment/checkoutform/initialize`,
      {
        locale: 'tr',
        conversationId: `order_${Date.now()}`,
        price,
        paidPrice: price,
        currency: 'TRY',
        basketId: `basket_${request.userId}`,
        paymentGroup: 'PRODUCT',
        callbackUrl: request.callbackUrl || `${env.APP_URL}/payment/callback/iyzico`,
        enabledInstallments: [1],
        buyer: {
          id: request.userId,
          name: 'User',
          surname: 'Name',
          email: 'user@example.com',
        },
        billingAddress: {
          contactName: 'User Name',
          city: 'Istanbul',
          country: 'Turkey',
        },
        basketItems: [
          {
            id: 'item_1',
            name: request.description,
            category1: 'Subscription',
            itemType: 'VIRTUAL',
            price,
          },
        ],
      },
      {
        headers: {
          Authorization: `Basic ${Buffer.from(`${IYZICO_API_KEY}:${IYZICO_SECRET_KEY}`).toString('base64')}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (response.data.status === 'success') {
      return {
        success: true,
        transactionId: response.data.conversationId,
        paymentUrl: response.data.paymentPageUrl,
      };
    }

    return {
      success: false,
      error: response.data.errorMessage || 'Payment request failed',
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'iyzico payment error',
    };
  }
}


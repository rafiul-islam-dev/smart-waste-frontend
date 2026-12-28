import { authenticatedFetch } from "@/lib/authenticated-fetch";

export interface PaymentHistoryItem {
  _id: string;
  requestId:
    | string
    | {
        _id: string;
        requestNumber: string;
        status: string;
        paymentStatus: string;
      };
  customerId: string;
  gateway: "STRIPE" | "SSLCOMMERZ";
  transactionId: string;
  gatewaySessionId?: string;
  amount: number;
  currency: string;
  status: "PENDING" | "PAID" | "FAILED";
  paymentMethod?: string;
  verifiedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentHistoryResponse {
  success: boolean;
  data: PaymentHistoryItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface StripeCheckoutResponse {
  success: boolean;
  message?: string;
  data: {
    checkoutUrl: string;
    sessionId: string;
  };
}

export const paymentService = {
  getMyPaymentHistory: async (
    page = 1,
    limit = 10
  ): Promise<PaymentHistoryResponse> => {
    const response = await authenticatedFetch(
      `/api/payments/my-payments?page=${page}&limit=${limit}`
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message || "Unable to load payment history"
      );
    }

    return result;
  },

  createStripeCheckout: async (
    requestId: string
  ): Promise<StripeCheckoutResponse> => {
    const response = await authenticatedFetch(
      `/api/payments/stripe/checkout/${requestId}`,
      {
        method: "POST",
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message || "Unable to create Stripe checkout"
      );
    }

    return result;
  },
};
import { PaymentIntent, PaymentMethod, PaymentResult, RefundResult } from '../types/Payment';

export class PaymentService {
  private static instance: PaymentService;
  private stripe: any; // In real app, this would be Stripe instance
  private transactions: Map<string, PaymentIntent> = new Map();

  private constructor() {
    this.initializeStripe();
  }

  public static getInstance(): PaymentService {
    if (!PaymentService.instance) {
      PaymentService.instance = new PaymentService();
    }
    return PaymentService.instance;
  }

  private initializeStripe(): void {
    // In a real application, you would initialize Stripe here
    // this.stripe = new Stripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY);
    console.log('Stripe initialized (mock)');
  }

  // Create payment intent
  public async createPaymentIntent(
    amount: number,
    currency: string = 'USD',
    metadata?: Record<string, string>
  ): Promise<{ clientSecret: string; paymentIntentId: string }> {
    // Simulate API call delay
    await this.delay(500);

    const paymentIntentId = this.generateTransactionId();
    const clientSecret = `pi_${paymentIntentId}_secret_${Math.random().toString(36).substr(2, 9)}`;

    const paymentIntent: PaymentIntent = {
      id: paymentIntentId,
      amount: Math.round(amount * 100), // Convert to cents
      currency: currency.toLowerCase(),
      status: 'requires_payment_method',
      clientSecret,
      createdAt: new Date().toISOString(),
      metadata: metadata || {}
    };

    this.transactions.set(paymentIntentId, paymentIntent);

    return { clientSecret, paymentIntentId };
  }

  // Process payment
  public async processPayment(paymentData: {
    amount: number;
    currency?: string;
    paymentMethod: PaymentMethod;
    bookingId: string;
    customerEmail?: string;
  }): Promise<PaymentResult> {
    try {
      // Simulate payment processing delay
      await this.delay(2000);

      // Validate payment method
      const validation = this.validatePaymentMethod(paymentData.paymentMethod);
      if (!validation.isValid) {
        return {
          success: false,
          error: validation.error
        };
      }

      // Simulate payment processing
      const isSuccessful = Math.random() > 0.05; // 95% success rate

      if (!isSuccessful) {
        return {
          success: false,
          error: 'Payment was declined by your bank. Please try a different payment method.'
        };
      }

      const transactionId = this.generateTransactionId();
      
      // Create payment record
      const paymentIntent: PaymentIntent = {
        id: transactionId,
        amount: Math.round(paymentData.amount * 100),
        currency: paymentData.currency?.toLowerCase() || 'usd',
        status: 'succeeded',
        paymentMethod: paymentData.paymentMethod,
        createdAt: new Date().toISOString(),
        confirmedAt: new Date().toISOString(),
        metadata: {
          bookingId: paymentData.bookingId,
          customerEmail: paymentData.customerEmail || ''
        }
      };

      this.transactions.set(transactionId, paymentIntent);

      // Generate receipt
      const receipt = await this.generateReceipt(paymentIntent);

      return {
        success: true,
        transactionId,
        receipt,
        paymentMethod: paymentData.paymentMethod.type
      };

    } catch (error) {
      console.error('Payment processing error:', error);
      return {
        success: false,
        error: 'An unexpected error occurred while processing your payment.'
      };
    }
  }

  // Refund payment
  public async refundPayment(
    transactionId: string,
    amount?: number,
    reason?: string
  ): Promise<RefundResult> {
    try {
      const transaction = this.transactions.get(transactionId);
      
      if (!transaction) {
        return {
          success: false,
          error: 'Transaction not found'
        };
      }

      if (transaction.status !== 'succeeded') {
        return {
          success: false,
          error: 'Cannot refund a transaction that was not successful'
        };
      }

      // Simulate refund processing delay
      await this.delay(1500);

      const refundAmount = amount || transaction.amount;
      const refundId = this.generateTransactionId();

      // Update transaction status
      transaction.status = 'refunded';
      transaction.refundedAt = new Date().toISOString();
      transaction.refundAmount = refundAmount;
      transaction.refundReason = reason;

      return {
        success: true,
        refundId,
        amount: refundAmount / 100, // Convert back to dollars
        estimatedArrival: this.calculateRefundArrival(transaction.paymentMethod?.type || 'card')
      };

    } catch (error) {
      console.error('Refund processing error:', error);
      return {
        success: false,
        error: 'An unexpected error occurred while processing the refund.'
      };
    }
  }

  // Get payment status
  public async getPaymentStatus(transactionId: string): Promise<PaymentIntent | null> {
    await this.delay(200);
    return this.transactions.get(transactionId) || null;
  }

  // Validate payment method
  private validatePaymentMethod(paymentMethod: PaymentMethod): { isValid: boolean; error?: string } {
    switch (paymentMethod.type) {
      case 'card':
        if (!paymentMethod.card) {
          return { isValid: false, error: 'Card details are required' };
        }

        const { number, expiryMonth, expiryYear, cvv } = paymentMethod.card;

        // Basic card number validation (Luhn algorithm would be used in real implementation)
        if (!number || number.length < 13 || number.length > 19) {
          return { isValid: false, error: 'Invalid card number' };
        }

        // Expiry validation
        const currentDate = new Date();
        const currentYear = currentDate.getFullYear();
        const currentMonth = currentDate.getMonth() + 1;

        if (expiryYear < currentYear || (expiryYear === currentYear && expiryMonth < currentMonth)) {
          return { isValid: false, error: 'Card has expired' };
        }

        // CVV validation
        if (!cvv || cvv.length < 3 || cvv.length > 4) {
          return { isValid: false, error: 'Invalid CVV' };
        }

        break;

      case 'paypal':
        if (!paymentMethod.paypal?.email) {
          return { isValid: false, error: 'PayPal email is required' };
        }
        break;

      case 'bank_transfer':
        if (!paymentMethod.bankTransfer?.accountNumber) {
          return { isValid: false, error: 'Bank account details are required' };
        }
        break;

      default:
        return { isValid: false, error: 'Unsupported payment method' };
    }

    return { isValid: true };
  }

  // Generate receipt
  private async generateReceipt(paymentIntent: PaymentIntent): Promise<any> {
    return {
      id: `receipt_${paymentIntent.id}`,
      transactionId: paymentIntent.id,
      amount: paymentIntent.amount / 100,
      currency: paymentIntent.currency.toUpperCase(),
      date: paymentIntent.confirmedAt,
      paymentMethod: this.getPaymentMethodDisplay(paymentIntent.paymentMethod),
      status: 'paid',
      downloadUrl: `/api/receipts/${paymentIntent.id}.pdf`
    };
  }

  // Calculate refund arrival time
  private calculateRefundArrival(paymentMethodType: string): string {
    const now = new Date();
    let daysToAdd = 0;

    switch (paymentMethodType) {
      case 'card':
        daysToAdd = 5; // 5-7 business days for cards
        break;
      case 'paypal':
        daysToAdd = 1; // 1-2 business days for PayPal
        break;
      case 'bank_transfer':
        daysToAdd = 3; // 3-5 business days for bank transfers
        break;
      default:
        daysToAdd = 7;
    }

    const arrivalDate = new Date(now.getTime() + daysToAdd * 24 * 60 * 60 * 1000);
    return arrivalDate.toISOString().split('T')[0]; // Return date in YYYY-MM-DD format
  }

  // Get payment method display name
  private getPaymentMethodDisplay(paymentMethod?: PaymentMethod): string {
    if (!paymentMethod) return 'Unknown';

    switch (paymentMethod.type) {
      case 'card':
        const lastFour = paymentMethod.card?.number?.slice(-4) || '****';
        return `Card ending in ${lastFour}`;
      case 'paypal':
        return `PayPal (${paymentMethod.paypal?.email})`;
      case 'bank_transfer':
        return 'Bank Transfer';
      default:
        return paymentMethod.type;
    }
  }

  // Save payment method for future use
  public async savePaymentMethod(
    customerId: string,
    paymentMethod: PaymentMethod
  ): Promise<{ success: boolean; paymentMethodId?: string; error?: string }> {
    try {
      await this.delay(300);

      // In real implementation, this would save to Stripe Customer
      const paymentMethodId = `pm_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      return {
        success: true,
        paymentMethodId
      };

    } catch (error) {
      return {
        success: false,
        error: 'Failed to save payment method'
      };
    }
  }

  // Get saved payment methods
  public async getSavedPaymentMethods(customerId: string): Promise<PaymentMethod[]> {
    await this.delay(300);
    
    // Mock saved payment methods
    return [
      {
        id: 'pm_1',
        type: 'card',
        card: {
          number: '****-****-****-4242',
          expiryMonth: 12,
          expiryYear: 2025,
          cvv: '***',
          holderName: 'John Doe',
          brand: 'visa'
        }
      },
      {
        id: 'pm_2',
        type: 'paypal',
        paypal: {
          email: 'john.doe@example.com'
        }
      }
    ];
  }

  // Calculate processing fees
  public calculateProcessingFee(amount: number, paymentMethodType: string): number {
    let feePercentage = 0;
    let fixedFee = 0;

    switch (paymentMethodType) {
      case 'card':
        feePercentage = 0.029; // 2.9%
        fixedFee = 0.30;
        break;
      case 'paypal':
        feePercentage = 0.034; // 3.4%
        fixedFee = 0.30;
        break;
      case 'bank_transfer':
        feePercentage = 0.008; // 0.8%
        fixedFee = 0;
        break;
    }

    return Math.round((amount * feePercentage + fixedFee) * 100) / 100;
  }

  // Helper methods
  private generateTransactionId(): string {
    return 'txn_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Get transaction history
  public getTransactionHistory(customerId?: string): PaymentIntent[] {
    const transactions = Array.from(this.transactions.values());
    
    if (customerId) {
      return transactions.filter(t => t.metadata?.customerId === customerId);
    }
    
    return transactions.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }
}

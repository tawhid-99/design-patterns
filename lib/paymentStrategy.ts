import { Logger } from "./logger";

export interface PaymentStrategy {
  pay(amount: number): Promise<{ success: boolean; transactionId: string; details: string }>;
}

export class CreditCardStrategy implements PaymentStrategy {
  private cardNumber: string;
  private holderName: string;
  private cvv: string;

  constructor(cardNumber: string, holderName: string, cvv: string) {
    this.cardNumber = cardNumber;
    this.holderName = holderName;
    this.cvv = cvv;
  }

  public async pay(amount: number): Promise<{ success: boolean; transactionId: string; details: string }> {
    const logger = await Logger.getInstance();
    await logger.info(
      `[Strategy - Credit Card] Initiating CC capture of $${amount.toFixed(2)} for cardholder "${this.holderName}"`
    );

    // Mocks simple credit processing acquisition delay
    await new Promise((resolve) => setTimeout(resolve, 400));

    const lastFour = this.cardNumber.slice(-4) || "0000";
    const transactionId = `txn-cc-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    return {
      success: true,
      transactionId,
      details: `Credit Card ending in *${lastFour} charged successfully.`,
    };
  }
}

export class PayPalStrategy implements PaymentStrategy {
  private email: string;

  constructor(email: string) {
    this.email = email;
  }

  public async pay(amount: number): Promise<{ success: boolean; transactionId: string; details: string }> {
    const logger = await Logger.getInstance();
    await logger.info(
      `[Strategy - PayPal] Transferring $${amount.toFixed(2)} from PayPal wallet account: "${this.email}"`
    );

    await new Promise((resolve) => setTimeout(resolve, 350));

    const transactionId = `txn-pp-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    return {
      success: true,
      transactionId,
      details: `PayPal payment processed. Account debited: "${this.email}".`,
    };
  }
}

export class CryptoStrategy implements PaymentStrategy {
  private walletAddress: string;
  private network: string;

  constructor(walletAddress: string, network: string) {
    this.walletAddress = walletAddress;
    this.network = network;
  }

  public async pay(amount: number): Promise<{ success: boolean; transactionId: string; details: string }> {
    const logger = await Logger.getInstance();
    await logger.info(
      `[Strategy - Crypto] Processing token ledger sweep of $${amount.toFixed(2)} on network "${this.network}"`
    );
    await logger.debug(
      `[Strategy - Crypto] Ingestion Wallet Destination: "${this.walletAddress}"`
    );

    await new Promise((resolve) => setTimeout(resolve, 500));

    const transactionId = `txn-eth-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const shortAddress = `${this.walletAddress.substring(0, 6)}...${this.walletAddress.slice(-4)}`;

    return {
      success: true,
      transactionId,
      details: `On-chain block generated on network "${this.network}". Address: ${shortAddress}`,
    };
  }
}

export class PaymentProcessor {
  private strategy: PaymentStrategy | null = null;

  public setStrategy(strategy: PaymentStrategy): void {
    this.strategy = strategy;
  }

  public async processPayment(amount: number): Promise<{ success: boolean; transactionId: string; details: string }> {
    if (!this.strategy) {
      throw new Error("Payment strategy is not configured in context processor.");
    }
    return this.strategy.pay(amount);
  }
}

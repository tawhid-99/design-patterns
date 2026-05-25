import { NextRequest, NextResponse } from "next/server";
import { PaymentProcessor, CreditCardStrategy, PayPalStrategy, CryptoStrategy } from "../../../lib/paymentStrategy";
import {
  EventNotificationSystem,
  EmailAlertObserver,
  SmsAlertObserver,
  SecurityAuditObserver,
  AnalyticsObserver,
  Event
} from "../../../lib/observer";
import { withAuth } from "../../../lib/apiDecorator";
import { Logger } from "../../../lib/logger";

export const POST = withAuth(async (req: NextRequest) => {
  try {
    const body = await req.json();
    const { amount, method, details, activeObservers } = body;

    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      return NextResponse.json({ error: "Invalid payment amount." }, { status: 400 });
    }

    if (!method || !["credit_card", "paypal", "crypto"].includes(method)) {
      return NextResponse.json({ error: "Invalid payment method." }, { status: 400 });
    }

    const logger = await Logger.getInstance();
    await logger.info(`[Payment Controller] Request to process $${Number(amount).toFixed(2)} payment via ${method}`);

    // Select and configure the appropriate Strategy
    const processor = new PaymentProcessor();
    
    if (method === "credit_card") {
      const { cardNumber, holderName, cvv } = details || {};
      if (!cardNumber || !holderName || !cvv) {
        return NextResponse.json({ error: "Credit card details missing." }, { status: 400 });
      }
      processor.setStrategy(new CreditCardStrategy(cardNumber, holderName, cvv));
    } else if (method === "paypal") {
      const { email } = details || {};
      if (!email) {
        return NextResponse.json({ error: "PayPal email missing." }, { status: 400 });
      }
      processor.setStrategy(new PayPalStrategy(email));
    } else if (method === "crypto") {
      const { walletAddress, network } = details || {};
      if (!walletAddress || !network) {
        return NextResponse.json({ error: "Crypto wallet details missing." }, { status: 400 });
      }
      processor.setStrategy(new CryptoStrategy(walletAddress, network));
    }

    // Execute payment delegation
    const result = await processor.processPayment(Number(amount));

    // Handle Observer Pub/Sub alerts dynamically based on active subscribers checklist
    if (activeObservers && Array.isArray(activeObservers)) {
      const eventSystem = new EventNotificationSystem();
      
      if (activeObservers.includes("email")) {
        eventSystem.subscribe("email", new EmailAlertObserver());
      }
      if (activeObservers.includes("sms")) {
        eventSystem.subscribe("sms", new SmsAlertObserver());
      }
      if (activeObservers.includes("security")) {
        eventSystem.subscribe("security", new SecurityAuditObserver());
      }
      if (activeObservers.includes("analytics")) {
        eventSystem.subscribe("analytics", new AnalyticsObserver());
      }

      const event: Event = {
        type: "PAYMENT_PROCESSED",
        timestamp: new Date().toISOString(),
        payload: {
          id: result.transactionId,
          amount: Number(amount),
          method,
          email: details?.email || "customer@sandbox-payments.net",
          phone: "+15559990111"
        }
      };

      await eventSystem.notify(event);
    }

    return NextResponse.json({
      success: true,
      transactionId: result.transactionId,
      details: result.details,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
});

import { Logger } from "./logger";

export interface Event {
  type: "USER_CREATED" | "USER_IMPORTED" | "PAYMENT_PROCESSED";
  timestamp: string;
  payload: any;
}

export interface Observer {
  name: string;
  update(event: Event): Promise<void>;
}

export class EmailAlertObserver implements Observer {
  public name = "EmailAlertObserver";

  public async update(event: Event): Promise<void> {
    const logger = await Logger.getInstance();
    const target = event.payload.email || "user@example.com";
    await logger.info(
      `[Observer - Email Alert] Simulated email dispatched to "${target}" for event type: ${event.type}.`
    );
  }
}

export class SmsAlertObserver implements Observer {
  public name = "SmsAlertObserver";

  public async update(event: Event): Promise<void> {
    const logger = await Logger.getInstance();
    const target = event.payload.phone || "+15550199";
    await logger.info(
      `[Observer - SMS Alert] Simulated SMS dispatched to "${target}" for event type: ${event.type}.`
    );
  }
}

export class SecurityAuditObserver implements Observer {
  public name = "SecurityAuditObserver";

  public async update(event: Event): Promise<void> {
    const logger = await Logger.getInstance();
    const actor = event.payload.id || "anonymous-actor";
    await logger.warn(
      `[Observer - Security Audit] SECURITY LOG: Audit trace recorded for "${actor}" doing event: ${event.type}.`
    );
  }
}

export class AnalyticsObserver implements Observer {
  public name = "AnalyticsObserver";

  public async update(event: Event): Promise<void> {
    const logger = await Logger.getInstance();
    const dataSummary = JSON.stringify(event.payload).substring(0, 60);
    await logger.debug(
      `[Observer - Analytics] ANALYTICS METRIC: Ingested event ${event.type} with payload summary: ${dataSummary}...`
    );
  }
}

export class EventNotificationSystem {
  private observers: Map<string, Observer> = new Map();

  public subscribe(key: string, observer: Observer): void {
    this.observers.set(key, observer);
  }

  public unsubscribe(key: string): void {
    this.observers.delete(key);
  }

  public async notify(event: Event): Promise<void> {
    for (const observer of this.observers.values()) {
      try {
        await observer.update(event);
      } catch (err) {
        console.error(`Error notifying observer ${observer.name}:`, err);
      }
    }
  }
}

import { Logger } from "./logger";

export type NotificationType = "email" | "sms" | "push";

export interface Notification {
  send(message: string): Promise<void>;
}

class EmailNotification implements Notification {
  public async send(message: string): Promise<void> {
    const logger = await Logger.getInstance();
    await logger.info(`[Email Service] Notification dispatched: ${message}`);
  }
}

class SmsNotification implements Notification {
  public async send(message: string): Promise<void> {
    const logger = await Logger.getInstance();
    await logger.info(`[SMS Gateway] Notification dispatched: ${message}`);
  }
}

class PushNotification implements Notification {
  public async send(message: string): Promise<void> {
    const logger = await Logger.getInstance();
    await logger.info(`[Push Service] Notification dispatched: ${message}`);
  }
}

export class NotificationFactory {
  public static create(type: NotificationType): Notification {
    switch (type) {
      case "email":
        return new EmailNotification();
      case "sms":
        return new SmsNotification();
      case "push":
        return new PushNotification();
      default:
        throw new Error(`Unsupported notification type: ${type}`);
    }
  }
}

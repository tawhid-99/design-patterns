import { NextRequest, NextResponse } from "next/server";
import { UserBuilder } from "../../../lib/userBuilder";
import { Logger } from "../../../lib/logger";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { firstName, lastName, email, phone, pushToken, age, metadata, activeObservers } = body;
    
    if (!firstName || !lastName) {
      return NextResponse.json({ error: "First name and last name are required" }, { status: 400 });
    }
    
    // Construct user step by step using the Builder Pattern
    const builder = new UserBuilder(firstName, lastName);
    
    if (email) builder.withEmail(email);
    if (phone) builder.withPhone(phone);
    if (pushToken) builder.withPushToken(pushToken);
    if (age !== undefined && age !== null && age !== "") {
      const parsedAge = Number(age);
      if (!isNaN(parsedAge)) {
        builder.withAge(parsedAge);
      }
    }
    if (metadata && typeof metadata === "object") {
      builder.withMetadata(metadata);
    }
    
    const user = builder.build();
    
    // Log user creation using our Singleton Logger
    const logger = await Logger.getInstance();
    await logger.info(`[User Builder] Successfully built user instance: ${user.id} (${firstName} ${lastName})`);
    await logger.debug(`[User Builder] Full user payload: ${JSON.stringify(user)}`);
    
    // Handle Observer Pub/Sub alerts dynamically based on active subscribers checklist
    if (activeObservers && Array.isArray(activeObservers)) {
      const { EventNotificationSystem, EmailAlertObserver, SmsAlertObserver, SecurityAuditObserver, AnalyticsObserver } = await import("../../../lib/observer");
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

      await eventSystem.notify({
        type: "USER_CREATED",
        timestamp: new Date().toISOString(),
        payload: user
      });
    }
    
    return NextResponse.json({
      success: true,
      user,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

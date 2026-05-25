import { NextRequest, NextResponse } from "next/server";
import { ExternalUserApi } from "../../../../lib/externalUserApi";
import { UserAdapter } from "../../../../lib/userAdapter";
import { Logger } from "../../../../lib/logger";
import { withAuth } from "../../../../lib/apiDecorator";

export const POST = withAuth(async (req: NextRequest) => {
  try {
    const body = await req.json();
    const { id, activeObservers } = body;
    
    if (!id) {
      return NextResponse.json({ error: "Legacy user ID is required." }, { status: 400 });
    }
    
    const logger = await Logger.getInstance();
    await logger.info(`[Import Controller] Request received to import legacy user: "${id}"`);
    
    const externalApi = new ExternalUserApi();
    const adapter = new UserAdapter(externalApi);
    
    const adaptedUser = await adapter.getUserById(id);
    
    if (!adaptedUser) {
      await logger.warn(`[Import Controller] Legacy user "${id}" not found in external system.`);
      return NextResponse.json({ error: `Legacy user ${id} not found.` }, { status: 404 });
    }
    
    await logger.info(`[Import Controller] Successfully adapted user "${id}" into modern standard: ${JSON.stringify(adaptedUser)}`);
    
    // Handle Observer Pub/Sub alerts dynamically based on active subscribers checklist
    if (activeObservers && Array.isArray(activeObservers)) {
      const { EventNotificationSystem, EmailAlertObserver, SmsAlertObserver, SecurityAuditObserver, AnalyticsObserver } = await import("../../../../lib/observer");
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
        type: "USER_IMPORTED",
        timestamp: new Date().toISOString(),
        payload: adaptedUser
      });
    }
    
    return NextResponse.json({
      success: true,
      user: adaptedUser,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
});

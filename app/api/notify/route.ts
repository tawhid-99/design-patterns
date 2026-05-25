import { NextRequest, NextResponse } from "next/server";
import { NotificationFactory, type NotificationType } from "../../../lib/notificationFactory";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { type, message } = body;
    
    if (!type || !message) {
      return NextResponse.json({ error: "Type and message are required" }, { status: 400 });
    }
    
    if (type !== "email" && type !== "sms" && type !== "push") {
      return NextResponse.json({ error: "Invalid notification type" }, { status: 400 });
    }
    
    const notification = NotificationFactory.create(type as NotificationType);
    await notification.send(message);
    
    return NextResponse.json({
      success: true,
      channel: type,
      message,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

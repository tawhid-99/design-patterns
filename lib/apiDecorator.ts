import { NextRequest, NextResponse } from "next/server";
import { Logger } from "./logger";

export type RouteHandler = (
  request: NextRequest,
  ...args: any[]
) => Promise<NextResponse> | Promise<Response>;

const MOCK_TOKEN = "sandbox-secure-auth-token";

export function withAuth(handler: RouteHandler): RouteHandler {
  return async (request: NextRequest, ...args: any[]) => {
    const logger = await Logger.getInstance();
    const authHeader = request.headers.get("Authorization") || "";
    
    const url = new URL(request.url);
    const actionName = `${request.method} ${url.pathname}`;
    
    if (!authHeader) {
      await logger.warn(`[Decorator Security] Access Denied to ${actionName}: Missing Authorization header.`);
      return NextResponse.json(
        { error: "Unauthorized: Missing Authorization header." },
        { status: 401 }
      );
    }
    
    const token = authHeader.replace(/^Bearer\s+/i, "").trim();
    
    if (token !== MOCK_TOKEN) {
      await logger.error(`[Decorator Security] Access Blocked to ${actionName}: Invalid Bearer Token: "${token.substring(0, 8)}..."`);
      return NextResponse.json(
        { error: "Unauthorized: Invalid authorization token." },
        { status: 401 }
      );
    }
    
    await logger.info(`[Decorator Security] Access Granted to ${actionName}.`);
    return handler(request, ...args);
  };
}

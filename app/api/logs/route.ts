import { NextRequest, NextResponse } from "next/server";
import { Logger } from "../../../lib/logger";
import { readFile } from "fs/promises";
import { join } from "path";
import { withAuth } from "../../../lib/apiDecorator";

export async function GET() {
  await Logger.getInstance();
  const filePath = join(process.cwd(), "logs", "app.log");
  
  try {
    const data = await readFile(filePath, "utf8");
    const lines = data.split("\n").filter((l) => l.trim() !== "");
    const parsedLogs = lines.map((line, idx) => {
      const match = line.match(/^\[(.*?)\]\s+\[(.*?)\]\s+(.*)$/);
      if (match) {
        return {
          id: `${idx}-${match[1]}`,
          timestamp: match[1],
          level: match[2],
          message: match[3],
          raw: line,
        };
      }
      return { id: `${idx}`, timestamp: "", level: "INFO", message: line, raw: line };
    });
    return NextResponse.json({ logs: parsedLogs });
  } catch (error: any) {
    if (error.code === "ENOENT") {
      return NextResponse.json({ logs: [] });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { level, message } = body;
    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }
    
    const logger = await Logger.getInstance();
    
    switch (level) {
      case "DEBUG":
        await logger.debug(message);
        break;
      case "WARN":
        await logger.warn(message);
        break;
      case "ERROR":
        await logger.error(message);
        break;
      case "INFO":
      default:
        await logger.info(message);
        break;
    }
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export const DELETE = withAuth(async (req: NextRequest) => {
  try {
    const logger = await Logger.getInstance();
    await logger.clear();
    await logger.info("Server logs cleared by user request.");
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
});

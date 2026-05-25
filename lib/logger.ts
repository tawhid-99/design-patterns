import { appendFile, mkdir, writeFile } from "fs/promises";
import { dirname, join } from "path";

export type LogLevel = "DEBUG" | "INFO" | "WARN" | "ERROR";

export class Logger {
  private static instance: Logger | null = null;
  private static initPromise: Promise<Logger> | null = null;
  private readonly filePath: string;

  private constructor(filePath?: string) {
    this.filePath = filePath ?? join(process.cwd(), "logs", "app.log");
  }

  public static async getInstance(filePath?: string): Promise<Logger> {
    if (!Logger.instance) {
      if (!Logger.initPromise) {
        Logger.initPromise = (async () => {
          const logger = new Logger(filePath);
          await logger.ensureLogDirectory();
          Logger.instance = logger;
          return logger;
        })();
      }
      await Logger.initPromise;
    }

    return Logger.instance!;
  }

  private async ensureLogDirectory(): Promise<void> {
    const dir = dirname(this.filePath);
    await mkdir(dir, { recursive: true });
  }

  private formatMessage(level: LogLevel, message: string): string {
    const timestamp = new Date().toISOString();
    return `[${timestamp}] [${level}] ${message}`;
  }

  private async write(message: string): Promise<void> {
    const line = `${message}\n`;
    await appendFile(this.filePath, line, "utf8");
  }

  public async clear(): Promise<void> {
    await writeFile(this.filePath, "", "utf8");
  }

  public async debug(message: string): Promise<void> {
    const formatted = this.formatMessage("DEBUG", message);
    console.debug(formatted);
    await this.write(formatted);
  }

  public async info(message: string): Promise<void> {
    const formatted = this.formatMessage("INFO", message);
    console.info(formatted);
    await this.write(formatted);
  }

  public async warn(message: string): Promise<void> {
    const formatted = this.formatMessage("WARN", message);
    console.warn(formatted);
    await this.write(formatted);
  }

  public async error(message: string): Promise<void> {
    const formatted = this.formatMessage("ERROR", message);
    console.error(formatted);
    await this.write(formatted);
  }
}

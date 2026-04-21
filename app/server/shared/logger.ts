import { Service } from "@freshgum/typedi";

export type LogLevel = "debug" | "info" | "warn" | "error";

@Service([])
export class Logger {
  private readonly prefix = "[app]";

  private write(level: LogLevel, message: string, meta?: unknown) {
    const payload = meta === undefined ? "" : ` ${JSON.stringify(meta)}`;
    // eslint-disable-next-line no-console
    console[level === "debug" ? "log" : level](
      `${this.prefix} ${level.toUpperCase()} ${message}${payload}`,
    );
  }

  debug(message: string, meta?: unknown) {
    this.write("debug", message, meta);
  }
  info(message: string, meta?: unknown) {
    this.write("info", message, meta);
  }
  warn(message: string, meta?: unknown) {
    this.write("warn", message, meta);
  }
  error(message: string, meta?: unknown) {
    this.write("error", message, meta);
  }
}

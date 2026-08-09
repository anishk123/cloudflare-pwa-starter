export type LogLevel = 'debug' | 'info' | 'warn' | 'error';
export type LogEvent = {
  level: LogLevel;
  event: string;
  requestId?: string;
  tenantId?: string;
  data?: Record<string, unknown>;
};

export function createLogger(write: (entry: LogEvent & { timestamp: string }) => void = console.log) {
  return (entry: LogEvent) => write({ ...entry, timestamp: new Date().toISOString() });
}

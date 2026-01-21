import { appendFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inspect } from 'node:util';

const __dirname = dirname(fileURLToPath(import.meta.url));
const LOG_DIR = join(__dirname, '../../logs');
const LOG_FILE = join(LOG_DIR, 'server.log');

// Ensure logs directory exists
try {
  mkdirSync(LOG_DIR, { recursive: true });
} catch {
  // Directory already exists
}

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

function formatMessage(level: LogLevel, message: string, meta?: unknown): string {
  const timestamp = new Date().toISOString();
  const metaStr = meta !== undefined ? ` ${JSON.stringify(meta)}` : '';
  return `[${timestamp}] [${level.toUpperCase()}] ${message}${metaStr}\n`;
}

function log(level: LogLevel, message: string, meta?: unknown): void {
  const formatted = formatMessage(level, message, meta);
  appendFileSync(LOG_FILE, formatted);
}

export const logger = {
  debug: (message: string, meta?: unknown) => log('debug', message, meta),
  info: (message: string, meta?: unknown) => log('info', message, meta),
  warn: (message: string, meta?: unknown) => log('warn', message, meta),
  error: (message: string, meta?: unknown) => log('error', message, meta),
  dir: (obj: unknown, options?: { depth?: number }) => {
    const timestamp = new Date().toISOString();
    const output = inspect(obj, { depth: options?.depth ?? 4, colors: false });
    appendFileSync(LOG_FILE, `[${timestamp}] [DIR]\n${output}\n`);
  },
};

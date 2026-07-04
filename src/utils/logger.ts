import pino from 'pino';
import { config } from '../config/index.js';

export const logger = pino({
  level: config.log.level,
  transport: config.log.pretty
    ? {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'SYS:standard',
        },
      }
    : undefined,
});

export function createLogger(context: string) {
  return logger.child({ context });
}

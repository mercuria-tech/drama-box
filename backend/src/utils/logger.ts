import pino from 'pino';
import pinoHttp from 'pino-http';
import { env } from '../config/env';

const loggerOptions: any = {
  level: env.NODE_ENV === 'production' ? 'info' : 'debug',
};

if (env.NODE_ENV !== 'production') {
  loggerOptions.transport = {
    target: 'pino-pretty',
    options: { colorize: true, translateTime: 'SYS:standard' },
  };
}

export const logger = pino(loggerOptions);

export const httpLogger = pinoHttp({
  logger,
  customSuccessMessage: (_req, res) => `request completed with status ${res.statusCode}`,
});


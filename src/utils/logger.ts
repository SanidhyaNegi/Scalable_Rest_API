import winston from 'winston';
import path from 'path';

const logsDir = path.join(process.cwd(), 'logs');

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.printf((info) => {
      const base = `${info.timestamp} [${info.level.toUpperCase()}]`;
      if (info.stack) {
        return `${base}: ${info.message}\n${info.stack}`;
      }
      return `${base}: ${info.message}`;
    })
  ),
  defaultMeta: { service: 'api' },
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.printf((info) => {
          const base = `${info.timestamp} [${info.level}]`;
          if (info.stack) {
            return `${base}: ${info.message}\n${info.stack}`;
          }
          return `${base}: ${info.message}`;
        })
      )
    }),
    new winston.transports.File({
      filename: path.join(logsDir, 'error.log'),
      level: 'error'
    }),
    new winston.transports.File({
      filename: path.join(logsDir, 'combined.log')
    })
  ]
});

// Log unhandled exceptions
logger.exceptions.handle(new winston.transports.File({ filename: path.join(logsDir, 'exceptions.log') }));

// Log unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

export default logger;

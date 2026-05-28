import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class LoggingMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');
  private readonly logFile = path.join(process.cwd(), 'logs.txt');

  use(req: Request, res: Response, next: NextFunction): void {
    const { method, originalUrl } = req;
    const start = Date.now();

    res.on('finish', () => {
      const { statusCode } = res;
      const elapsed = Date.now() - start;
      const logMessage = `[${new Date().toISOString()}] ${method} ${originalUrl} ${statusCode} - ${elapsed}ms`;

      this.logger.log(logMessage);

      fs.appendFile(this.logFile, logMessage + '\n', (err) => {
        if (err) this.logger.error('Error writing to log file', err);
      });
    });

    next();
  }
}

import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

@Injectable()
export class LogMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction): void {
    const startTime = Date.now();
    const { method, originalUrl } = req;

    res.on('finish', () => {
      const durationMs = Date.now() - startTime;
      const { statusCode } = res;
      this.logger.log(
        `${method} ${originalUrl} -> ${statusCode} (${durationMs}ms)`,
      );
    });

    next();
  }
}

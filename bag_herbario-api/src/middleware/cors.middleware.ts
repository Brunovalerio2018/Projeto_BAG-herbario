
import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

@Injectable()
export class CorsMiddleware implements NestMiddleware {
  private readonly allowedOrigins = [
    'http://localhost:3000',
    'http://localhost:5173',
    'http://localhost:5174',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:5174',
    'http://192.168.0.10:3000',
    'http://192.168.0.10:5173',
    'http://192.168.0.10:5174',
  ];

  use(req: Request, res: Response, next: NextFunction) {
    const origin = req.headers.origin;

    // Requisições sem Origin (ex.: curl, health checks)
    if (!origin) {
      return next();
    }

    // Verifica se a origem está autorizada
    if (!this.allowedOrigins.includes(origin)) {
      console.warn(`Origin não permitida: ${origin}`);
      return res.status(403).send('Not allowed by CORS');
    }

    res.header('Access-Control-Allow-Origin', origin);
    res.header('Vary', 'Origin');
    res.header('Access-Control-Allow-Credentials', 'true');

    res.header(
      'Access-Control-Allow-Methods',
      'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    );

    res.header(
      'Access-Control-Allow-Headers',
      'Origin, X-Requested-With, Content-Type, Accept, Authorization, X-App-Origin',
    );

    // Tratamento de preflight
    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }

    next();
  }
}

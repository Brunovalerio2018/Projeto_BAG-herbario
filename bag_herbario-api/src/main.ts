import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { setupSwagger } from './utils/swagger-config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Validação global dos DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Tratamento global padronizado de exceções HTTP
  app.useGlobalFilters(new HttpExceptionFilter());

  // Documentação Swagger
  setupSwagger(app);

  // Porta da API
  const port = Number(process.env.PORT) || 3000;

  // Permite conexões da rede local
  await app.listen(port, '0.0.0.0');

  console.log('');
  console.log('======================================');
  console.log('       BAG + HERBÁRIO API ONLINE');
  console.log('======================================');
  console.log(`API Local:  http://localhost:${port}`);
  console.log(`API Rede:   http://192.168.0.10:${port}`);
  console.log(`Swagger:    http://localhost:${port}/api/docs`);
  console.log(`Health:     http://localhost:${port}/health`);
  console.log('======================================');
}

bootstrap();

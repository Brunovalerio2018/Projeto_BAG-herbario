import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import axios from 'axios';
import fs from 'node:fs';
import path from 'node:path';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { getLocalIpv4Addresses } from './utils/network-ips';
import { setupSwagger } from './utils/swagger-config';

function resolverPastaFrontend(): string {
  if (process.env.FRONTEND_DIR && fs.existsSync(process.env.FRONTEND_DIR)) {
    return path.resolve(process.env.FRONTEND_DIR);
  }

  const pastaIrma = path.resolve(process.cwd(), '..', 'frontend');
  if (fs.existsSync(pastaIrma)) {
    return pastaIrma;
  }

  return 'C:\\Users\\Thales\\Desktop\\bag-herbario_inteligente\\Projeto_BAG-herbario\\frontend';
}

async function verificarFrontendComAxios(
  port: number,
  tentativas = 15,
  intervaloMs = 500,
): Promise<string> {
  const url = `http://localhost:${port}`;
  for (let i = 0; i < tentativas; i++) {
    try {
      const resposta = await axios.get<string>(url, {
        timeout: 1500,
        responseType: 'text',
      });
      const temIndex =
        typeof resposta.data === 'string' &&
        (resposta.data.includes('id="root"') ||
          resposta.data.toLowerCase().includes('<!doctype html'));
      return temIndex
        ? `Online (HTTP ${resposta.status} - index.html acessível)`
        : `Online (HTTP ${resposta.status})`;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, intervaloMs));
    }
  }
  return `Aguardando em ${url}`;
}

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

  const networkIps = getLocalIpv4Addresses();

  console.log('');
  console.log('======================================');
  console.log('       BAG + HERBÁRIO API ONLINE');
  console.log('======================================');
  console.log(`API Local:  http://localhost:${port}`);
  if (networkIps.length > 0) {
    for (const ip of networkIps) {
      console.log(`API Rede:   http://${ip}:${port}`);
    }
  } else {
    console.log('API Rede:   nenhum IPv4 de rede detectado');
  }
  console.log(`Swagger:    http://localhost:${port}/api/docs`);
  console.log(`Health:     http://localhost:${port}/health`);
  console.log('======================================');

  // Verificação do Frontend via Axios e exibição dos endereços
  const frontPort = Number(process.env.FRONT_PORT) || 5174;
  const frontDir = resolverPastaFrontend();
  const statusFront = await verificarFrontendComAxios(frontPort);

  console.log('');
  console.log('======================================');
  console.log('      BAG + HERBÁRIO FRONT CHECK');
  console.log('======================================');
  console.log(`Pasta:      ${frontDir}`);
  console.log(`  ➜  Local:   http://localhost:${frontPort}/`);
  if (networkIps.length > 0) {
    for (const ip of networkIps) {
      console.log(`  ➜  Network: http://${ip}:${frontPort}/`);
    }
  } else {
    console.log('  ➜  Network: nenhum IPv4 de rede detectado');
  }
  console.log(`  ➜  Axios:   ${statusFront}`);
  console.log('======================================');
}

bootstrap();
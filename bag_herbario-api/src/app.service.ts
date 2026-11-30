import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { spawn } from 'child_process';

@Injectable()
export class AppService implements OnApplicationBootstrap {
  private readonly logger = new Logger(AppService.name);
  private frontendStarted = false;

  getHello(): string {
    return 'BAG & Herbário Inteligente API ativa.';
  }

  onApplicationBootstrap(): void {
    if (process.env.NODE_ENV === 'production' || this.frontendStarted) {
      return;
    }

    this.frontendStarted = true;
    const frontendPath =
      'C:\\Users\\brunn\\Desktop\\Projeto_BAG-Herbario\\frontend';

    this.logger.log('Iniciando frontend em nova janela do PowerShell...');

    const child = spawn(
      'powershell.exe',
      [
        '-NoExit',
        '-Command',
        `Set-Location -LiteralPath '${frontendPath}'; npm run dev -- --host --port 5174`,
      ],
      {
        detached: true,
        stdio: 'ignore',
        windowsHide: false,
      },
    );

    child.unref();
  }
}
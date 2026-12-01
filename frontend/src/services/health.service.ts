import { api } from '../config/api';

export interface ApiStatus {
  online: boolean;
  message: string;
  checkedAt: string;
  latencyMs?: number;
}

export const healthService = {
  /**
   * Verificação pontual e rápida (ideal para polling contínuo e recuperação automática).
   */
  async checkOnce(timeoutMs = 2500): Promise<ApiStatus> {
    const inicio = performance.now();

    try {
      const response = await api.get('/', { timeout: timeoutMs });
      const latencyMs = Math.round(performance.now() - inicio);

      return {
        online: true,
        message:
          typeof response.data === 'string'
            ? response.data
            : 'API conectada com sucesso',
        checkedAt: new Date().toLocaleTimeString('pt-BR'),
        latencyMs,
      };
    } catch (err) {
      return {
        online: false,
        message:
          err instanceof Error ? err.message : 'API indisponível',
        checkedAt: new Date().toLocaleTimeString('pt-BR'),
      };
    }
  },

  /**
   * Mantido para compatibilidade com chamadas que aguardam múltiplas tentativas.
   */
  async checkConnection(retries = 6, delayMs = 1500): Promise<ApiStatus> {
    for (let attempt = 1; attempt <= retries; attempt++) {
      const status = await this.checkOnce(Math.min(delayMs + 1000, 3000));
      if (status.online) {
        return status;
      }
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }

    return {
      online: false,
      message: 'API indisponível',
      checkedAt: new Date().toLocaleTimeString('pt-BR'),
    };
  },
};
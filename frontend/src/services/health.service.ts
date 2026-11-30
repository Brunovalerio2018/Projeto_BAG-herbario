import { api } from '../config/api';

export interface ApiStatus {
  online: boolean;
  message: string;
  checkedAt: string;
}

export const healthService = {
  async checkConnection(retries = 6, delayMs = 1500): Promise<ApiStatus> {
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        const response = await api.get('/');
        return {
          online: true,
          message:
            typeof response.data === 'string'
              ? response.data
              : 'API conectada com sucesso',
          checkedAt: new Date().toLocaleTimeString('pt-BR'),
        };
      } catch (err) {
        const isLastAttempt = attempt === retries;
        if (isLastAttempt) {
          return {
            online: false,
            message:
              err instanceof Error ? err.message : 'API indisponível',
            checkedAt: new Date().toLocaleTimeString('pt-BR'),
          };
        }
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
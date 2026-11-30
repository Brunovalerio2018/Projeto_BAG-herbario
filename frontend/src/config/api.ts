
import axios, { AxiosError } from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://192.168.0.10:3000';

export const api = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    'x-app-origin': 'bag-herbario-web',
  },
});

// Interceptor de requisição
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('bag_herbario_token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// Interceptor de resposta
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string | string[] }>) => {
    const rawMessage =
      error.response?.data?.message ||
      error.message ||
      'Erro de comunicação com a API';

    const message = Array.isArray(rawMessage)
      ? rawMessage.join(', ')
      : rawMessage;

    const isLoginRoute = error.config?.url?.includes('/auth/login');

    if (error.response?.status === 401 && !isLoginRoute) {
      localStorage.removeItem('bag_herbario_token');
    }

    return Promise.reject(new Error(message));
  },
);

export async function verificarConexaoApi(): Promise<string> {
  const { data } = await api.get('/');

  return typeof data === 'string'
    ? data
    : 'API conectada com sucesso';
}

export default api;

import { useCallback, useEffect, useRef, useState } from 'react';
import { type ApiStatus, healthService } from '../services/health.service';

export type ConexaoEstado = 'checking' | 'online' | 'reconnecting' | 'offline';

interface UseApiHealthOptions {
  onlineIntervalMs?: number;
  retryIntervalMs?: number;
  falhasParaOffline?: number;
}

export function useApiHealth({
  onlineIntervalMs = 4000,
  retryIntervalMs = 2000,
  falhasParaOffline = 2,
}: UseApiHealthOptions = {}) {
  const [estado, setEstado] = useState<ConexaoEstado>('checking');
  const [status, setStatus] = useState<ApiStatus>({
    online: false,
    message: 'Verificando conexão...',
    checkedAt: '--:--:--',
  });

  const falhasConsecutivasRef = useRef(0);
  const jaEsteveOnlineRef = useRef(false);
  const emExecucaoRef = useRef(false);

  const verificarAgora = useCallback(async () => {
    if (emExecucaoRef.current) return;
    emExecucaoRef.current = true;

    try {
      const resultado = await healthService.checkOnce(2500);
      setStatus(resultado);

      if (resultado.online) {
        falhasConsecutivasRef.current = 0;
        jaEsteveOnlineRef.current = true;
        setEstado('online');
      } else {
        falhasConsecutivasRef.current += 1;

        if (jaEsteveOnlineRef.current && falhasConsecutivasRef.current < falhasParaOffline) {
          setEstado('reconnecting');
        } else {
          setEstado('offline');
        }
      }
    } finally {
      emExecucaoRef.current = false;
    }
  }, [falhasParaOffline]);

  useEffect(() => {
    let cancelado = false;
    let timerId: number | undefined;

    async function ciclo() {
      if (cancelado) return;
      await verificarAgora();
      if (cancelado) return;

      const proximoIntervalo =
        estado === 'online' ? onlineIntervalMs : retryIntervalMs;
      timerId = window.setTimeout(ciclo, proximoIntervalo);
    }

    ciclo();

    function handleVisibilityOrFocus() {
      if (document.visibilityState === 'visible') {
        void verificarAgora();
      }
    }

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      cancelado = true;
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [verificarAgora, estado, onlineIntervalMs, retryIntervalMs]);

  return {
    estado,
    status,
    isOnline: estado === 'online',
    refresh: verificarAgora,
  };
}
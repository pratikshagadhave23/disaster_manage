import { useEffect, useRef, useState, useCallback } from 'react';
import { useDisasterStore } from '../stores/disasterStore';

const WS_URL = (import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws') + '/disasters';

export const useDisasterWebSocket = () => {
  const { setDisasters, setConnected } = useDisasterStore();
  const wsRef = useRef<WebSocket | null>(null);
  const retryRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retryDelay = useRef(1000);
  const [isConnected, setIsConnected] = useState(false);

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    try {
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
        setConnected(true);
        retryDelay.current = 1000;
      };

      ws.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data);
          if (Array.isArray(data)) setDisasters(data);
        } catch {}
      };

      ws.onclose = () => {
        setIsConnected(false);
        setConnected(false);
        retryRef.current = setTimeout(() => {
          retryDelay.current = Math.min(retryDelay.current * 2, 30000);
          connect();
        }, retryDelay.current);
      };

      ws.onerror = () => ws.close();
    } catch {}
  }, [setDisasters, setConnected]);

  useEffect(() => {
    connect();
    return () => {
      if (retryRef.current) clearTimeout(retryRef.current);
      wsRef.current?.close();
    };
  }, [connect]);

  return { isConnected };
};

import { useEffect, useRef, useCallback } from 'react';
import { usePredictionStore } from '../stores/predictionStore';

const WS_URL = (import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws') + '/prediction';

export const usePredictionWebSocket = () => {
  const { setCurrentStep, setCurrentMessage, addCompletedStep, setResult } = usePredictionStore();
  const wsRef = useRef<WebSocket | null>(null);

  const connect = useCallback(() => {
    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data);
        const { step, message, data } = msg;
        
        if (message) {
          setCurrentMessage(message);
        }

        if (step === 'done' && data) {
          setResult(data);
          setCurrentStep('done');
          addCompletedStep('done');
        } else if (step) {
          setCurrentStep(step);
          if (['geocoding', 'searching_local', 'searching_global', 'searching_india', 'analyzing'].includes(step)) {
            addCompletedStep(step);
          }
        }
      } catch {}
    };

    ws.onerror = () => ws.close();
    ws.onclose = () => {
      setTimeout(connect, 3000);
    };
  }, [setCurrentStep, setCurrentMessage, addCompletedStep, setResult]);

  useEffect(() => {
    connect();
    return () => wsRef.current?.close();
  }, [connect]);

  return wsRef;
};

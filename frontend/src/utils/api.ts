import axios from 'axios';
import type { DisasterEvent } from '../types/disaster';
import type { AlertItem } from '../types/alert';
import type { PredictionResult } from '../types/prediction';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 60000, // 60s for regular calls
});

// Dedicated instance for AI prediction — can take 60-120s
const predictionApi = axios.create({
  baseURL: BASE_URL,
  timeout: 180000, // 3 minutes
});

export const fetchDisasters = async (): Promise<DisasterEvent[]> => {
  const { data } = await api.get('/api/disasters');
  return data;
};

export const fetchDisasterById = async (id: string): Promise<DisasterEvent> => {
  const { data } = await api.get(`/api/disasters/${id}`);
  return data;
};

export const fetchAlerts = async (lat: number, lng: number, radius: number): Promise<AlertItem[]> => {
  const { data } = await api.get('/api/alerts', { params: { lat, lng, radius } });
  return data;
};

export const runPrediction = async (lat: number, lng: number): Promise<PredictionResult> => {
  const { data } = await predictionApi.post('/api/prediction/run', { lat, lng });
  return data;
};

export const geocodeCity = async (q: string): Promise<{ lat: number; lng: number; display_name?: string }> => {
  const { data } = await api.get('/api/geocode', { params: { q } });
  return data;
};

export default api;

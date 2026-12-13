import { api } from './client';

export const getOverview = (signal) => api.get('/stats/overview', { signal });
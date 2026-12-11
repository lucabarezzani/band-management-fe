import { api } from './client';

export const getParts = (pieceId, signal) => api.get(`/pieces/${pieceId}/parts`, { signal });

export const createPart = (pieceId, { instrumentId, voice, file }) => {
  const fd = new FormData();
  fd.append('instrumentId', instrumentId);
  fd.append('voice', voice);
  fd.append('file', file);
  return api.post(`/pieces/${pieceId}/parts`, fd);
};

export const replacePartPdf = (partId, file) => {
  const fd = new FormData();
  fd.append('file', file);
  return api.put(`/parts/${partId}/pdf`, fd);
};

export const deletePart = (partId) => api.delete(`/parts/${partId}`);
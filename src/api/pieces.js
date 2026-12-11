import { api } from "./client";

export const createPiece = (data) => api.post('/pieces', data);

export const updatePiece = (id, data) => api.put(`/pieces/${id}`, data);

export const uploadScore = (id, file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.put(`/pieces/${id}/score`, formData);
}

export const deletePiece = (id) => api.delete(`/pieces/${id}`);

export const getPieces = (filters = {}, signal) => api.get('/pieces', { params: filters, signal });

export const getPiece = (id, signal) => api.get(`/pieces/${id}`, { signal });

export const getPieceParts = (pieceId) => api.get(`/pieces/${pieceId}/parts`);

export const uploadPiecePart = (pieceId, data) => {
  const formData = new FormData();
  formData.append('instrumentId', data.instrumentId);
  formData.append('voice', data.voice);
  formData.append('file', data.file);
  return api.post(`/pieces/${pieceId}/parts`, formData);
}

export const updatePartPdf = (partId, file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.put(`/parts/${partId}/pdf`, formData);
}

export const deletePart = (id) => api.delete(`/parts/${id}`);
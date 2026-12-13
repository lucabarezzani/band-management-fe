import { api } from './client';

const PATH = { CONCERT: 'concerts', REHEARSAL: 'rehearsals', SERVICE: 'services' };


export const getEvents = (params, signal) => api.get('/events', { params, signal });

export const getEvent = (id, signal) => api.get(`/events/${id}`, { signal });

export const createEvent = (type, data) => api.post(`/${PATH[type]}`, data);

export const updateEvent = (type, id, data) => api.put(`/${PATH[type]}/${id}`, data);

export const deleteEvent = (id) => api.delete(`/events/${id}`);

export const getWeather = (id, signal) => api.get(`/events/${id}/weather`, { signal });

export const getSetlist = (id, signal) => api.get(`/concerts/${id}/setlist`, { signal });

export const getSetlistPdf = (id) => api.blob(`/concerts/${id}/setlist/pdf`);

export const getMyParts = (id, signal) => api.get(`/concerts/${id}/my-parts`, { signal });

export const getMyResponse = (id, signal) => api.get(`/services/${id}/my-response`, { signal });

export const sendMyResponse = (id, data) => api.put(`/services/${id}/my-response`, data);

export const getResponses = (id, signal) => api.get(`/services/${id}/responses`, { signal });

export const checkQuorum = (id) => api.post(`/services/${id}/quorum-check`);

export const updateSetlist = (id, pieceIds) => api.put(`/concerts/${id}/setlist`, { pieceIds });

export const getPieceAssignments = (id, pieceId, signal) => api.get(`/concerts/${id}/pieces/${pieceId}/assignments`, { signal });

export const updatePieceAssignments = (id, pieceId, assignments) => api.put(`/concerts/${id}/pieces/${pieceId}/assignments`, { assignments });

export const autoAssign = (id) => api.post(`/concerts/${id}/assignments/auto`);

export const confirmAssignments = (id) => api.post(`/concerts/${id}/assignments/confirm`);

export const getServicesAtRisk = (signal) => api.get('/services/at-risk', { signal });
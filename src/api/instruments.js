import { api } from "./client";

export const getInstruments = () => api.get('/instruments', { auth: false });

export const createInstrument = (data) => api.post('/instruments', data);

export const updateInstrument = (id, data) => api.put(`/instruments/${id}`, data);

export const deleteInstrument = (id) => api.delete(`/instruments/${id}`);
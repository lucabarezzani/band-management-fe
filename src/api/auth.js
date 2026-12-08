import { api } from "./client";

export const login = (credentials) => api.post('/auth/login', credentials, { auth: false });

export const register = (payload) => api.post('/auth/register', payload, {auth: false})

export const getMe = () => api.get('/users/me');

export const getEvents = (filters, signal) => api.get('/events', { params: filters, signal });
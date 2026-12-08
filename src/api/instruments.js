import { api } from "./client";

export const getInstruments = () => api.get('/instruments', { auth: false });
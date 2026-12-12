import { api } from "./client";

export const updateMyProfile = (data) => api.put('/users/me', data);

export const updateUser = (id, data) => api.put(`/users/${id}`, data);

export const changeMyPassword = (oldPassword, newPassword) =>
  api.patch('/users/me/password', { oldPassword, newPassword });

export const changeUserPassword = (id, newPassword) =>
  api.patch(`/users/${id}/password`, { newPassword });

export const updateMyAvatar = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.put('/users/me/avatar', formData);
};

export const deleteMyAvatar = () => api.delete('/users/me/avatar');

export const getUsers = (params, signal) => api.get('/users', { params, signal });
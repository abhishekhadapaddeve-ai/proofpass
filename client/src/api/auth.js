import api from './axios'

export const authAPI = {
  login: (email, password) =>
    api.post('/auth/login', { email, password }),

  register: (data) =>
    api.post('/auth/register', {
      fullName: data.fullName || data.name,
      email: data.email,
      password: data.password,
      role: data.role,
      organization: data.organization || data.organisation,
    }),

  me: () =>
    api.get('/auth/me'),

  logout: () => api.post('/auth/logout'),

  refresh: () => api.post('/auth/refresh'),

  forgotPassword: (email) =>
    api.post('/auth/forgot-password', { email }),

  resetPassword: (token, password) =>
    api.post('/auth/reset-password', { token, password }),
}

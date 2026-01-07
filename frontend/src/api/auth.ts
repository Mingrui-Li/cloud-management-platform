import apiClient from './client'

export interface LoginRequest {
  username: string
  password?: string
}

export interface User {
  id: string
  username: string
  role: 'platform_admin' | 'tenant_admin' | 'tenant_user'
  tenant_id?: string
}

export interface LoginResponse {
  token: string
  user: User
}

export const authApi = {
  login: (data: LoginRequest) => apiClient.post<LoginResponse>('/auth/login', data),
  getCurrentUser: () => apiClient.get<User>('/auth/me'),
  listUsers: () => apiClient.get<User[]>('/auth/users'),
  createUser: (data: any) => apiClient.post<User>('/auth/users', data),
}


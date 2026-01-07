import apiClient from './client'

export interface SSHSession {
  id: string
  resource_id: string
  user_id: string
  token: string
  expires_at: string
}

export const sshApi = {
  createSession: (resource_id: string, user_id: string, ttl_minutes?: number) =>
    apiClient.post<SSHSession>('/ssh/sessions', null, {
      params: { resource_id, user_id, ttl_minutes },
    }),
  listSessions: () => apiClient.get<SSHSession[]>('/ssh/sessions'),
}


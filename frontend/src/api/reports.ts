import apiClient from './client'

export const reportsApi = {
  capacity: () => apiClient.get<Record<string, number>>('/reports/capacity'),
  cost: () => apiClient.get<Record<string, number>>('/reports/cost'),
  sessions: () => apiClient.get<any>('/reports/sessions'),
}


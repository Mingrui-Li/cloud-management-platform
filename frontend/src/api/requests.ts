import apiClient from './client'

export interface Request {
  id: string
  applicant_id: string
  approver_role: 'platform_admin' | 'tenant_admin'
  status: 'submitted' | 'approved' | 'rejected'
  payload?: any
  tenant_id: string
}

export interface RequestCreate {
  applicant_id: string
  approver_role: 'platform_admin' | 'tenant_admin'
  payload?: any
  tenant_id: string
}

export const requestsApi = {
  list: (status?: string, approver_role?: string) =>
    apiClient.get<Request[]>('/requests', { params: { status, approver_role } }),
  create: (data: RequestCreate) =>
    apiClient.post<Request>('/requests', data),
  approve: (id: string) =>
    apiClient.post<Request>(`/requests/${id}/approve`),
  reject: (id: string) =>
    apiClient.post<Request>(`/requests/${id}/reject`),
}


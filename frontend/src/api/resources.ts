import apiClient from './client'

export interface Resource {
  id: string
  name: string
  type: 'compute' | 'ai'
  tenant_id: string
  status: 'pending' | 'active' | 'recycled'
  owner_user_id: string
  expires_at?: string
}

export interface ResourceCreate {
  name: string
  type: 'compute' | 'ai'
  tenant_id: string
  owner_user_id: string
  expires_at?: string
}

export const resourcesApi = {
  list: (tenant_id?: string) => 
    apiClient.get<Resource[]>('/resources', { params: { tenant_id } }),
  create: (data: ResourceCreate) => 
    apiClient.post<Resource>('/resources', data),
  updateStatus: (id: string, status: 'active' | 'recycled') =>
    apiClient.patch<Resource>(`/resources/${id}/status`, { status }),
  delete: (id: string) =>
    apiClient.delete(`/resources/${id}`),
}


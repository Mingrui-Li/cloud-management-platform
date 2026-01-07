import apiClient from './client'

export interface Tenant {
  id: string
  name: string
  quota?: {
    cpu?: number
    gpu_card?: number
    memory_gb?: number
    storage_gb?: number
  }
}

export interface TenantCreate {
  name: string
}

export interface Quota {
  cpu?: number
  gpu_card?: number
  memory_gb?: number
  storage_gb?: number
}

export const tenantsApi = {
  list: () => apiClient.get<Tenant[]>('/tenants'),
  create: (data: TenantCreate) => apiClient.post<Tenant>('/tenants', data),
  updateQuota: (tenantId: string, quota: Quota) =>
    apiClient.patch<Tenant>(`/tenants/${tenantId}/quota`, quota),
}


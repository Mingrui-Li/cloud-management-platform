import apiClient from './client'

export interface UsageRecord {
  id: string
  resource_id: string
  metric: 'card_hours' | 'cpu_hours' | 'gpu_hours'
  amount: number
  timestamp: string
}

export interface Bill {
  id: string
  tenant_id: string
  period: string
  amount: number
  details?: any
}

export const billingApi = {
  listUsage: (resource_id?: string) =>
    apiClient.get<UsageRecord[]>('/billing/usage', { params: { resource_id } }),
  reportUsage: (resource_id: string, metric: string, amount: number) =>
    apiClient.post<UsageRecord>('/billing/usage', null, {
      params: { resource_id, metric, amount },
    }),
  listBills: (tenant_id?: string) =>
    apiClient.get<Bill[]>('/billing/bills', { params: { tenant_id } }),
}


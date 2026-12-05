// Health check used by the layout's status dot (shared; owner: Muhammad Abubakar).
import { apiClient } from './client'

export interface Health {
  status: string
  database: string
}

export function getHealth(): Promise<Health> {
  return apiClient.get<Health>('/health')
}

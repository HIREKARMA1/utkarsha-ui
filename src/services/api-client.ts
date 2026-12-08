import axios from 'axios'
import { env } from '@/config/env'

/**
 * Shared Axios instance. Auth interceptors and typed endpoints
 * will be added in later phases. Do not hardcode API URLs in components.
 */
export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
})

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? '/api/v1'

export const env = {
  apiBaseUrl,
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
} as const

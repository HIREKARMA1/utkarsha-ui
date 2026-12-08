import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { DevRoleProvider } from '@/hooks/dev-role-provider'
import { AppRoutes } from '@/routes'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <DevRoleProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </DevRoleProvider>
    </QueryClientProvider>
  )
}

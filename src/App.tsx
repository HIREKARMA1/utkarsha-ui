import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'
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
      <BrowserRouter>
        <DevRoleProvider>
          <AppRoutes />
          <Toaster richColors position="top-right" closeButton />
        </DevRoleProvider>
      </BrowserRouter>
    </QueryClientProvider>
  )
}

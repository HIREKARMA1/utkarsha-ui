import type { UserRole } from '@/types'
import { LOGIN_DASHBOARD_ROUTES } from '@/constants/theme'
import { authenticateDemoLogin } from '@/features/auth/login-schema'

export type LoginResult =
  | { ok: true; role: UserRole; path: string }
  | { ok: false; message: string }

/**
 * TODO: Replace this placeholder with your real backend auth call.
 * Wire username / password / remember to your API, then return the
 * authenticated user's role and dashboard path.
 *
 * Until the API is connected, demo accounts from `login-schema` are used
 * so the UI flow (loading, errors, role redirect) can be tested locally.
 */
export async function handleLogin(
  username: string,
  password: string,
  _remember: boolean,
): Promise<LoginResult> {
  // Simulate network latency for the loading UI.
  await new Promise((resolve) => setTimeout(resolve, 400))

  // --- PLACEHOLDER AUTH (remove when wiring the real API) ---
  const result = authenticateDemoLogin(username, password)
  if (!result.ok) return result

  return {
    ok: true,
    role: result.role,
    path: LOGIN_DASHBOARD_ROUTES[result.role] ?? result.path,
  }
}

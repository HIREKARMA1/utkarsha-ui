/**
 * UTKARSHA palette — forest green chrome with muted gold accent.
 * Keep in sync with CSS variables in `src/index.css`.
 */
export const THEME = {
  forest: '#1B392B',
  forestMuted: '#2A4A3A',
  forestDeep: '#12261C',
  gold: '#E6C17A',
  goldDeep: '#C9A45A',
  goldSoft: '#F6EBD2',
  pageBg: '#F5F6F4',
  card: '#FFFFFF',
  border: '#E2E8E4',
  ink: '#1B392B',
  muted: '#64756C',
  teal: '#2F6F5E',
  tealSoft: '#E4EFE9',
  heroTextSecondary: '#CFDDD4',
  inputBorder: '#A9BAB0',
  danger: '#DC2626',
  success: '#15803D',

  /** Charts / programme accents (app shell) */
  chrome: '#1B392B',
  chromeMuted: '#2A4A3A',
  chromeDeep: '#12261C',
  filter: '#243F32',
  filterAlt: '#1F3629',
  goldDeepLegacy: '#C9A45A',
  navy: '#1B392B',
  charcoal: '#334155',
  programmeYoga: '#1B392B',
  programmeSrc: '#E6C17A',
  programmeTeacher: '#4B7B9B',
  amber: '#D97706',
  amberSoft: '#FDE68A',
  dangerSoft: '#FECACA',
  surface: '#F5F6F4',
} as const

/** Editable dashboard redirects after login — wire to real routes as needed. */
export const LOGIN_DASHBOARD_ROUTES = {
  ADMIN: '/admin/dashboard',
  YOGA_TEACHER: '/yoga/dashboard',
  TEACHER: '/teacher/dashboard',
  SRC: '/src/dashboard',
} as const

export const AUTH_PLACEHOLDER_ROUTES = {
  forgotPassword: '/forgot-password',
  requestAccess: '/request-access',
} as const

export const APP_ROUTES = {
  // Public & Auth
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/register",
  VERIFY_EMAIL: "/verify-email",
  FORGOT_PASSWORD: "/forgot-password",
  RESET_PASSWORD: "/reset-password",
  UNAUTHORIZED: "/unauthorized",
  FORBIDDEN: "/forbidden",
  MAINTENANCE: "/maintenance",

  // Dashboard Core
  DASHBOARD: "/dashboard",
  DASHBOARD_PROFILE: "/dashboard/profile",
  DASHBOARD_ACCOUNT_PROFILE: "/dashboard/account-profile",
  DASHBOARD_TAKMIRS: "/dashboard/takmirs",
  DASHBOARD_FACILITIES: "/dashboard/facilities",
  DASHBOARD_ACTIVITIES: "/dashboard/activities",
  DASHBOARD_HELP: "/dashboard/help",
  DASHBOARD_NOTIFICATIONS: "/dashboard/notifications",

  // Admin LTMNU & Super Admin
  DASHBOARD_MOSQUES: "/dashboard/mosques",
  DASHBOARD_VERIFICATIONS: "/dashboard/verifications",
  DASHBOARD_APPROVALS: "/dashboard/approvals",
  DASHBOARD_PUBLICATIONS: "/dashboard/publications",
  DASHBOARD_PUBLICATION_REQUEST: "/dashboard/publication-request",
  DASHBOARD_PAPANISASI: "/dashboard/papanisasi",
  DASHBOARD_REPORTS: "/dashboard/reports",
  DASHBOARD_USERS: "/dashboard/users",
  DASHBOARD_MASTER_DATA: "/dashboard/master-data",
  DASHBOARD_RELEASE_NOTES: "/dashboard/release-notes",
  DASHBOARD_QR_CARD: "/dashboard/qr-card",

  // Dynamic Route Builders
  loginWithReason: (reason: string) => `/login?reason=${encodeURIComponent(reason)}`,
  verifyEmailWithEmail: (email: string) => `/verify-email?email=${encodeURIComponent(email)}`,
  resetPasswordWithEmail: (email: string) => `/reset-password?email=${encodeURIComponent(email)}`,
  dashboardMosqueDetail: (mosqueId: string) => `/dashboard/mosques/${encodeURIComponent(mosqueId)}`,
  dashboardQrCard: (mosqueId: string) =>
    `/dashboard/qr-card?mosqueId=${encodeURIComponent(mosqueId)}`,
  dashboardPublicationRequestDetail: (id: string) =>
    `/dashboard/publication-request/${encodeURIComponent(id)}`,
  publicMosqueProfile: (code: string) => `/masjid/${encodeURIComponent(code)}`,
} as const;

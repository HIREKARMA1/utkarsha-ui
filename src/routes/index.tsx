import { Navigate, Route, Routes } from 'react-router-dom'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { LoginPage } from '@/pages/LoginPage'
import { AuthPlaceholderPage } from '@/pages/AuthPlaceholderPage'
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage'
import { AdminUsersPage } from '@/pages/admin/AdminUsersPage'
import { AdminLocationsPage } from '@/pages/admin/AdminLocationsPage'
import { AdminDailyReportsPage } from '@/pages/admin/AdminDailyReportsPage'
import { AdminTeachersPage } from '@/pages/admin/AdminTeachersPage'
import { AdminStudentsPage } from '@/pages/admin/AdminStudentsPage'
import { AdminBatchesPage } from '@/pages/admin/AdminBatchesPage'
import { AdminAttendancePage } from '@/pages/admin/AdminAttendancePage'
import { AdminPhotoVerificationPage } from '@/pages/admin/AdminPhotoVerificationPage'
import { AdminAnalyticsPage } from '@/pages/admin/AdminAnalyticsPage'
import { AdminSrcApplicationsPage } from '@/pages/admin/AdminSrcApplicationsPage'
import { AdminSrcReportsPage } from '@/pages/admin/AdminSrcReportsPage'
import { YogaDashboardPage } from '@/pages/yoga/YogaDashboardPage'
import { YogaClassesPage } from '@/pages/yoga/YogaClassesPage'
import { YogaStudentsPage } from '@/pages/yoga/YogaStudentsPage'
import { YogaSubmitReportPage } from '@/pages/yoga/YogaSubmitReportPage'
import { YogaPhotosPage } from '@/pages/yoga/YogaPhotosPage'
import { YogaHistoryPage } from '@/pages/yoga/YogaHistoryPage'
import { TeacherDashboardPage } from '@/pages/teacher/TeacherDashboardPage'
import { TeacherClassesPage } from '@/pages/teacher/TeacherClassesPage'
import { TeacherStudentsPage } from '@/pages/teacher/TeacherStudentsPage'
import { TeacherAttendancePage } from '@/pages/teacher/TeacherAttendancePage'
import { TeacherSubmitReportPage } from '@/pages/teacher/TeacherSubmitReportPage'
import { TeacherMyReportsPage } from '@/pages/teacher/TeacherMyReportsPage'
import { SrcDashboardPage } from '@/pages/src/SrcDashboardPage'
import { SrcSchemesPage } from '@/pages/src/SrcSchemesPage'
import { SrcApplicantsPage } from '@/pages/src/SrcApplicantsPage'
import { SrcDailyUpdatePage } from '@/pages/src/SrcDailyUpdatePage'
import { SrcMyUpdatesPage } from '@/pages/src/SrcMyUpdatesPage'
import { ProfilePage } from '@/pages/common/ProfilePage'
import { DASHBOARD_PATH_BY_ROLE } from '@/config/navigation'
import { useDevRole } from '@/hooks/use-dev-role'

function RoleHomeRedirect() {
  const { role } = useDevRole()
  return <Navigate to={DASHBOARD_PATH_BY_ROLE[role]} replace />
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<AuthPlaceholderPage />} />
      <Route path="/request-access" element={<AuthPlaceholderPage />} />
      <Route path="/" element={<DashboardLayout />}>
        <Route index element={<RoleHomeRedirect />} />

        <Route path="admin/dashboard" element={<AdminDashboardPage />} />
        <Route path="admin/users" element={<AdminUsersPage />} />
        <Route path="admin/locations" element={<AdminLocationsPage />} />
        <Route path="admin/teachers" element={<AdminTeachersPage />} />
        <Route path="admin/students" element={<AdminStudentsPage />} />
        <Route path="admin/batches" element={<AdminBatchesPage />} />
        <Route path="admin/attendance" element={<AdminAttendancePage />} />
        <Route
          path="admin/src-applications"
          element={<AdminSrcApplicationsPage />}
        />
        <Route path="admin/src-reports" element={<AdminSrcReportsPage />} />
        <Route path="admin/daily-reports" element={<AdminDailyReportsPage />} />
        <Route
          path="admin/photo-verification"
          element={<AdminPhotoVerificationPage />}
        />
        <Route path="admin/analytics" element={<AdminAnalyticsPage />} />
        <Route path="admin/profile" element={<ProfilePage />} />

        <Route path="yoga/dashboard" element={<YogaDashboardPage />} />
        <Route path="yoga/classes" element={<YogaClassesPage />} />
        <Route path="yoga/students" element={<YogaStudentsPage />} />
        <Route path="yoga/reports" element={<YogaSubmitReportPage />} />
        <Route path="yoga/photos" element={<YogaPhotosPage />} />
        <Route path="yoga/history" element={<YogaHistoryPage />} />
        <Route path="yoga/profile" element={<ProfilePage />} />
        <Route path="yoga/settings" element={<ProfilePage />} />

        <Route path="teacher/dashboard" element={<TeacherDashboardPage />} />
        <Route path="teacher/classes" element={<TeacherClassesPage />} />
        <Route path="teacher/students" element={<TeacherStudentsPage />} />
        <Route path="teacher/attendance" element={<TeacherAttendancePage />} />
        <Route
          path="teacher/submit-report"
          element={<TeacherSubmitReportPage />}
        />
        <Route path="teacher/reports" element={<TeacherMyReportsPage />} />
        <Route path="teacher/profile" element={<ProfilePage />} />

        <Route path="src/dashboard" element={<SrcDashboardPage />} />
        <Route path="src/schemes" element={<SrcSchemesPage />} />
        <Route path="src/applicants" element={<SrcApplicantsPage />} />
        <Route path="src/daily-update" element={<SrcDailyUpdatePage />} />
        <Route path="src/updates" element={<SrcMyUpdatesPage />} />
        <Route path="src/profile" element={<ProfilePage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

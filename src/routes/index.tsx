import { Navigate, Route, Routes } from 'react-router-dom'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { LoginPage } from '@/pages/LoginPage'
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage'
import { YogaDashboardPage } from '@/pages/yoga/YogaDashboardPage'
import { TeacherDashboardPage } from '@/pages/teacher/TeacherDashboardPage'
import { PlaceholderPage } from '@/pages/common/PlaceholderPage'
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
      <Route path="/" element={<DashboardLayout />}>
        <Route index element={<RoleHomeRedirect />} />

        <Route path="admin/dashboard" element={<AdminDashboardPage />} />
        <Route
          path="admin/users"
          element={<PlaceholderPage title="Users" />}
        />
        <Route
          path="admin/locations"
          element={<PlaceholderPage title="Locations" />}
        />
        <Route
          path="admin/teachers"
          element={<PlaceholderPage title="Teachers" />}
        />
        <Route
          path="admin/students"
          element={<PlaceholderPage title="Students" />}
        />
        <Route
          path="admin/batches"
          element={<PlaceholderPage title="Batches" />}
        />
        <Route
          path="admin/attendance"
          element={<PlaceholderPage title="Attendance" />}
        />
        <Route
          path="admin/daily-reports"
          element={<PlaceholderPage title="Daily Reports" />}
        />
        <Route
          path="admin/photo-verification"
          element={<PlaceholderPage title="Photo Verification" />}
        />
        <Route
          path="admin/analytics"
          element={<PlaceholderPage title="Analytics" />}
        />

        <Route path="yoga/dashboard" element={<YogaDashboardPage />} />
        <Route
          path="yoga/batches"
          element={<PlaceholderPage title="My Batches" />}
        />
        <Route
          path="yoga/students"
          element={<PlaceholderPage title="My Students" />}
        />
        <Route
          path="yoga/attendance"
          element={<PlaceholderPage title="Attendance" />}
        />
        <Route
          path="yoga/daily-reports"
          element={<PlaceholderPage title="Daily Reports" />}
        />
        <Route
          path="yoga/profile"
          element={<PlaceholderPage title="My Profile" />}
        />

        <Route path="teacher/dashboard" element={<TeacherDashboardPage />} />
        <Route
          path="teacher/batches"
          element={<PlaceholderPage title="My Batches" />}
        />
        <Route
          path="teacher/students"
          element={<PlaceholderPage title="My Students" />}
        />
        <Route
          path="teacher/attendance"
          element={<PlaceholderPage title="Attendance" />}
        />
        <Route
          path="teacher/daily-reports"
          element={<PlaceholderPage title="Daily Reports" />}
        />
        <Route
          path="teacher/profile"
          element={<PlaceholderPage title="My Profile" />}
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

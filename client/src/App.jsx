import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { useAuthStore } from './store/authStore'
import ProtectedRoute from './routes/ProtectedRoute'
import AdminLayout from './layouts/AdminLayout'
import OwnerLayout from './layouts/OwnerLayout'
import TenantLayout from './layouts/TenantLayout'
import Login from './pages/Login'
import Page from './pages/Page'
import Landing from './pages/Landing'
import NotFound from './pages/NotFound'

export default function App() {
  const { checking, fetchMe } = useAuthStore()

  useEffect(() => { fetchMe() }, [fetchMe])

  if (checking) return <p>Loading…</p>

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedRoute role="super_admin" />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Page title="Admin dashboard" />} />
            <Route path="pgs" element={<Page title="PGs" />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute role="pg_owner" />}>
          <Route path="/owner" element={<OwnerLayout />}>
            <Route index element={<Page title="Owner dashboard" />} />
            <Route path="rooms" element={<Page title="Rooms and beds" />} />
            <Route path="tenants" element={<Page title="Tenants" />} />
            <Route path="rents" element={<Page title="Rent" />} />
            <Route path="complaints" element={<Page title="Complaints" />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute role="tenant" />}>
          <Route path="/tenant" element={<TenantLayout />}>
            <Route index element={<Page title="Tenant dashboard" />} />
            <Route path="rents" element={<Page title="My rent" />} />
            <Route path="complaints" element={<Page title="Complaints" />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}

import { NavLink, Outlet } from 'react-router'
import { useAuthStore } from '../store/authStore'

export default function DashboardLayout({ title, links }) {
  const { user, logout } = useAuthStore()
  return (
    <div className="shell">
      <aside>
        <strong>{title}</strong>
        <nav>
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end>{label}</NavLink>
          ))}
        </nav>
        <span>{user.name}</span>
        <button onClick={logout}>Log out</button>
      </aside>
      <main><Outlet /></main>
    </div>
  )
}

import DashboardLayout from './DashboardLayout'

const links = [
  ['/admin', 'Dashboard'],
  ['/admin/pgs', 'PGs'],
]

export default function AdminLayout() {
  return <DashboardLayout title="Super admin" links={links} />
}

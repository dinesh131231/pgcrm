import DashboardLayout from './DashboardLayout'

const links = [
  ['/tenant', 'Dashboard'],
  ['/tenant/rents', 'My rent'],
  ['/tenant/complaints', 'Complaints'],
]

export default function TenantLayout() {
  return <DashboardLayout title="Tenant" links={links} />
}

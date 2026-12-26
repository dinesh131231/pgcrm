import DashboardLayout from './DashboardLayout'

const links = [
  ['/owner', 'Dashboard'],
  ['/owner/rooms', 'Rooms and beds'],
  ['/owner/tenants', 'Tenants'],
  ['/owner/rents', 'Rent'],
  ['/owner/complaints', 'Complaints'],
]

export default function OwnerLayout() {
  return <DashboardLayout title="PG owner" links={links} />
}

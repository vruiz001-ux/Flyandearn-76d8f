import DashboardLayout from '@/components/DashboardLayout'

export default function TravellerDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <DashboardLayout>{children}</DashboardLayout>
}
